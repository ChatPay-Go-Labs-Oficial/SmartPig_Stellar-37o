import { router } from 'expo-router';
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
  SheetPositive,
  SheetWarning,
  StepProgress,
  SummaryCard,
  type QuickOption,
} from '@/components/guardar/sheet/SheetParts';
import { DepositStatus } from '@/components/wallet/deposit/DepositParts';
import { RouteCompare, type RouteColumn } from '@/components/wallet/RouteCompare';
import { useRouteChoice } from '@/hooks/use-route-choice';
import { readApiError } from '@/lib/api/errors';
import { submitTrustlineXdr } from '@/lib/api/trustlines';
import {
  createWithdrawal,
  getWithdrawal,
  quoteWithdrawal,
  refreshWithdrawal,
  signWithdrawal,
  type PayoutMethod,
  type RampCountry,
  type RampCountryCapabilities,
  type RampOrder,
  type RampProvider,
  type RampQuote,
  type RampRouteCapability,
} from '@/lib/api/ramp';
import { signWithTimeout } from '@/lib/guardar/vault-operation';
import { useBlindPayReceiver } from '@/lib/queries/blindpay.queries';
import { portfolioKeys } from '@/lib/queries/portfolio.queries';
import { rampKeys, useWithdrawalOrder } from '@/lib/queries/ramp.queries';
import { walletKeys } from '@/lib/queries/wallets.queries';
import { classifyDepositError } from '@/lib/ramp/deposit-errors';
import { arrivalOf, formatClock, formatFiat, formatRate, formatUsdShort } from '@/lib/ramp/format';
import { PAYOUT_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import { latestPayoutAccount, payoutAccountOf, type PayoutAccount } from '@/lib/ramp/payout-account';
import {
  pickQuote,
  providerName,
  quoteEach,
  rangeOf,
  routesFor,
  type RouteQuotes,
} from '@/lib/ramp/routes';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { RampResume } from '@/lib/stores/extra-step.store';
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
  | 'compare'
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
  /**
   * A outra forma pede o passo extra (52b2): "Fazer o passo extra", com o
   * valor da cotação; sem valor (null) quando só ela está ligada e a janela
   * leva direto ao passo extra.
   */
  onExtraStep?: (amountUsd: string | null) => void;
  /**
   * De volta do passo extra: a confirmação com o mesmo valor, na forma dada
   * (a nova, com o aviso verde da 52m, quando ele foi aprovado).
   */
  resume?: RampResume | null;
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
 * Com duas formas (México), o app cota as duas e abre na que rende mais; a
 * outra aparece na comparação (51c2, 52a2), ou pede o passo extra (52b).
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
  onExtraStep,
  resume = null,
}: WithdrawSheetProps) {
  const { t: tx } = useTranslation('extraStep');
  const { t } = useTranslation('ramp');
  const queryClient = useQueryClient();
  const contractId = useAuthStore((s) => s.contractId);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  // O cadastro do país do saque: a conta pode ter cadastro em mais de um.
  const tracking = track !== null;
  const receiverQuery = useBlindPayReceiver(visible && !tracking ? contractId : null, country);

  const choice = useRouteChoice(capabilities, 'withdraw', visible && !tracking);

  const receiver = receiverQuery.data;
  const bankAccount = latestPayoutAccount(receiver?.bankAccounts);
  const payoutAccount = bankAccount ? payoutAccountOf(bankAccount) : null;
  // O cadastro chegou e não tem a conta que recebe (51n).
  const missingAccount = receiver !== undefined && !bankAccount;

  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('');
  const [chip, setChip] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<AmountError>(null);
  const [quotes, setQuotes] = useState<RouteQuotes>({});
  const [selected, setSelected] = useState<RampProvider | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [expired, setExpired] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  // A forma aprovada agora no passo extra: o aviso verde na confirmação (52m).
  const [approvedProvider, setApprovedProvider] = useState<RampProvider | null>(null);

  // A forma em uso: a escolhida pela cotação; antes dela, a do cadastro do app.
  const ready = choice?.ready ?? [];
  const route =
    choice === undefined
      ? undefined
      : (ready.find((r) => r.provider === selected) ?? ready[0] ?? null);
  const quote = selected ? (quotes[selected] ?? null) : null;
  const method = (route?.method as PayoutMethod | undefined) ?? PAYOUT_METHOD_BY_COUNTRY[country];
  // Contexto dos textos: a chave sem sufixo é a do Pix.
  const context = method === 'pix' ? undefined : method;
  const wholeUnitOnly = capabilities?.wholeUnitOnly ?? country !== 'BR';

  // Trava contra toque duplo, e a sessão de abertura: resposta que chega
  // depois de fechar a janela não muda nada.
  const running = useRef(false);
  const session = useRef(0);
  const lastStatus = useRef<string | null>(null);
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
    setQuotes({});
    setSelected(null);
    setQuoting(false);
    setExpired(false);
    setConfirmError(null);
    setOrderId(track);
    setApprovedProvider(null);
    lastStatus.current = null;
    pendingResume.current = !track && resume?.amountUsd ? resume : null;
    // Quem volta do passo extra não é levado de novo a ele.
    extraDone.current = !!track || !!resume;
    if (pendingResume.current?.amountUsd) setAmount(pendingResume.current.amountUsd);
    // A volta é lida uma vez, na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Com duas formas, a faixa vai do menor mínimo ao maior máximo entre elas.
  const { min, max } = rangeOf(ready);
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
    if (readApiError(error).code==='BLINDPAY_WALLET_DECLARATION_REQUIRED') {
      onClose();
      router.push('/wallet-declaration');
      return;
    }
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

  async function requestQuote(from: 'amount' | 'confirm', prefer: RampProvider | null = null) {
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
    setConfirmError(null);
    try {
      const round = await quoteEach(routes, (provider) => quoteWithdrawal({ country, amountUsd, provider }));
      if (session.current !== mine) return;
      const picked = pickQuote(round, routes, keep);
      if ('error' in picked) {
        handleError(picked.error, from);
        return;
      }
      setQuotes(round.quotes);
      setSelected(picked.quote.provider);
      // Cotação nova, saque novo.
      setOrderId(null);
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

  /** "Usar a outra forma" (52a2): volta à confirmação com a cotação dela. */
  function switchRoute(provider: RampProvider) {
    setSelected(provider);
    // Um saque que parou na assinatura era da outra forma.
    setOrderId(null);
    setExpired(false);
    setConfirmError(null);
    setStep('confirm');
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
    setQuotes({});
    setSelected(null);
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
        ? t('deposit.belowMin', { amount: formatUsdShort(min) })
        : amountError === 'aboveMax'
          ? t('deposit.aboveMax', { amount: formatUsdShort(max) })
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
            min: formatUsdShort(min),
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
          loading={quoting}
          loadingLabel={t('deposit.quoting')}
        />
      </>
    );
  }

  function renderConfirm(q: RampQuote) {
    return (
      <>
        {steps(2, 'confirm')}
        {approvedProvider !== null && selected === approvedProvider ? (
          <SheetPositive message={tx('status.approved')} />
        ) : null}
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
          <SheetError message={confirmError} />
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
            amount: fiat(q.fiatAmount, q.fiatCurrency),
            rate: formatRate(q.fiatCurrency, q.exchangeRate.applied),
            fee: formatUsdV2(q.fees.providerUsd),
          }
        : null,
      limits: t('deposit.fees.limitValue', { min: formatUsdShort(r.minUsd), max: formatUsdShort(r.maxUsd) }),
      arrival: arrivalText(r.estimatedArrivalMinutes),
      kycDone,
    };
  }

  /** 52a2 e 52b: as duas formas lado a lado, no passo de confirmar. */
  function renderCompare(q: RampQuote) {
    const other = otherRoute();
    if (!other || !route) return renderConfirm(q);
    return (
      <>
        {steps(2, 'confirm')}
        <Text style={styles.intro}>{t('compare.intro')}</Text>
        <FieldLabel>{t('deposit.confirm.summary')}</FieldLabel>
        <RouteCompare
          amountLabel={t('withdraw.confirm.youGet')}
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
        <SheetLink label={t('deposit.confirm.back')} onPress={() => setStep('confirm')} />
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
      case 'compare':
        return quote ? renderCompare(quote) : renderAmount();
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

  const sub = step === 'fees' || step === 'compare';

  return (
    <V2Sheet
      visible={visible}
      onClose={onClose}
      title={
        step === 'fees'
          ? t('deposit.fees.title')
          : step === 'compare'
            ? t('compare.title', { context: 'withdraw' })
            : t('withdraw.title', { context })
      }
      icon={sub ? undefined : method === 'pix' ? 'pix' : 'landmark'}
      onBack={sub ? () => setStep('confirm') : undefined}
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
  // 52a2: embaixo da comparação.
  best: {
    textAlign: 'center',
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textTertiary,
  },
  // 52b.
  extraNote: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
});
