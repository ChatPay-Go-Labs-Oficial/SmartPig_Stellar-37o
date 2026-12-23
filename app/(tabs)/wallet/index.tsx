import { useWalletComplianceGate } from '@/hooks/use-wallet-compliance-gate';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { V2Colors, V2Font, V2Layout, V2Radius } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useTerms } from '@/hooks/use-terms';
import { useApprovedNotice, useBackNotice, useKycSituation } from '@/hooks/use-kyc-situation';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useKycNoticeStore } from '@/lib/stores/kyc-notice.store';
import { usePortfolioSummary } from '@/lib/queries/portfolio.queries';
import { useVaults } from '@/lib/queries/vaults.queries';
import { useWalletTotal } from '@/hooks/use-wallet-total';
import { usePrefetchHistory } from '@/lib/queries/history.queries';
import { isMainnetNetwork } from '@/lib/stellar/config';
import { ActionKey3D, ListCard, NavChip, ScreenGlow, SegmentedControl } from '@/components/v2';
import { WalletBalanceCard } from '@/components/wallet/WalletBalanceCard';
import { WalletAssetRow } from '@/components/wallet/WalletAssetRow';
import { WalletPiggyList } from '@/components/wallet/WalletPiggyList';
import { SwapSheet } from '@/components/wallet/SwapSheet';
import { SwapSoonSheet } from '@/components/wallet/SwapSoonSheet';
import { MyGiftsSheet } from '@/components/wallet/MyGiftsSheet';
import { PixRampSheet } from '@/components/wallet/PixRampSheet';
import { KycSituationCard, noticeSituation } from '@/components/kyc/KycSituationCard';
import { BackNotice } from '@/components/country/BackNotice';
import { TransferModal } from '@/components/ui';
import { DepositSheet } from '@/components/wallet/deposit/DepositSheet';
import { WithdrawMethodSheet } from '@/components/wallet/withdraw/WithdrawMethodSheet';
import { WithdrawSheet } from '@/components/wallet/withdraw/WithdrawSheet';
import type { PayoutMethod } from '@/lib/api/ramp';
import { useRampCapabilities } from '@/lib/queries/ramp.queries';
import { PAYOUT_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import { useTranslation } from 'react-i18next';
import { SendSheet } from '@/components/wallet/SendSheet';
import { UsernameSheet } from '@/components/profile/UsernameSheet';
import { useCurrentUser } from '@/lib/queries/users.queries';
import { GiftSendSheet } from '@/components/gifts/GiftSendSheet';
import { useGiftEligibility } from '@/lib/queries/gifts.queries';
import { attemptActivation } from '@/lib/api/wallets';
import { lessonLockOf, type LessonLock } from '@/lib/utils/vault-access';
import { startResend } from '@/lib/kyc/resend';
import { useExtraStepFlowStore, type ExtraStepDirection, type RampResume } from '@/lib/stores/extra-step.store';

type PixAction = 'deposit' | 'withdraw';

type WalletSegment = 'coins' | 'piggies';

/**
 * Layout que depende da largura e da escala de fonte do aparelho (larguras de
 * texto medidas com a Inter):
 * - o chip "Histórico" vira só ícone quando ele e o seletor não cabem juntos;
 * - os rótulos das teclas têm um teto de escala comum, para não quebrarem no
 *   meio da palavra nem ficarem de tamanhos diferentes.
 */
function useWalletLayout() {
  const { width, fontScale } = useWindowDimensions();
  const column = Math.min(width, V2Layout.maxWidth);
  const scale = Math.min(fontScale, 1.3);
  // seletor + chip ≈ 110 + 178·escala, mais o gap e as margens
  const compactHistory = column < 2 * V2Layout.gutter + 8 + 110 + 178 * scale;
  // 4 colunas de tecla; 64 ≈ largura de "Transferir" na escala 1
  const keySlot = Math.min(88, (column - 2 * V2Layout.gutter - 30) / 4);
  const keyLabelScale = Math.min(1.3, Math.max(1, keySlot / 64));
  return { compactHistory, keyLabelScale };
}

export default function WalletScreen() {
  const ensureWalletCompliance=useWalletComplianceGate();
  const screenInsets = useScreenInsets();
  const { compactHistory, keyLabelScale } = useWalletLayout();
  const accent = useAccent();
  const { t, isPro } = useTerms();
  const { t: tw } = useTranslation('wallet');
  const isFocused = useIsFocused();
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const walletAccountId = useAuthStore((s) => s.walletAccountId);
  const contractId = useAuthStore((s) => s.contractId);
  const isActivated = useAuthStore((s) => s.isActivated);
  const setIsActivated = useAuthStore((s) => s.setIsActivated);

  const wallet = useWalletTotal(walletAddress);
  const { assetsQuery, assets, prices, totalUsd } = wallet;
  const portfolioQuery = usePortfolioSummary(!!walletAddress);
  const vaultsQuery = useVaults();
  const [segment, setSegment] = useState<WalletSegment>('coins');

  const usdcBalance = parseFloat(assets.find((a) => a.id === 'USDC')?.balance ?? '0') || 0;

  // Moeda cujo porquinho pede lições da trilha (Figma 17a): o primeiro vault
  // da moeda, na ordem do backend.
  const vaults = vaultsQuery.data;
  const lockByAsset = useMemo(() => {
    const map = new Map<string, LessonLock | null>();
    for (const vault of vaults ?? []) {
      const symbol = vault.assetSymbol.toUpperCase();
      if (!map.has(symbol)) map.set(symbol, lessonLockOf(vault));
    }
    return map;
  }, [vaults]);

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawMethodOpen, setWithdrawMethodOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [usernameOpen, setUsernameOpen] = useState(false);
  const myUsername = useCurrentUser().data?.username ?? null;
  const [swapSheetOpen, setSwapSheetOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftsOpen, setGiftsOpen] = useState(false);
  const { data: giftEligibility } = useGiftEligibility();

  // ?gifts=1 abre Meus presentes direto (bloqueio "presente" da exclusão de
  // conta, Figma 29i). ?pix=deposit|withdraw abre o Depositar ou o Sacar (o
  // botão do aprovado na Sua verificação, 43b e 47g). Os parâmetros saem em
  // seguida, para não reabrir sozinhos.
  const { gifts: giftsParam, pix: pixParam } = useLocalSearchParams<{
    gifts?: string;
    pix?: string;
  }>();
  const navigation = useNavigation();
  useEffect(() => {
    if (!giftsParam) return;
    setGiftsOpen(true);
    router.setParams({ gifts: undefined });
  }, [giftsParam]);

  // Conta não ativada na rede (Figma 17i/17j). A tentativa automática da
  // abertura do app é silenciosa (useAutoWalletActivation); esta é a manual.
  const [activating, setActivating] = useState(false);
  const [activationError, setActivationError] = useState<string | null>(null);
  const handleActivate = useCallback(async () => {
    if (activating || !walletAddress || !walletAccountId || !contractId) return;
    setActivating(true);
    setActivationError(null);
    const result = await attemptActivation({
      userId: contractId,
      walletAccountId,
      stellarAddress: walletAddress,
    });
    if (result.success) setIsActivated(true);
    else setActivationError(t('wallet.activate.fail') + result.error);
    setActivating(false);
  }, [activating, walletAddress, walletAccountId, contractId, setIsActivated, t]);
  const [refreshing, setRefreshing] = useState(false);

  // Situação do cadastro: o cartão no topo (43k, 43l, 45a a 45e) e o crivo
  // do Depositar e do Sacar (44a a 45w).
  const kyc = useKycSituation(isFocused);
  // O que cada país oferece para a conta: as janelas do Depositar e do Sacar
  // leem daqui.
  const capabilitiesQuery = useRampCapabilities(isFocused || depositOpen || withdrawOpen);
  const countryCapabilities = capabilitiesQuery.data
    ? (capabilitiesQuery.data.find((c) => c.country === kyc.country) ?? null)
    : capabilitiesQuery.isError
      ? null
      : undefined;
  const payoutMethod = countryCapabilities?.withdraw.find((r) => r.available)?.method as
    | PayoutMethod
    | undefined;
  const showApproved = useApprovedNotice(kyc.situation, kyc.accountId, kyc.country);
  // De volta a um país aprovado: "De volta" no lugar do aviso de aprovado (53e).
  const showBack = useBackNotice(kyc.situation, kyc.accountId, kyc.country);
  const kycNotice = noticeSituation(kyc.situation, showApproved && !showBack);

  // Com o cadastro aprovado, Depositar e Sacar abrem direto a forma do país;
  // no Pro, Sacar abre antes a escolha entre ela e outra carteira (51o).
  // Senão, o sheet com o método do país e a situação do cadastro. Um toque
  // antes de a situação chegar fica guardado e é executado quando ela chega.
  const [pendingPix, setPendingPix] = useState<PixAction | null>(null);
  const [rampSheetOpen, setRampSheetOpen] = useState(false);
  const [rampAction, setRampAction] = useState<PixAction>('deposit');

  // Passo extra do México (52c a 52p): aberto pelo Depositar ou pelo Sacar,
  // que fecham. Na volta, a janela reabre onde a pessoa estava: na
  // confirmação com o mesmo valor (com a forma nova, se aprovado, 52m) ou, sem
  // valor e aprovado, no começo. Sem valor e sem aprovação (a janela tinha ido
  // direto ao passo extra), não reabre: levaria de novo a ele.
  const [rampResume, setRampResume] = useState<RampResume | null>(null);

  function openExtraStep(direction: ExtraStepDirection, amountUsd: string | null) {
    setRampResume(null);
    if (direction === 'deposit') setDepositOpen(false);
    else setWithdrawOpen(false);
    useExtraStepFlowStore.getState().start({ direction, amountUsd });
    router.push('/extra-step');
  }

  useFocusEffect(
    useCallback(() => {
      const resume = useExtraStepFlowStore.getState().takeResume();
      if (!resume || (!resume.amountUsd && !resume.approved)) return;
      setRampResume(resume);
      if (resume.direction === 'deposit') setDepositOpen(true);
      else setWithdrawOpen(true);
    }, []),
  );

  function openRampModal(action: PixAction) {
    void ensureWalletCompliance(kyc.country,()=>{
      // Abertura pelo botão: começa do zero, sem a volta do passo extra.
      setRampResume(null);
      if (action === 'deposit') setDepositOpen(true);
      else if (isPro) setWithdrawMethodOpen(true);
      else setWithdrawOpen(true);
    });
  }

  function openPix(action: PixAction) {
    const situation = kyc.situation;
    if (situation.kind === 'loading') {
      setPendingPix(action);
      return;
    }
    const notice = useKycNoticeStore.getState();
    // Aprovado, ou com o pedido de informação respondido e a BlindPay
    // deixando operar: direto ao Depositar ou ao Sacar.
    if (situation.kind === 'approved' || (situation.kind === 'review' && situation.operational)) {
      if (kyc.accountId) notice.clearIntent(kyc.accountId);
      openRampModal(action);
      return;
    }
    // O botão do aprovado (43b e 47g) segue a ação tentada antes dele.
    if (kyc.accountId) {
      notice.setIntent(kyc.accountId, action);
    }
    setRampAction(action);
    setRampSheetOpen(true);
  }

  useEffect(() => {
    if (!pendingPix || kyc.situation.kind === 'loading') return;
    const action = pendingPix;
    setPendingPix(null);
    openPix(action);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPix, kyc.situation.kind]);

  useEffect(() => {
    if (pixParam !== 'deposit' && pixParam !== 'withdraw') return;
    // Pela navegação da Carteira: o router.setParams vale para a tela em foco,
    // que logo depois do dismissTo ainda é a Sua verificação. O parâmetro
    // ficava na Carteira, e um segundo "Depositar" não abria nada (07/12).
    navigation.setParams({ pix: undefined } as never);
    setPendingPix(pixParam);
  }, [pixParam, navigation]);

  // Callbacks estáveis: as teclas são memoizadas, e abrir um modal (setState
  // aqui) não deve re-renderizar as quatro a cada toque.
  const openPixRef = useRef(openPix);
  openPixRef.current = openPix;
  const handleDeposit = useCallback(() => openPixRef.current('deposit'), []);
  const handleWithdraw = useCallback(() => openPixRef.current('withdraw'), []);
  const handleSwap = useCallback(() => setSwapSheetOpen(true), []);
  // Enviar por @ (Figma 19a; Pro 19q). O envio por endereço (Pro) segue no
  // TransferModal, aberto de dentro do sheet.
  const handleSend = useCallback(() => setSendOpen(true), []);
  const handleHistory = useCallback(() => router.push('/(tabs)/wallet/history'), []);
  const handleGift = useCallback(() => setGiftOpen(true), []);
  const handleGifts = useCallback(() => setGiftsOpen(true), []);
  const refetchPortfolio = portfolioQuery.refetch;
  const refetchVaults = vaultsQuery.refetch;
  const retryPiggies = useCallback(() => {
    refetchPortfolio();
    refetchVaults();
  }, [refetchPortfolio, refetchVaults]);

  usePrefetchHistory(isFocused);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.allSettled([
      wallet.refetch(),
      portfolioQuery.refetch(),
      vaultsQuery.refetch(),
    ]);
    setRefreshing(false);
  }

  const showLoading = !assetsQuery.data && (assetsQuery.isLoading || !walletAddress);
  const showError = !assetsQuery.data && assetsQuery.isError;

  return (
    <View style={styles.screen}>
      <ScreenGlow />

      {/* A rolagem começa abaixo da barra de status: o conteúdo não passa por
          baixo dos ícones dela, e o "puxar para atualizar" não cai na câmera. */}
      <ScrollView
        style={{ marginTop: screenInsets.top }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: screenInsets.topGap, paddingBottom: screenInsets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={accent.base}
            colors={[accent.base]}
            progressBackgroundColor={V2Colors.sheetTop}
          />
        }
      >
        <View style={styles.titleRow}>
          <Text style={styles.title}>{tw('title')}</Text>
          {isPro && (
            <View style={styles.networkChip}>
              <Text style={styles.networkText}>
                {isMainnetNetwork() ? 'Stellar' : 'Stellar Testnet'}
              </Text>
            </View>
          )}
        </View>

        {showBack ? (
          <BackNotice country={kyc.country} />
        ) : kycNotice ? (
          <KycSituationCard situation={kycNotice} country={kyc.country} />
        ) : null}

        {showLoading ? (
          <View style={styles.state}>
            <ActivityIndicator color={accent.base} />
          </View>
        ) : showError ? (
          <View style={styles.state}>
            <Text style={styles.stateText}>{tw('loadError')}</Text>
            <Pressable onPress={() => assetsQuery.refetch()} accessibilityRole="button" hitSlop={8}>
              <Text style={[styles.stateAction, { color: accent.base }]}>{tw('retry')}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <WalletBalanceCard
              amountUsd={totalUsd}
              estimated={wallet.estimated}
              address={walletAddress}
              onGifts={handleGifts}
              activation={isActivated ? 'active' : activating ? 'activating' : 'inactive'}
              onActivate={handleActivate}
              activationError={activationError}
            />

            <View style={styles.actions}>
              <ActionKey3D
                icon="plus"
                label={tw('actions.deposit')}
                variant="primary"
                labelMaxScale={keyLabelScale}
                onPress={handleDeposit}
                accessibilityHint={tw('actions.depositHint')}
              />
              <ActionKey3D
                icon="arrow-up"
                label={tw('actions.withdraw')}
                labelMaxScale={keyLabelScale}
                onPress={handleWithdraw}
                accessibilityHint={tw('actions.withdrawHint')}
              />
              <ActionKey3D
                icon="refresh-cw"
                label={t('carteira.action.swap')}
                locked={!isPro}
                labelMaxScale={keyLabelScale}
                onPress={handleSwap}
                accessibilityHint={isPro ? tw('actions.swapHint') : tw('actions.soon')}
              />
              <ActionKey3D
                icon="send"
                label={t('carteira.action.send')}
                labelMaxScale={keyLabelScale}
                onPress={handleSend}
              />
            </View>

            <View style={styles.assetsSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.segmentSlot}>
                  <SegmentedControl
                    options={[
                      { id: 'coins', label: t('carteira.segment.coins') },
                      { id: 'piggies', label: t('carteira.segment.piggies') },
                    ]}
                    value={segment}
                    onChange={setSegment}
                  />
                </View>
                <NavChip
                  label={tw('historyChip')}
                  icon="history"
                  iconOnly={compactHistory}
                  onPress={handleHistory}
                  accessibilityLabel={tw('historyChipA11y')}
                />
              </View>

              {segment === 'coins' ? (
                <ListCard>
                  {assets.map((asset) => (
                    <WalletAssetRow
                      key={asset.id}
                      asset={asset}
                      usdPrice={prices[asset.id]}
                      lock={lockByAsset.get(asset.id) ?? null}
                    />
                  ))}
                </ListCard>
              ) : (
                <WalletPiggyList
                  vaults={vaultsQuery.data}
                  summary={portfolioQuery.data}
                  isLoading={portfolioQuery.isLoading || vaultsQuery.isLoading}
                  isError={portfolioQuery.isError || vaultsQuery.isError}
                  onRetry={retryPiggies}
                />
              )}
            </View>

          </>
        )}
      </ScrollView>

      <PixRampSheet
        visible={rampSheetOpen}
        action={rampAction}
        situation={kyc.situation}
        country={kyc.country}
        onClose={() => setRampSheetOpen(false)}
        onOpenRamp={() => {
          setRampSheetOpen(false);
          openRampModal(rampAction);
        }}
        onOpenForm={() => {
          setRampSheetOpen(false);
          router.push('/kyc');
        }}
        onOpenSituation={() => {
          setRampSheetOpen(false);
          router.push('/verification');
        }}
        onAnswer={() => {
          setRampSheetOpen(false);
          router.push('/info-request');
        }}
        onResend={(fixes) => {
          setRampSheetOpen(false);
          startResend(fixes);
        }}
        onRetry={kyc.retry}
      />

      <DepositSheet
        visible={depositOpen}
        onClose={() => {
          setDepositOpen(false);
          setRampResume(null);
        }}
        country={kyc.country}
        capabilities={countryCapabilities}
        onNeedsKyc={() => {
          setDepositOpen(false);
          router.push('/verification');
        }}
        onExtraStep={(amountUsd) => openExtraStep('deposit', amountUsd)}
        resume={rampResume?.direction === 'deposit' ? rampResume : null}
      />
      <WithdrawMethodSheet
        visible={withdrawMethodOpen}
        onClose={() => setWithdrawMethodOpen(false)}
        method={payoutMethod ?? PAYOUT_METHOD_BY_COUNTRY[kyc.country]}
        onSelectRamp={() => {
          setWithdrawMethodOpen(false);
          setWithdrawOpen(true);
        }}
        onSelectTransfer={() => {
          setWithdrawMethodOpen(false);
          setTransferOpen(true);
        }}
      />
      <WithdrawSheet
        visible={withdrawOpen}
        onClose={() => {
          setWithdrawOpen(false);
          setRampResume(null);
        }}
        country={kyc.country}
        capabilities={countryCapabilities}
        balance={usdcBalance}
        onNeedsKyc={() => {
          setWithdrawOpen(false);
          router.push('/verification');
        }}
        onAddAccount={() => {
          setWithdrawOpen(false);
          router.push('/kyc');
        }}
        onCheckAccount={() => {
          setWithdrawOpen(false);
          router.push('/verification');
        }}
        onExtraStep={(amountUsd) => openExtraStep('withdraw', amountUsd)}
        resume={rampResume?.direction === 'withdraw' ? rampResume : null}
      />
      <TransferModal visible={transferOpen} onClose={() => setTransferOpen(false)} />
      <SendSheet
        visible={sendOpen}
        onClose={() => setSendOpen(false)}
        assets={assets}
        lockByAsset={lockByAsset}
        onNeedUsername={() => {
          setSendOpen(false);
          setUsernameOpen(true);
        }}
        onAddress={() => {
          setSendOpen(false);
          setTransferOpen(true);
        }}
      />
      {/* 19m: a criação do @ volta para o envio quando o @ foi criado. */}
      <UsernameSheet
        visible={usernameOpen}
        onClose={() => {
          setUsernameOpen(false);
          if (myUsername) setSendOpen(true);
        }}
        current={null}
      />
      <MyGiftsSheet
        visible={giftsOpen}
        onClose={() => setGiftsOpen(false)}
        onSendGift={giftEligibility?.canGift ? handleGift : undefined}
      />
      <GiftSendSheet visible={giftOpen} onClose={() => setGiftOpen(false)} />
      {isPro ? (
        <SwapSheet
          visible={swapSheetOpen}
          assets={assets}
          walletAddress={walletAddress}
          walletAccountId={walletAccountId}
          onClose={() => setSwapSheetOpen(false)}
        />
      ) : (
        <SwapSoonSheet visible={swapSheetOpen} onClose={() => setSwapSheetOpen(false)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  // Coluna com largura máxima: em dobráveis e tablets o conteúdo não estica.
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: V2Layout.gutter,
    gap: V2Layout.sectionGap,
  },
  titleRow: {
    minHeight: V2Layout.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: V2Font.black,
    fontSize: 28,
    letterSpacing: -0.84,
    color: V2Colors.text,
  },
  networkChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: V2Radius.full,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: V2Colors.chip,
  },
  networkText: {
    fontFamily: V2Font.bold,
    fontSize: 11.5,
    color: V2Colors.textSecondary,
  },
  state: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  stateText: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
  stateAction: {
    fontFamily: V2Font.extraBold,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 10,
  },
  assetsSection: {
    paddingTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  segmentSlot: {
    flexShrink: 1,
  },
});
