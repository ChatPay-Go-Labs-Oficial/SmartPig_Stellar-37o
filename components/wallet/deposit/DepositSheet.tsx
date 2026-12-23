import { router } from 'expo-router';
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
  SheetPositive,
  SheetProgress,
  SheetWarning,
  StepProgress,
  SummaryCard,
  type QuickOption,
} from '@/components/guardar/sheet/SheetParts';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { RouteCompare, type RouteColumn } from '@/components/wallet/RouteCompare';
import { useRouteChoice } from '@/hooks/use-route-choice';
import {
  quoteDeposit,
  type PayinMethod,
  type PaymentInstructions,
  type RampCountry,
  type RampCountryCapabilities,
  type RampOrder,
  type RampProvider,
  type RampQuote,
  type RampRouteCapability,
} from '@/lib/api/ramp';
import { readApiError } from '@/lib/api/errors';
import { submitSignedTrustline } from '@/lib/api/trustlines';
import { signWithTimeout } from '@/lib/guardar/vault-operation';
import { CO_BANKS, coBankName } from '@/lib/kyc/bank-account';
import { filterOptions, foldForSearch } from '@/lib/kyc/option-search';
import { portfolioKeys } from '@/lib/queries/portfolio.queries';
import { useCreateDeposit, useDepositOrder } from '@/lib/queries/ramp.queries';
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
import {
  pickQuote,
  providerName,
  quoteEach,
  rangeOf,
  routesFor,
  type RouteQuotes,
} from '@/lib/ramp/routes';
import { coPhoneDigits, coPhoneE164, CO_PHONE_DIGITS, formatCoPhone, psePayerBankCode } from '@/lib/ramp/pse';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { RampResume } from '@/lib/stores/extra-step.store';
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
  | 'compare'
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
  /**
   * A outra forma pede o passo extra (52b): "Fazer o passo extra", com o valor
   * da cotação; sem valor (null) quando só ela está ligada e a janela leva
   * direto ao passo extra.
   */
  onExtraStep?: (amountUsd: string | null) => void;
  /**
   * De volta do passo extra: a confirmação com o mesmo valor, na forma dada
   * (a nova, com o aviso verde da 52m, quando ele foi aprovado).
   */
  resume?: RampResume | null;
}

/**
 * Depositar nos 4 países (Figma "Depositar", 50a a 50t3): valor em dólar,
 * na Colômbia o banco e o celular de quem paga, a cotação com câmbio e taxas,
 * e as instruções de pagamento da forma do país. Depois de criado, o depósito
 * é acompanhado enquanto a janela está aberta; fechada, ele segue no backend
 * e fica no Histórico.
 *
 * Com duas formas (México), o app cota as duas e abre na que rende mais; a
 * outra aparece na comparação (50f2, 52a), ou pede o passo extra (52b).
 */
export function DepositSheet({
  visible,
  onClose,
  country,
  capabilities,
  onNeedsKyc,
  track = null,
  trackPreview = null,
  onExtraStep,
  resume = null,
}: DepositSheetProps) {
  const { t: tx } = useTranslation('extraStep');
  const { t } = useTranslation('ramp');
  const queryClient = useQueryClient();
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const createMutation = useCreateDeposit();

  const tracking = track !== null;
  const choice = useRouteChoice(capabilities, 'deposit', visible && !tracking);

  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('');
  const [chip, setChip] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<AmountError>(null);
  const [bankCode, setBankCode] = useState('');
  const [phone, setPhone] = useState('');
  const [payerError, setPayerError] = useState<{ phone?: boolean; bank?: boolean; failed?: boolean }>({});
  const [bankQuery, setBankQuery] = useState('');
  const [quotes, setQuotes] = useState<RouteQuotes>({});
  const [selected, setSelected] = useState<RampProvider | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [expired, setExpired] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [bankPageOpen, setBankPageOpen] = useState(false);
  // A forma aprovada agora no passo extra: o aviso verde na confirmação (52m).
  const [approvedProvider, setApprovedProvider] = useState<RampProvider | null>(null);

  // A forma em uso: a escolhida pela cotação; antes dela, a do cadastro do app.
  const ready = choice?.ready ?? [];
  const route =
    choice === undefined
      ? undefined
      : (ready.find((r) => r.provider === selected) ?? ready[0] ?? null);
  const quote = selected ? (quotes[selected] ?? null) : null;
  const method = (route?.method as PayinMethod | undefined) ?? PAYIN_METHOD_BY_COUNTRY[country];
  // Contexto dos textos: a chave sem sufixo é a do Pix.
  const context = method === 'pix' ? undefined : method;
  const withPayer = method === 'pse';
  const totalSteps = withPayer ? 4 : 3;
  const wholeUnitOnly = capabilities?.wholeUnitOnly ?? country !== 'BR';

  // Trava contra toque duplo, e a sessão de abertura: resposta que chega
  // depois de fechar a janela não muda nada.
  const running = useRef(false);
  const session = useRef(0);
  const refreshed = useRef(false);
  // A volta do passo extra, à espera das formas para cotar; e se esta
  // abertura já levou direto ao passo extra (ou não deve levar).
  const pendingResume = useRef<RampResume | null>(null);
  const extraDone = useRef(false);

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
    setQuotes({});
    setSelected(null);
    setQuoting(false);
    setExpired(false);
    setConfirmError(false);
    setOrderId(track);
    setBankPageOpen(false);
    setApprovedProvider(null);
    refreshed.current = false;
    pendingResume.current = !track && resume?.amountUsd ? resume : null;
    // Quem volta do passo extra não é levado de novo a ele.
    extraDone.current = !!track || !!resume;
    if (pendingResume.current?.amountUsd) setAmount(pendingResume.current.amountUsd);
    // A volta é lida uma vez, na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Com duas formas, a faixa vai do menor mínimo ao maior máximo entre elas.
  const { min, max } = rangeOf(ready);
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
    if (readApiError(error).code==='BLINDPAY_WALLET_DECLARATION_REQUIRED') {
      onClose();
      router.push('/wallet-declaration');
      return;
    }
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

  async function requestQuote(from: 'amount' | 'payer' | 'confirm', prefer: RampProvider | null = null) {
    if (!choice || running.current) return;
    // Atualizar a cotação mantém a forma escolhida; a volta do passo extra
    // abre na forma dada; o resto, na que rende mais.
    const keep = prefer ?? (from === 'confirm' ? selected : null);
    const routes = routesFor(choice.ready, Number(amountUsd));
    if (routes.length === 0) return;
    running.current = true;
    setQuoting(true);
    const mine = session.current;
    setAmountError(null);
    setPayerError({});
    setConfirmError(false);
    try {
      const round = await quoteEach(routes, (provider) =>
        quoteDeposit({
          country,
          amountUsd,
          provider,
          ...(withPayer ? { payerPhone: coPhoneE164(phone), payerBankCode: psePayerBankCode(bankCode) } : {}),
        }),
      );
      if (session.current !== mine) return;
      const picked = pickQuote(round, routes, keep);
      if ('error' in picked) {
        handleError(picked.error, from);
        return;
      }
      setQuotes(round.quotes);
      setSelected(picked.quote.provider);
      setExpired(false);
      setStep('confirm');
    } finally {
      running.current = false;
      setQuoting(false);
    }
  }

  // De volta do passo extra com valor: a cotação sai sozinha, assim que as
  // formas chegam, e abre na confirmação (52m).
  useEffect(() => {
    const pending = pendingResume.current;
    if (!visible || !choice || !pending?.amountUsd || amount !== pending.amountUsd) return;
    pendingResume.current = null;
    if (pending.approved) setApprovedProvider(pending.provider);
    void requestQuote('amount', pending.provider);
    // requestQuote é desta renderização, com o valor já posto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, choice, amount]);

  // Só a forma do passo extra ligada (nenhuma pronta): a janela leva direto a ele.
  useEffect(() => {
    if (!visible || extraDone.current || !choice || !onExtraStep) return;
    if (choice.ready.length === 0 && choice.extra) {
      extraDone.current = true;
      onExtraStep(null);
    }
  }, [visible, choice, onExtraStep]);

  /** "Usar a outra forma" (52a): volta à confirmação com a cotação dela. */
  function switchRoute(provider: RampProvider) {
    setSelected(provider);
    setExpired(false);
    setConfirmError(false);
    setStep('confirm');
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
      const created = await createOrder(quote.id, mine);
      if (!created || session.current !== mine) return;
      setOrderId(created.id);
      setStep('order');
    } catch (error) {
      if (session.current === mine) handleError(error, 'confirm');
    } finally {
      running.current = false;
    }
  }

  /**
   * Cria o depósito. Se a carteira ainda não recebe o dólar digital do
   * parceiro, o backend devolve a autorização (409 TRUSTLINE_REQUIRED): a
   * pessoa confirma com a digital, o app assina, envia e cria de novo, uma
   * vez. Cancelar a digital volta à confirmação, sem erro (devolve null).
   */
  async function createOrder(quoteId: string, mine: number): Promise<RampOrder | null> {
    try {
      return await createMutation.mutateAsync(quoteId);
    } catch (error) {
      const api = readApiError(error);
      const details = (api.details ?? {}) as {
        walletAccountId?: string;
        assetSymbol?: string;
        unsignedXdr?: string;
      };
      if (
        api.code !== 'TRUSTLINE_REQUIRED' ||
        !details.walletAccountId ||
        !details.assetSymbol ||
        !details.unsignedXdr
      ) {
        throw error;
      }
      const auth = await authenticateWithDeviceBiometrics({
        promptMessage: t('deposit.authPrompt'),
        promptDescription: t('deposit.authDescription'),
        requireDeviceLock: true,
      });
      if (session.current !== mine) return null;
      if (!auth.success) {
        setStep('confirm');
        if (auth.reason !== 'cancelled') setConfirmError(true);
        return null;
      }
      await submitSignedTrustline({
        walletAccountId: details.walletAccountId,
        assetSymbol: details.assetSymbol,
        signedXdr: await signWithTimeout(details.unsignedXdr),
      });
      if (session.current !== mine) return null;
      return createMutation.mutateAsync(quoteId);
    }
  }

  function startOver() {
    setQuotes({});
    setSelected(null);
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
        ? t('deposit.belowMin', { amount: formatUsdShort(min) })
        : amountError === 'aboveMax'
          ? t('deposit.aboveMax', { amount: formatUsdShort(max) })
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
            {t('deposit.range', { min: formatUsdShort(min), max: formatUsdShort(max) })}
          </SheetHint>
        ) : null}
        {error ? <SheetError message={error} /> : null}
        <Button3D
          label={t('deposit.continue')}
          onPress={continueFromAmount}
          disabled={!(Number(amountUsd) > 0)}
          loading={quoting}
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
          loading={quoting}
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
    return (
      <>
        {steps(withPayer ? 3 : 2, 'confirm')}
        {approvedProvider !== null && selected === approvedProvider ? (
          <SheetPositive message={tx('status.approved')} />
        ) : null}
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
            ...(otherRoute()
              ? [
                  {
                    label: t('deposit.confirm.otherRoute'),
                    value: t('deposit.confirm.compare'),
                    onPress: () => setStep('compare'),
                  },
                ]
              : []),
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

  /**
   * A outra forma, para a comparação: pronta e cotada, ou pedindo o passo
   * extra. Sem cotação (o valor fora da faixa dela, ou ela não respondeu),
   * ela não aparece.
   */
  function otherRoute(): { route: RampRouteCapability; quote: RampQuote | null } | null {
    if (!choice) return null;
    const other = choice.ready.find((r) => r.provider !== selected && quotes[r.provider]);
    if (other) return { route: other, quote: quotes[other.provider] ?? null };
    return choice.extra ? { route: choice.extra, quote: null } : null;
  }

  function column(r: RampRouteCapability, q: RampQuote | null, kycDone: boolean): RouteColumn {
    return {
      partner: providerName(r.provider),
      quote: q
        ? {
            amount: formatFiat(q.fiatCurrency, q.fiatAmount, q.wholeUnitOnly),
            rate: formatRate(q.fiatCurrency, q.exchangeRate.applied),
            fee: formatUsdV2(q.fees.providerUsd),
          }
        : null,
      limits: t('deposit.fees.limitValue', { min: formatUsdShort(r.minUsd), max: formatUsdShort(r.maxUsd) }),
      arrival: arrivalText(r.estimatedArrivalMinutes),
      kycDone,
    };
  }

  /** 52a e 52b: as duas formas lado a lado. */
  function renderCompare(q: RampQuote) {
    const other = otherRoute();
    if (!other || !route) return renderConfirm(q);
    return (
      <>
        <Text style={styles.intro}>{t('compare.intro')}</Text>
        <RouteCompare
          amountLabel={t('deposit.confirm.youPay')}
          current={column(route, q, true)}
          other={column(other.route, other.quote, other.quote !== null)}
        />
        {other.quote ? (
          <>
            <Text style={styles.best}>{t('compare.best')}</Text>
            <Button3D label={t('compare.useOther')} onPress={() => switchRoute(other.route.provider)} />
          </>
        ) : (
          <>
            <Text style={styles.extraNote}>{t('compare.extraStepNote')}</Text>
            <Button3D label={t('compare.extraStep')} onPress={() => onExtraStep?.(amountUsd)} />
          </>
        )}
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
        // 50k2: a segunda forma manda também referência, banco e favorecido.
        return [
          {
            key: 'clabe',
            label: t('deposit.pay.destination', { context: 'spei' }),
            value: formatClabe(instructions.clabe),
            copyValue: instructions.clabe,
          },
          amountRow(instructions.amount ?? o.fiatAmount),
          instructions.reference
            ? {
                key: 'reference',
                label: t('deposit.pay.reference'),
                value: instructions.reference,
                copyValue: instructions.reference,
              }
            : null,
          instructions.bankName
            ? { key: 'bank', label: t('deposit.pay.bank'), value: instructions.bankName, small: true }
            : null,
          instructions.recipientName
            ? { key: 'recipient', label: t('deposit.pay.recipient'), value: instructions.recipientName, small: true }
            : null,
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
        {instructions.method === 'spei' && instructions.sourceClabeEnding ? (
          <SheetNote>{t('deposit.pay.sourceAccount', { ending: instructions.sourceClabeEnding })}</SheetNote>
        ) : instructions.method !== 'pix' ? (
          <SheetNote>{t('deposit.pay.sourceWarning', { context })}</SheetNote>
        ) : null}
        {instructions.method === 'spei' && instructions.deadline && formatClock(instructions.deadline) ? (
          <Text style={styles.deadline}>{t('deposit.pay.deadline', { time: formatClock(instructions.deadline) })}</Text>
        ) : null}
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
      case 'compare':
        return quote ? renderCompare(quote) : renderAmount();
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

  const sub = step === 'fees' || step === 'banks' || step === 'compare';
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
              : step === 'compare'
                ? t('compare.title')
                : t('deposit.title', { context })
        }
        icon={sub ? undefined : method === 'pix' ? 'pix' : 'landmark'}
        onBack={sub ? () => setStep(step === 'banks' ? 'payer' : 'confirm') : undefined}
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
  // 52a: embaixo da comparação.
  best: {
    textAlign: 'center',
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textTertiary,
  },
  // 50k2: o prazo para pagar, embaixo do aviso.
  deadline: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 15,
    color: V2Colors.textTertiary,
  },
  // 52b.
  extraNote: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
});
