import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button3D, FitText, V2Sheet, V2Spinner } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import {
  AmountField,
  FieldLabel,
  QuickChips,
  SheetError,
  SheetHint,
  SheetLink,
  SheetProgress,
  SheetWarning,
  StepProgress,
  SummaryCard,
  type QuickOption,
} from '@/components/guardar/sheet/SheetParts';
import { DepositStatus } from '@/components/wallet/deposit/DepositParts';
import { readApiError } from '@/lib/api/errors';
import { submitTrustlineXdr } from '@/lib/api/etherfuse-ramp';
import {
  createWithdrawal,
  getWithdrawal,
  refreshWithdrawal,
  signWithdrawal,
  type PayoutMethod,
  type RampCountry,
  type RampCountryCapabilities,
  type RampOrder,
  type RampQuote,
} from '@/lib/api/ramp';
import { signWithTimeout } from '@/lib/guardar/vault-operation';
import { useBlindPayReceiver } from '@/lib/queries/blindpay.queries';
import { portfolioKeys } from '@/lib/queries/portfolio.queries';
import { rampKeys, useWithdrawalOrder, useWithdrawalQuote } from '@/lib/queries/ramp.queries';
import { walletKeys } from '@/lib/queries/wallets.queries';
import { classifyDepositError } from '@/lib/ramp/deposit-errors';
import { arrivalOf, formatClock, formatFiat, formatRate, formatUsdShort } from '@/lib/ramp/format';
import { PAYOUT_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import { latestPayoutAccount, payoutAccountOf, type PayoutAccount } from '@/lib/ramp/payout-account';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { RampTrackPreview } from '@/lib/wallet/history';
import { hasSupport, openSupport } from '@/lib/support';
import { formatUsdV2 } from '@/lib/utils/format';

/** Atalhos do Figma (51a); só os que cabem na faixa da configuração. */
const QUICK_USD = [10, 15, 20];

/** Três passos nos 4 países: a conta que recebe já está no cadastro. */
const TOTAL_STEPS = 3;

/**
 * Na Etherfuse, o destino do envio pode demorar a sair: a criação volta com o
 * parceiro "fora do ar" e o app tenta de novo, com a mesma cotação (51e).
 */
const CREATE_ATTEMPTS = 3;
const CREATE_RETRY_MS = 2500;

type Step =
  | 'amount'
  | 'confirm'
  | 'fees'
  | 'authorizing'
  | 'preparing'
  | 'order'
  | 'noAccount'
  | 'unavailable'
  | 'rejected';

type AmountError = 'belowMin' | 'aboveMax' | 'aboveBalance' | 'failed' | null;
type StepName = 'amount' | 'confirm' | 'authorize';

interface WithdrawSheetProps {
  visible: boolean;
  onClose: () => void;
  country: RampCountry;
  /**
   * O que o país oferece para a conta (`GET /ramp/capabilities`). undefined:
   * ainda carregando; null: não deu para ler.
   */
  capabilities: RampCountryCapabilities | null | undefined;
  /** Dólar na carteira: o saque não passa dele. */
  balance: number;
  /** O cadastro deixou de estar aprovado: a Sua verificação. */
  onNeedsKyc: () => void;
  /** Sem conta para receber (51n): o cadastro, que cria a conta que falta. */
  onAddAccount: () => void;
  /** O banco recusou a transferência (51i): a conta do cadastro. */
  onCheckAccount: () => void;
  /**
   * Um saque que já existe, aberto pelo Histórico (25k): a janela mostra só o
   * acompanhamento dele e termina em "Fechar".
   */
  track?: string | null;
  /** O que a linha do Histórico já sabe: aparece enquanto os detalhes chegam. */
  trackPreview?: RampTrackPreview | null;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sacar nos 4 países (Figma "Sacar", 51a a 51n): valor em dólar, até o saldo
 * da carteira, com a conta do cadastro que recebe; a cotação com câmbio e
 * taxas; a biometria; e o saque, montado pelo backend, assinado no aparelho e
 * enviado pelo backend com a taxa da tesouraria. Depois de enviado, ele é
 * acompanhado enquanto a janela está aberta; fechada, segue no backend e fica
 * no Histórico.
 *
 * Por ora, a primeira forma liberada do país. A escolha entre duas formas
 * (México) é a parte 4 da PR.
 */
export function WithdrawSheet({
  visible,
  onClose,
  country,
  capabilities,
  balance,
  onNeedsKyc,
  onAddAccount,
  onCheckAccount,
  track = null,
  trackPreview = null,
}: WithdrawSheetProps) {
  const { t } = useTranslation('ramp');
  const queryClient = useQueryClient();
  const contractId = useAuthStore((s) => s.contractId);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const quoteMutation = useWithdrawalQuote();
  // O cadastro do país do saque: a conta pode ter cadastro em mais de um.
  const tracking = track !== null;
  const receiverQuery = useBlindPayReceiver(visible && !tracking ? contractId : null, country);

  const route =
    capabilities === undefined ? undefined : (capabilities?.withdraw.find((r) => r.available) ?? null);
  const method = (route?.method as PayoutMethod | undefined) ?? PAYOUT_METHOD_BY_COUNTRY[country];
  // Contexto dos textos: a chave sem sufixo é a do Pix.
  const context = method === 'pix' ? undefined : method;
  const wholeUnitOnly = capabilities?.wholeUnitOnly ?? country !== 'BR';

  const receiver = receiverQuery.data;
  const bankAccount = latestPayoutAccount(receiver?.bankAccounts);
  const payoutAccount = bankAccount ? payoutAccountOf(bankAccount) : null;
  // O cadastro chegou e não tem a conta que recebe (51n).
  const missingAccount = receiver !== undefined && !bankAccount;

  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('');
  const [chip, setChip] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<AmountError>(null);
  const [quote, setQuote] = useState<RampQuote | null>(null);
  const [expired, setExpired] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Trava contra toque duplo, e a sessão de abertura: resposta que chega
  // depois de fechar a janela não muda nada.
  const running = useRef(false);
  const session = useRef(0);
  const lastStatus = useRef<string | null>(null);

  // Cada abertura começa do zero, antes de pintar.
  useLayoutEffect(() => {
    session.current += 1;
    if (!visible) return;
    setStep(track ? 'order' : 'amount');
    setAmount('');
    setChip(null);
    setAmountError(null);
    setQuote(null);
    setExpired(false);
    setConfirmError(null);
    setOrderId(track);
    lastStatus.current = null;
  }, [visible, track]);

  const orderQuery = useWithdrawalOrder(visible && step === 'order' ? orderId : null);
  const order = orderQuery.data ?? null;

  // A cotação vence sozinha na tela (51m).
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

  // A cada situação nova, o saldo da carteira e o Histórico se atualizam: o
  // dólar sai no envio e volta no estorno.
  useEffect(() => {
    const status = order?.status ?? null;
    if (!status || status === lastStatus.current) return;
    lastStatus.current = status;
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
  // O saldo em centavos, como aparece na tela ($12.40).
  const balanceCents = Math.floor(balance * 100 + 1e-6);

  const quickOptions: QuickOption[] = useMemo(
    () =>
      QUICK_USD.filter((v) => v >= min && (max === 0 || v <= max)).map((v) => ({
        key: String(v),
        label: formatUsdShort(v),
      })),
    [min, max],
  );

  function steps(n: number, name: StepName) {
    const names: Record<StepName, string> = {
      amount: t('steps.amount'),
      confirm: t('steps.confirm'),
      authorize: t('steps.authorize'),
    };
    return (
      <StepProgress
        step={n}
        total={TOTAL_STEPS}
        label=""
        caption={t('steps.label', { step: n, total: TOTAL_STEPS, name: names[name] })}
      />
    );
  }

  function fiat(value: string | null | undefined, currency = quote?.fiatCurrency): string {
    if (!value || !currency) return '';
    return formatFiat(currency, value, quote?.wholeUnitOnly ?? wholeUnitOnly);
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

  function continueFromAmount() {
    const value = Number(amountUsd);
    if (!(value > 0)) return;
    if (value < min) {
      setAmountError('belowMin');
      return;
    }
    if (Math.round(value * 100) > balanceCents) {
      setAmountError('aboveBalance');
      return;
    }
    if (max > 0 && value > max) {
      setAmountError('aboveMax');
      return;
    }
    void requestQuote('amount');
  }

  function handleError(error: unknown, from: 'amount' | 'confirm') {
    const { code } = readApiError(error);
    if (code === 'RAMP_BANK_ACCOUNT_MISSING') {
      setStep('noAccount');
      return;
    }
    // O saque ficou 24 horas sem assinatura: começa de novo, por uma cotação.
    if (code === 'RAMP_WITHDRAWAL_EXPIRED') {
      setOrderId(null);
      setStep('confirm');
      setExpired(true);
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
      case 'failed':
        if (from === 'confirm') {
          setStep('confirm');
          setConfirmError(t('withdraw.confirm.failed'));
        } else {
          setAmountError('failed');
        }
        break;
    }
  }

  async function requestQuote(from: 'amount' | 'confirm') {
    if (!route || running.current) return;
    running.current = true;
    const mine = session.current;
    setAmountError(null);
    setConfirmError(null);
    try {
      const next = await quoteMutation.mutateAsync({ country, amountUsd, provider: route.provider });
      if (session.current !== mine) return;
      setQuote(next);
      // Cotação nova, saque novo.
      setOrderId(null);
      setExpired(false);
      setStep('confirm');
    } catch (error) {
      if (session.current === mine) handleError(error, from);
    } finally {
      running.current = false;
    }
  }

  /** Cria o saque; com o parceiro fora do ar, tenta de novo com a mesma cotação. */
  async function create(quoteId: string, mine: number): Promise<RampOrder> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await createWithdrawal(quoteId);
      } catch (error) {
        const retry =
          attempt < CREATE_ATTEMPTS &&
          session.current === mine &&
          readApiError(error).code === 'RAMP_PROVIDER_UNAVAILABLE';
        if (!retry) throw error;
        await wait(CREATE_RETRY_MS);
      }
    }
  }

  async function authorize() {
    if (!quote || running.current) return;
    if (!orderId && Date.parse(quote.expiresAt) <= Date.now()) {
      setExpired(true);
      return;
    }
    running.current = true;
    const mine = session.current;
    setConfirmError(null);
    // Biometria ou bloqueio de tela antes de qualquer coisa, como no Guardar.
    setStep('authorizing');
    try {
      const auth = await authenticateWithDeviceBiometrics({
        promptMessage: t('withdraw.authPrompt'),
        promptDescription: t('withdraw.authDescription', { amount: fiat(quote.fiatAmount) }),
        requireDeviceLock: true,
      });
      if (session.current !== mine) return;
      if (!auth.success) {
        // Cancelou: volta à confirmação, sem erro (nada foi feito).
        setStep('confirm');
        if (auth.reason !== 'cancelled') setConfirmError(auth.message ?? t('withdraw.confirm.failed'));
        return;
      }

      setStep('preparing');
      // Uma tentativa anterior que parou na assinatura segue do mesmo saque,
      // com uma autorização nova para assinar (a anterior pode ter vencido).
      let current = orderId ? await getWithdrawal(orderId) : await create(quote.id, mine);
      if (orderId && current.status === 'awaiting_signature') current = await refreshWithdrawal(orderId);
      if (session.current !== mine) return;
      setOrderId(current.id);

      if (current.status === 'awaiting_signature' && current.signing) {
        const { delegationXdr, trustlineXdr } = current.signing;
        if (trustlineXdr && walletAddress) {
          await submitTrustlineXdr(await signWithTimeout(trustlineXdr), walletAddress);
        }
        current = await signWithdrawal(current.id, await signWithTimeout(delegationXdr));
      }
      if (session.current !== mine) return;
      queryClient.setQueryData(rampKeys.withdrawal(current.id), current);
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
    setConfirmError(null);
    setAmountError(null);
    lastStatus.current = null;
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

  function processingText(minutes: number | null | undefined): string {
    const arrival = arrivalOf(minutes);
    switch (arrival.kind) {
      case 'soon':
        return t('withdraw.status.processing.soon');
      case 'minutes':
        return t('withdraw.status.processing.minutes', { count: arrival.count });
      case 'hours':
        return t('withdraw.status.processing.hours', { count: arrival.count });
      case 'days':
        return t('withdraw.status.processing.days', { count: arrival.count });
    }
  }

  function accountText(account: PayoutAccount): string {
    switch (account.kind) {
      case 'pix':
        return t('withdraw.account.pix', {
          type: t(`withdraw.account.pixTypes.${account.keyType}`),
          key: account.key,
        });
      case 'clabe':
        return t('withdraw.account.clabe', { clabe: account.clabe });
      case 'transfers':
        return t('withdraw.account.transfers', {
          type: t(`withdraw.account.transfersTypes.${account.type}`),
          account: account.account,
        });
      case 'achCop':
        return t('withdraw.account.achCop', {
          bank: account.bank,
          kind: t(`withdraw.account.kinds.${account.accountKind}`),
          last: account.last,
        });
      case 'unknown':
        return t('withdraw.account.unknown', { context });
    }
  }

  // ─── Telas ─────────────────────────────────────────────────────────────────

  function renderAmount() {
    const error =
      amountError === 'belowMin'
        ? t('deposit.belowMin', { amount: formatUsdShort(route?.minUsd ?? 0) })
        : amountError === 'aboveMax'
          ? t('deposit.aboveMax', { amount: formatUsdShort(route?.maxUsd ?? 0) })
          : amountError === 'aboveBalance'
            ? t('withdraw.aboveBalance')
            : amountError === 'failed'
              ? t('withdraw.quoteFailed')
              : null;
    return (
      <>
        {steps(1, 'amount')}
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
        <SheetHint>
          {t('withdraw.available', {
            balance: formatUsdV2(balanceCents / 100),
            min: formatUsdShort(route?.minUsd ?? 0),
          })}
        </SheetHint>
        {/* 51b: o aviso ocupa o lugar da conta, e a janela não cresce. */}
        {error ? (
          <SheetError message={error} />
        ) : payoutAccount ? (
          <View style={styles.receive}>
            <Text style={styles.receiveLabel}>{t('withdraw.receivesIn')}</Text>
            <FitText style={styles.receiveValue}>{accountText(payoutAccount)}</FitText>
          </View>
        ) : null}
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

  function renderConfirm(q: RampQuote) {
    return (
      <>
        {steps(2, 'confirm')}
        <Text style={styles.intro}>{t('withdraw.confirm.intro')}</Text>
        <FieldLabel>{t('deposit.confirm.summary')}</FieldLabel>
        <SummaryCard
          rows={[
            { label: t('withdraw.confirm.youSend'), value: formatUsdV2(q.usdAmount) },
            { label: t('withdraw.confirm.youGet'), value: fiat(q.fiatAmount, q.fiatCurrency), highlight: true },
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
          <SheetError message={confirmError} />
        ) : (
          <SheetHint>{t('deposit.confirm.validUntil', { time: formatClock(q.expiresAt) })}</SheetHint>
        )}
        {expired ? (
          <Button3D
            label={t('deposit.confirm.refresh')}
            icon="refresh-cw"
            onPress={() => void requestQuote('confirm')}
            loading={quoteMutation.isPending}
            loadingLabel={t('deposit.quoting')}
          />
        ) : (
          <Button3D label={t('withdraw.confirm.cta')} onPress={() => void authorize()} />
        )}
        <SheetLink label={t('deposit.confirm.back')} onPress={() => setStep('amount')} />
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
              label: t('withdraw.limit'),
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
        {tracking ? null : steps(3, 'authorize')}
        <SheetProgress title={t('withdraw.preparing')} />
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
        // Pelo Histórico: o saque parou antes da assinatura e vence em 24 horas.
        return tracking ? renderUnconfirmed() : renderPreparing();
      case 'processing':
        return (
          <DepositStatus
            tone="accent"
            icon="clock"
            title={t('withdraw.status.processing.title')}
            caption={processingText(route?.estimatedArrivalMinutes)}
          />
        );
      case 'on_hold':
        return (
          <DepositStatus
            tone="accent"
            icon="clock"
            title={t('withdraw.status.onHold.title')}
            caption={t('withdraw.status.onHold.caption')}
            action={closeAction}
          />
        );
      case 'completed':
        return renderCompleted(fiat(order.fiatAmount ?? quote?.fiatAmount, order.fiatCurrency));
      case 'refunded':
        return renderRefunded(order.usdAmount ?? quote?.usdAmount ?? '0');
      case 'expired':
        return (
          <DepositStatus
            tone="warning"
            icon="clock"
            title={t('withdraw.status.expired.title')}
            caption={t('withdraw.status.expired.caption')}
            action={tracking ? closeAction : { label: t('withdraw.status.expired.cta'), onPress: startOver }}
          />
        );
      case 'failed':
        return order.failure?.code === 'BANK_TRANSFER_FAILED' ? (
          <DepositStatus
            tone="error"
            icon="alert"
            title={t('withdraw.status.bankRejected.title')}
            caption={t('withdraw.status.bankRejected.caption')}
            action={{ label: t('withdraw.status.bankRejected.cta'), onPress: onCheckAccount }}
          />
        ) : (
          renderFailed()
        );
    }
  }

  /**
   * Aberto pelo Histórico, antes de os detalhes chegarem: o concluído, o
   * devolvido e o não confirmado já aparecem como são; o resto espera, sem
   * parecer que o saque está sendo feito agora.
   */
  function renderTrackPreview() {
    const preview = trackPreview;
    const fiatText = preview ? fiat(preview.fiatAmount, preview.fiatCurrency ?? undefined) : '';
    if (preview?.status === 'done' && fiatText) return renderCompleted(fiatText);
    if (preview?.status === 'refunded') return renderRefunded(preview.usdAmount);
    if (preview?.status === 'unconfirmed') return renderUnconfirmed();
    return orderQuery.isError ? (
      <DepositStatus
        tone="warning"
        icon="alert"
        title={t('history.loadError.title')}
        caption={t('history.loadError.caption')}
        action={closeAction}
      />
    ) : (
      <SheetProgress title={t('history.loading')} />
    );
  }

  function renderUnconfirmed() {
    return (
      <DepositStatus
        tone="accent"
        icon="clock"
        title={t('withdraw.status.unconfirmed.title')}
        caption={t('withdraw.status.unconfirmed.caption')}
        action={closeAction}
      />
    );
  }

  function renderCompleted(fiatText: string) {
    return (
      <DepositStatus
        tone="success"
        icon="check"
        title={t('withdraw.status.completed.title')}
        caption={t('withdraw.status.completed.caption', { amount: fiatText })}
      />
    );
  }

  function renderRefunded(usdAmount: string) {
    return (
      <DepositStatus
        tone="warning"
        icon="refresh-cw"
        title={t('withdraw.status.refunded.title')}
        caption={t('withdraw.status.refunded.caption', { amount: formatUsdV2(usdAmount) })}
        action={closeAction}
      />
    );
  }

  function renderFailed() {
    return (
      <DepositStatus
        tone="error"
        icon="alert"
        title={t('withdraw.status.failed.title')}
        caption={t('withdraw.status.failed.caption')}
        action={support ?? closeAction}
      />
    );
  }

  function renderNoAccount() {
    return (
      <DepositStatus
        tone="accent"
        icon="landmark"
        title={t('withdraw.status.noAccount.title')}
        caption={t('withdraw.status.noAccount.caption', { context })}
        action={{ label: t('withdraw.status.noAccount.cta'), onPress: onAddAccount }}
      />
    );
  }

  function renderBody() {
    // Aberto pelo Histórico: o saque já existe, seja qual for a forma hoje.
    if (tracking) return renderOrder();
    if (route === undefined || (receiverQuery.isLoading && step === 'amount')) {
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
          title={t('withdraw.status.unavailable.title')}
          caption={t('withdraw.status.unavailable.caption', { context })}
          action={closeAction}
        />
      );
    }
    if (step === 'noAccount' || (missingAccount && step === 'amount')) return renderNoAccount();
    switch (step) {
      case 'amount':
        return renderAmount();
      case 'confirm':
        return quote ? renderConfirm(quote) : renderAmount();
      case 'fees':
        return quote ? renderFees(quote) : renderAmount();
      case 'authorizing':
        return (
          <>
            {steps(3, 'authorize')}
            <SheetProgress title={t('withdraw.authorizing')} caption={t('withdraw.authorizingCaption')} />
          </>
        );
      case 'preparing':
        return renderPreparing();
      case 'order':
        return renderOrder();
      case 'rejected':
        return (
          <DepositStatus
            tone="error"
            icon="alert"
            title={t('withdraw.status.rejected.title')}
            caption={t('withdraw.status.rejected.caption')}
            action={support ?? closeAction}
          />
        );
    }
  }

  return (
    <V2Sheet
      visible={visible}
      onClose={onClose}
      title={step === 'fees' ? t('deposit.fees.title') : t('withdraw.title', { context })}
      icon={step === 'fees' ? undefined : method === 'pix' ? 'pix' : 'landmark'}
      onBack={step === 'fees' ? () => setStep('confirm') : undefined}
      backLabel={t('deposit.confirm.back')}
      // Montando, assinando e enviando o saque, a janela espera a resposta.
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
  // "Recebe em" (51a): o rótulo em cima e a conta embaixo.
  receive: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  receiveLabel: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
  receiveValue: {
    fontFamily: V2Font.black,
    fontSize: 16,
    color: V2Colors.text,
  },
  loading: {
    alignItems: 'center',
    paddingVertical: 48,
  },
});
