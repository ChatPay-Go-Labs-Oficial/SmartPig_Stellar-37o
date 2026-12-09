import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button3D, V2SelectField, V2Sheet, V2Spinner, V2TextField } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import {
  AmountField,
  FieldLabel,
  QuickChips,
  SheetError,
  SheetHint,
  SheetLink,
  SheetNote,
  SheetProgress,
  SheetWarning,
  StepProgress,
  SummaryCard,
  type QuickOption,
} from '@/components/guardar/sheet/SheetParts';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import type {
  PayinMethod,
  PaymentInstructions,
  RampCountry,
  RampCountryCapabilities,
  RampOrder,
  RampQuote,
} from '@/lib/api/ramp';
import { CO_BANKS, coBankName } from '@/lib/kyc/bank-account';
import { filterOptions, foldForSearch } from '@/lib/kyc/option-search';
import { portfolioKeys } from '@/lib/queries/portfolio.queries';
import { useCreateDeposit, useDepositOrder, useDepositQuote } from '@/lib/queries/ramp.queries';
import { walletKeys } from '@/lib/queries/wallets.queries';
import { classifyDepositError } from '@/lib/ramp/deposit-errors';
import {
  arrivalOf,
  formatClock,
  formatFiat,
  formatFiatPlain,
  formatRate,
  formatUsdShort,
} from '@/lib/ramp/format';
import { PAYIN_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import { coPhoneDigits, coPhoneE164, CO_PHONE_DIGITS, formatCoPhone, psePayerBankCode } from '@/lib/ramp/pse';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { RampTrackPreview } from '@/lib/wallet/history';
import { hasSupport, openSupport } from '@/lib/support';
import { formatUsdV2 } from '@/lib/utils/format';
import { BankPageModal } from './BankPageModal';
import {
  CopyRows,
  DepositStatus,
  PixPayment,
  WaitingLine,
  formatArAccount,
  formatClabe,
  type CopyRow,
} from './DepositParts';

/** A forma de cada país, enquanto a configuração ainda não chegou. */
/** Atalhos do Figma (50b); só os que cabem na faixa da configuração. */
const QUICK_USD = [10, 15, 20];

type Step =
  | 'amount'
  | 'payer'
  | 'banks'
  | 'confirm'
  | 'fees'
  | 'preparing'
  | 'order'
  | 'unavailable'
  | 'rejected';

type AmountError = 'belowMin' | 'aboveMax' | 'failed' | null;
type StepName = 'amount' | 'payer' | 'confirm' | 'pay';

interface DepositSheetProps {
  visible: boolean;
  onClose: () => void;
  country: RampCountry;
  /**
   * O que o país oferece para a conta (`GET /ramp/capabilities`). undefined:
   * ainda carregando; null: não deu para ler.
   */
  capabilities: RampCountryCapabilities | null | undefined;
  /** O cadastro deixou de estar aprovado: a Sua verificação. */
  onNeedsKyc: () => void;
  /**
   * Um depósito que já existe, aberto pelo Histórico (25k): a janela mostra só
   * o acompanhamento dele e termina em "Fechar".
   */
  track?: string | null;
  /** O que a linha do Histórico já sabe: aparece enquanto os detalhes chegam. */
  trackPreview?: RampTrackPreview | null;
}

/**
 * Depositar nos 4 países (Figma "Depositar", 50a a 50t3): valor em dólar,
 * na Colômbia o banco e o celular de quem paga, a cotação com câmbio e taxas,
 * e as instruções de pagamento da forma do país. Depois de criado, o depósito
 * é acompanhado enquanto a janela está aberta; fechada, ele segue no backend
 * e fica no Histórico.
 *
 * Por ora, a primeira forma liberada do país. A escolha entre duas formas
 * (México) é a parte 4 da PR.
 */
export function DepositSheet({
  visible,
  onClose,
  country,
  capabilities,
  onNeedsKyc,
  track = null,
  trackPreview = null,
}: DepositSheetProps) {
  const { t } = useTranslation('ramp');
  const queryClient = useQueryClient();
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const quoteMutation = useDepositQuote();
  const createMutation = useCreateDeposit();

  const tracking = track !== null;
  const route = capabilities === undefined ? undefined : (capabilities?.deposit.find((r) => r.available) ?? null);
  const method = (route?.method as PayinMethod | undefined) ?? PAYIN_METHOD_BY_COUNTRY[country];
  // Contexto dos textos: a chave sem sufixo é a do Pix.
  const context = method === 'pix' ? undefined : method;
  const withPayer = method === 'pse';
  const totalSteps = withPayer ? 4 : 3;
  const wholeUnitOnly = capabilities?.wholeUnitOnly ?? country !== 'BR';

  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('');
  const [chip, setChip] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<AmountError>(null);
  const [bankCode, setBankCode] = useState('');
  const [phone, setPhone] = useState('');
  const [payerError, setPayerError] = useState<{ phone?: boolean; bank?: boolean; failed?: boolean }>({});
  const [bankQuery, setBankQuery] = useState('');
  const [quote, setQuote] = useState<RampQuote | null>(null);
  const [expired, setExpired] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [bankPageOpen, setBankPageOpen] = useState(false);

  // Trava contra toque duplo, e a sessão de abertura: resposta que chega
  // depois de fechar a janela não muda nada.
  const running = useRef(false);
  const session = useRef(0);
  const refreshed = useRef(false);

  // Cada abertura começa do zero, antes de pintar.
  useLayoutEffect(() => {
    session.current += 1;
    if (!visible) return;
    setStep(track ? 'order' : 'amount');
    setAmount('');
    setChip(null);
    setAmountError(null);
    setPayerError({});
    setBankQuery('');
    setQuote(null);
    setExpired(false);
    setConfirmError(false);
    setOrderId(track);
    setBankPageOpen(false);
    refreshed.current = false;
  }, [visible, track]);

  const orderQuery = useDepositOrder(visible ? orderId : null);
  const order = orderQuery.data ?? null;

  // A cotação vence sozinha na tela (50h).
  useEffect(() => {
    if ((step !== 'confirm' && step !== 'fees') || !quote || expired) return;
    const ms = Date.parse(quote.expiresAt) - Date.now();
    if (ms <= 0) {
      setExpired(true);
      return;
    }
    const timer = setTimeout(() => setExpired(true), ms);
    return () => clearTimeout(timer);
  }, [step, quote, expired]);

  // Concluído: o saldo da carteira e o Histórico se atualizam uma vez.
  useEffect(() => {
    if (order?.status !== 'completed' || refreshed.current) return;
    refreshed.current = true;
    queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
    queryClient.invalidateQueries({ queryKey: ['blindpay-ramp-history'] });
    if (walletAddress) {
      queryClient.invalidateQueries({ queryKey: walletKeys.balance(walletAddress) });
      queryClient.invalidateQueries({ queryKey: walletKeys.assets(walletAddress) });
    }
  }, [order?.status, queryClient, walletAddress]);

  const min = Number(route?.minUsd ?? 0);
  const max = Number(route?.maxUsd ?? 0);
  const amountUsd = amount.replace(/\.$/, '');

  const quickOptions: QuickOption[] = useMemo(
    () =>
      QUICK_USD.filter((v) => v >= min && (max === 0 || v <= max)).map((v) => ({
        key: String(v),
        label: formatUsdShort(v),
      })),
    [min, max],
  );

  const bankOptions = useMemo(
    () =>
      CO_BANKS.map((bank) => ({
        key: bank.code,
        label: bank.name,
        search: foldForSearch(`${bank.name} ${bank.alias ?? ''}`),
      })),
    [],
  );
  const visibleBanks = useMemo(() => filterOptions(bankOptions, bankQuery), [bankOptions, bankQuery]);
  const bankName = bankCode ? (coBankName(bankCode) ?? '') : '';

  function stepCaption(n: number, name: StepName): string {
    const names: Record<StepName, string> = {
      amount: t('steps.amount'),
      payer: t('steps.payer'),
      confirm: t('steps.confirm'),
      pay: t('steps.pay'),
    };
    return t('steps.label', { step: n, total: totalSteps, name: names[name] });
  }

  function steps(n: number, name: StepName) {
    return <StepProgress step={n} total={totalSteps} label="" caption={stepCaption(n, name)} />;
  }

  // ─── Ações ─────────────────────────────────────────────────────────────────

  function changeAmount(text: string) {
    setAmount(text);
    setChip(null);
    setAmountError(null);
  }

  function selectChip(key: string) {
    setChip(key);
    setAmount(key);
    setAmountError(null);
  }

  function changePhone(text: string) {
    // O +57 fica na frente do que se digita; o Android pode preencher com ele.
    const digits = text.startsWith('+57')
      ? text.slice(3).replace(/\D/g, '').slice(0, CO_PHONE_DIGITS)
      : coPhoneDigits(text);
    setPhone(digits);
    setPayerError((e) => ({ ...e, phone: false, failed: false }));
  }

  function continueFromAmount() {
    const value = Number(amountUsd);
    if (!(value > 0)) return;
    if (value < min) {
      setAmountError('belowMin');
      return;
    }
    if (max > 0 && value > max) {
      setAmountError('aboveMax');
      return;
    }
    if (withPayer) {
      setStep('payer');
      return;
    }
    void requestQuote('amount');
  }

  function handleError(error: unknown, from: 'amount' | 'payer' | 'confirm') {
    const kind = classifyDepositError(error);
    switch (kind.kind) {
      case 'belowMin':
      case 'aboveMax':
        setStep('amount');
        setAmountError(kind.kind);
        break;
      case 'expired':
        setStep('confirm');
        setExpired(true);
        break;
      case 'unavailable':
        setStep('unavailable');
        break;
      case 'rejected':
        setStep('rejected');
        break;
      case 'kyc':
        onNeedsKyc();
        break;
      case 'payer':
        setStep('payer');
        setPayerError({ phone: kind.phone, bank: kind.bank });
        break;
      case 'failed':
        if (from === 'confirm') {
          setStep('confirm');
          setConfirmError(true);
        } else if (from === 'payer') {
          setPayerError({ failed: true });
        } else {
          setAmountError('failed');
        }
        break;
    }
  }

  async function requestQuote(from: 'amount' | 'payer' | 'confirm') {
    if (!route || running.current) return;
    running.current = true;
    const mine = session.current;
    setAmountError(null);
    setPayerError({});
    setConfirmError(false);
    try {
      const next = await quoteMutation.mutateAsync({
        country,
        amountUsd,
        provider: route.provider,
        ...(withPayer ? { payerPhone: coPhoneE164(phone), payerBankCode: psePayerBankCode(bankCode) } : {}),
      });
      if (session.current !== mine) return;
      setQuote(next);
      setExpired(false);
      setStep('confirm');
    } catch (error) {
      if (session.current === mine) handleError(error, from);
    } finally {
      running.current = false;
    }
  }

  async function generate() {
    if (!quote || running.current) return;
    if (Date.parse(quote.expiresAt) <= Date.now()) {
      setExpired(true);
      return;
    }
    running.current = true;
    const mine = session.current;
    setConfirmError(false);
    setStep('preparing');
    try {
      const created = await createMutation.mutateAsync(quote.id);
      if (session.current !== mine) return;
      setOrderId(created.id);
      setStep('order');
    } catch (error) {
      if (session.current === mine) handleError(error, 'confirm');
    } finally {
      running.current = false;
    }
  }

  function startOver() {
    setQuote(null);
    setOrderId(null);
    setExpired(false);
    setConfirmError(false);
    setAmountError(null);
    setStep('amount');
  }

  const support = hasSupport()
    ? { label: t('deposit.status.support'), onPress: openSupport, icon: 'message-circle' as const }
    : undefined;
  const closeAction = { label: t('deposit.status.close'), onPress: onClose, variant: 'glass' as const };

  function arrivalText(minutes: number | null | undefined): string {
    const arrival = arrivalOf(minutes);
    switch (arrival.kind) {
      case 'soon':
        return t('deposit.arrival.soon');
      case 'minutes':
        return t('deposit.arrival.minutes', { count: arrival.count });
      case 'hours':
        return t('deposit.arrival.hours', { count: arrival.count });
      case 'days':
        return t('deposit.arrival.days', { count: arrival.count });
    }
  }

  // ─── Telas ─────────────────────────────────────────────────────────────────

  function renderAmount() {
    const error =
      amountError === 'belowMin'
        ? t('deposit.belowMin', { amount: formatUsdShort(route?.minUsd ?? 0) })
        : amountError === 'aboveMax'
          ? t('deposit.aboveMax', { amount: formatUsdShort(route?.maxUsd ?? 0) })
          : amountError === 'failed'
            ? t('deposit.quoteFailed')
            : null;
    return (
      <>
        {steps(1, 'amount')}
        <Text style={styles.intro}>{t('deposit.intro', { context })}</Text>
        <FieldLabel>{t('deposit.amountLabel')}</FieldLabel>
        <AmountField
          value={amount}
          onChangeText={changeAmount}
          prefix="$"
          decimals={2}
          placeholder="0.00"
          accessibilityLabel={t('deposit.amountLabel')}
        />
        <QuickChips options={quickOptions} selected={chip} onSelect={selectChip} />
        {route ? (
          <SheetHint>
            {t('deposit.range', { min: formatUsdShort(route.minUsd), max: formatUsdShort(route.maxUsd) })}
          </SheetHint>
        ) : null}
        {error ? <SheetError message={error} /> : null}
        <Button3D
          label={t('deposit.continue')}
          onPress={continueFromAmount}
          disabled={!(Number(amountUsd) > 0)}
          loading={quoteMutation.isPending}
          loadingLabel={t('deposit.quoting')}
        />
      </>
    );
  }

  function renderPayer() {
    const phoneValue = phone ? `+57 ${formatCoPhone(phone)}` : '';
    return (
      <>
        {steps(2, 'payer')}
        <Text style={styles.intro}>{t('deposit.payer.intro')}</Text>
        <View style={styles.field}>
          <V2SelectField
            label={t('deposit.payer.bank')}
            value={bankName}
            placeholder={t('deposit.payer.bankPlaceholder')}
            onPress={() => {
              setBankQuery('');
              setStep('banks');
            }}
          />
          {payerError.bank ? <Text style={styles.fieldError}>{t('deposit.payer.bankInvalid')}</Text> : null}
        </View>
        <V2TextField
          label={t('deposit.payer.phone')}
          value={phoneValue}
          onChangeText={changePhone}
          placeholder={t('deposit.payer.phonePlaceholder')}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          error={payerError.phone ? t('deposit.payer.phoneInvalid') : null}
        />
        <Text style={styles.note}>{t('deposit.payer.note')}</Text>
        {payerError.failed ? <SheetError message={t('deposit.quoteFailed')} /> : null}
        <Button3D
          label={t('deposit.continue')}
          onPress={() => void requestQuote('payer')}
          disabled={!bankCode || phone.length !== CO_PHONE_DIGITS}
          loading={quoteMutation.isPending}
          loadingLabel={t('deposit.quoting')}
        />
      </>
    );
  }

  function renderBanks() {
    return (
      <>
        <V2TextField
          value={bankQuery}
          onChangeText={setBankQuery}
          placeholder={t('deposit.payer.search')}
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="off"
          importantForAutofill="no"
          returnKeyType="search"
        />
        {visibleBanks.length === 0 ? (
          <Text style={styles.empty}>{t('deposit.payer.empty')}</Text>
        ) : (
          <KycRadioList
            options={visibleBanks}
            selected={bankCode}
            onSelect={(code) => {
              setBankCode(code);
              setPayerError((e) => ({ ...e, bank: false, failed: false }));
              setStep('payer');
            }}
          />
        )}
      </>
    );
  }

  function renderConfirm(q: RampQuote) {
    const quoting = quoteMutation.isPending;
    return (
      <>
        {steps(withPayer ? 3 : 2, 'confirm')}
        <Text style={styles.intro}>{t('deposit.confirm.intro', { context })}</Text>
        <FieldLabel>{t('deposit.confirm.summary')}</FieldLabel>
        <SummaryCard
          rows={[
            { label: t('deposit.confirm.youPay'), value: formatFiat(q.fiatCurrency, q.fiatAmount, q.wholeUnitOnly) },
            { label: t('deposit.confirm.youGet'), value: formatUsdV2(q.usdAmount), highlight: true },
            { label: t('deposit.confirm.arrives'), value: arrivalText(route?.estimatedArrivalMinutes) },
            {
              label: t('deposit.confirm.fees'),
              value: formatRate(q.fiatCurrency, q.exchangeRate.applied),
              onPress: () => setStep('fees'),
            },
          ]}
        />
        {expired ? (
          <SheetWarning message={t('deposit.confirm.expired')} />
        ) : confirmError ? (
          <SheetError message={t('deposit.confirm.failed', { context })} />
        ) : (
          <SheetHint>{t('deposit.confirm.validUntil', { time: formatClock(q.expiresAt) })}</SheetHint>
        )}
        {expired ? (
          <Button3D
            label={t('deposit.confirm.refresh')}
            icon="refresh-cw"
            onPress={() => void requestQuote('confirm')}
            loading={quoting}
            loadingLabel={t('deposit.quoting')}
          />
        ) : (
          <Button3D
            label={t('deposit.confirm.cta', { context })}
            icon={method === 'pix' ? 'pix' : undefined}
            onPress={() => void generate()}
          />
        )}
        <SheetLink label={t('deposit.confirm.back')} onPress={() => setStep(withPayer ? 'payer' : 'amount')} />
      </>
    );
  }

  function renderFees(q: RampQuote) {
    return (
      <>
        <SummaryCard
          rows={[
            { label: t('deposit.fees.rate'), value: formatRate(q.fiatCurrency, q.exchangeRate.applied) },
            { label: t('deposit.fees.providerFee'), value: formatUsdV2(q.fees.providerUsd) },
            // O câmbio aplicado já inclui a taxa do PigFi.
            { label: t('deposit.fees.pigfiFee'), value: t('deposit.fees.inRate') },
            {
              label: t('deposit.fees.limit'),
              value: t('deposit.fees.limitValue', {
                min: formatUsdShort(q.limits.minUsd),
                max: formatUsdShort(q.limits.maxUsd),
              }),
            },
            { label: t('deposit.fees.time'), value: arrivalText(route?.estimatedArrivalMinutes) },
          ]}
        />
        <SheetHint>
          {t('deposit.fees.commercial', { rate: formatRate(q.fiatCurrency, q.exchangeRate.commercial) })}
        </SheetHint>
        <Button3D label={t('deposit.fees.back')} variant="glass" onPress={() => setStep('confirm')} />
      </>
    );
  }

  function renderPreparing() {
    return (
      <>
        {tracking ? null : steps(totalSteps, 'pay')}
        <SheetProgress title={t('deposit.preparing', { context })} />
      </>
    );
  }

  function payRows(instructions: PaymentInstructions, o: RampOrder): CopyRow[] | null {
    const currency = o.fiatCurrency;
    const whole = quote?.wholeUnitOnly ?? wholeUnitOnly;
    const amountRow = (value: string | null): CopyRow | null =>
      value
        ? {
            key: 'amount',
            label: t('deposit.pay.amount', { context }),
            value: formatFiat(currency, value, whole),
            copyValue: formatFiatPlain(currency, value, whole),
          }
        : null;
    switch (instructions.method) {
      case 'pix':
        return null;
      case 'spei':
        return [
          {
            key: 'clabe',
            label: t('deposit.pay.destination', { context: 'spei' }),
            value: formatClabe(instructions.clabe),
            copyValue: instructions.clabe,
          },
          amountRow(instructions.amount ?? o.fiatAmount),
        ].filter((row): row is CopyRow => row !== null);
      case 'transfers': {
        const type = instructions.accountType?.toUpperCase();
        const label = type === 'CBU' || type === 'CVU' ? type : t('deposit.pay.destination', { context: 'transfers' });
        return [
          { key: 'account', label, value: formatArAccount(instructions.account), copyValue: instructions.account },
          amountRow(o.fiatAmount),
        ].filter((row): row is CopyRow => row !== null);
      }
      case 'pse': {
        const rows: CopyRow[] = [];
        if (bankName) rows.push({ key: 'bank', label: t('deposit.pay.destination', { context: 'pse' }), value: bankName });
        if (o.fiatAmount) {
          rows.push({
            key: 'amount',
            label: t('deposit.pay.amount', { context: 'pse' }),
            value: formatFiat(currency, o.fiatAmount, whole),
          });
        }
        return rows;
      }
    }
  }

  function renderPay(o: RampOrder, instructions: PaymentInstructions) {
    const rows = payRows(instructions, o);
    return (
      <>
        {tracking ? null : steps(totalSteps, 'pay')}
        <Text style={styles.intro}>{t('deposit.pay.instruction', { context })}</Text>
        <FieldLabel>{t('deposit.pay.title', { context })}</FieldLabel>
        {instructions.method === 'pix' ? <PixPayment pixCode={instructions.pixCode} /> : null}
        {rows && rows.length > 0 ? <CopyRows rows={rows} /> : null}
        {instructions.method !== 'pix' ? <SheetNote>{t('deposit.pay.sourceWarning', { context })}</SheetNote> : null}
        {instructions.method === 'pse' ? (
          <Button3D label={t('deposit.pay.goToBank')} onPress={() => setBankPageOpen(true)} />
        ) : null}
        <WaitingLine text={t('deposit.pay.waiting')} />
      </>
    );
  }

  function renderOrder() {
    if (!order) {
      if (tracking) return renderTrackPreview();
      return orderQuery.isError ? renderFailed() : renderPreparing();
    }
    switch (order.status) {
      case 'awaiting_payment':
      case 'awaiting_signature':
        return order.paymentInstructions ? renderPay(order, order.paymentInstructions) : renderPreparing();
      case 'processing':
        return (
          <DepositStatus
            tone="accent"
            icon="clock"
            title={t('deposit.status.processing.title')}
            caption={t('deposit.status.processing.caption')}
          />
        );
      case 'on_hold':
        return (
          <DepositStatus
            tone="accent"
            icon="clock"
            title={t('deposit.status.onHold.title')}
            caption={t('deposit.status.onHold.caption')}
            action={closeAction}
          />
        );
      case 'completed':
        return renderCompleted(order.usdAmount ?? quote?.usdAmount ?? '0');
      case 'refunded':
        return renderRefunded();
      case 'expired':
        return renderNotReceived();
      case 'failed':
        return order.failure?.code === 'PAYMENT_NOT_RECEIVED' ? renderNotReceived() : renderFailed();
    }
  }

  /**
   * Aberto pelo Histórico, antes de os detalhes chegarem: o concluído e o
   * devolvido já aparecem como são; o resto espera, sem parecer que o
   * depósito está sendo feito agora.
   */
  function renderTrackPreview() {
    switch (trackPreview?.status) {
      case 'done':
        return renderCompleted(trackPreview.usdAmount);
      case 'refunded':
        return renderRefunded();
      default:
        return orderQuery.isError ? renderLoadError() : <SheetProgress title={t('history.loading')} />;
    }
  }

  function renderLoadError() {
    return (
      <DepositStatus
        tone="warning"
        icon="alert"
        title={t('history.loadError.title')}
        caption={t('history.loadError.caption')}
        action={closeAction}
      />
    );
  }

  function renderCompleted(usdAmount: string) {
    return (
      <DepositStatus
        tone="success"
        icon="check"
        title={t('deposit.status.completed.title')}
        caption={t('deposit.status.completed.caption', { amount: formatUsdV2(usdAmount) })}
      />
    );
  }

  function renderRefunded() {
    return (
      <DepositStatus
        tone="warning"
        icon="refresh-cw"
        title={t('deposit.status.refunded.title')}
        caption={t('deposit.status.refunded.caption')}
        action={closeAction}
      />
    );
  }

  function renderNotReceived() {
    return (
      <DepositStatus
        tone="warning"
        icon="clock"
        title={t('deposit.status.notReceived.title')}
        caption={t('deposit.status.notReceived.caption', { context })}
        action={tracking ? closeAction : { label: t('deposit.status.notReceived.cta'), onPress: startOver }}
      />
    );
  }

  function renderFailed() {
    return (
      <DepositStatus
        tone="error"
        icon="alert"
        title={t('deposit.status.failed.title')}
        caption={t('deposit.status.failed.caption')}
        action={support ?? closeAction}
      />
    );
  }

  function renderBody() {
    // Aberto pelo Histórico: o depósito já existe, seja qual for a forma hoje.
    if (tracking) return renderOrder();
    if (route === undefined) {
      return (
        <View style={styles.loading}>
          <V2Spinner size={28} />
        </View>
      );
    }
    if (route === null || step === 'unavailable') {
      return (
        <DepositStatus
          tone="warning"
          icon="cloud-off"
          title={t('deposit.status.unavailable.title')}
          caption={t('deposit.status.unavailable.caption', { context })}
          action={closeAction}
        />
      );
    }
    switch (step) {
      case 'amount':
        return renderAmount();
      case 'payer':
        return renderPayer();
      case 'banks':
        return renderBanks();
      case 'confirm':
        return quote ? renderConfirm(quote) : renderAmount();
      case 'fees':
        return quote ? renderFees(quote) : renderAmount();
      case 'preparing':
        return renderPreparing();
      case 'order':
        return renderOrder();
      case 'rejected':
        return (
          <DepositStatus
            tone="error"
            icon="alert"
            title={t('deposit.status.rejected.title')}
            caption={t('deposit.status.rejected.caption')}
            action={support ?? closeAction}
          />
        );
    }
  }

  const sub = step === 'fees' || step === 'banks';
  const pseLink =
    order?.paymentInstructions?.method === 'pse' ? order.paymentInstructions.paymentLink : null;

  return (
    <>
      <V2Sheet
        visible={visible}
        onClose={onClose}
        title={
          step === 'fees'
            ? t('deposit.fees.title')
            : step === 'banks'
              ? t('deposit.payer.pickerTitle')
              : t('deposit.title', { context })
        }
        icon={sub ? undefined : method === 'pix' ? 'pix' : 'landmark'}
        onBack={sub ? () => setStep(step === 'fees' ? 'confirm' : 'payer') : undefined}
        backLabel={t('deposit.confirm.back')}
        // Criando o depósito, a janela espera a resposta.
        closable={step !== 'preparing'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {renderBody()}
        </ScrollView>
      </V2Sheet>
      {pseLink ? (
        <BankPageModal
          visible={visible && bankPageOpen}
          url={pseLink}
          bankName={bankName}
          onClose={() => setBankPageOpen(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexShrink: 1,
  },
  body: {
    gap: 14,
    paddingBottom: 2,
  },
  intro: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 20,
    color: V2Colors.textSecondary,
  },
  field: {
    gap: 6,
  },
  fieldError: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.error,
  },
  note: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 24,
    fontFamily: V2Font.medium,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
  loading: {
    alignItems: 'center',
    paddingVertical: 48,
  },
});
