import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font, V2Layout, V2Radius } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useAppMode } from '@/hooks/use-app-mode';
import { useKycCountry } from '@/hooks/use-kyc-country';
import { useTerms } from '@/hooks/use-terms';
import { useTransitionReady } from '@/hooks/use-transition-ready';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useDeposits } from '@/lib/queries/deposits.queries';
import { useWithdrawals } from '@/lib/queries/withdrawals.queries';
import { useUsdcTransfers } from '@/lib/queries/wallets.queries';
import { useGifts } from '@/lib/queries/gifts.queries';
import { useVaults } from '@/lib/queries/vaults.queries';
import { useRampTransactions } from '@/lib/queries/blindpay-ramp.queries';
import { useRampCapabilities } from '@/lib/queries/ramp.queries';
import { PAYIN_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import type { RampCountry } from '@/lib/api/ramp';
import { formatVaultNameForMode } from '@/lib/utils/format';
import {
  buildHistory,
  filterHistory,
  groupByMonth,
  type HistoryFilter,
  type HistoryItem,
  rampTrackPreview,
  type RampTrackPreview,
} from '@/lib/wallet/history';
import { FilterChip, ListCard, ScreenGlow, V2Icon } from '@/components/v2';
import { HistoryRow } from '@/components/wallet/HistoryRow';
import { DepositSheet } from '@/components/wallet/deposit/DepositSheet';
import { WithdrawSheet } from '@/components/wallet/withdraw/WithdrawSheet';

// Trocas ainda ficam de fora até o backend expor uma listagem de conversões.
// O texto dos depósitos e saques vem do `ramp`, pela forma do país.
const EMPTY_FILTER_KEY = {
  vaults: 'history.emptyVaults',
  transfers: 'history.emptyTransfers',
} as const satisfies Record<Exclude<HistoryFilter, 'all' | 'ramp'>, string>;

/** O depósito ou saque aberto pelo Histórico (25k). */
interface OpenedOperation {
  kind: 'deposit' | 'withdraw';
  id: string;
  country: RampCountry;
  preview: RampTrackPreview;
}

export default function WalletHistoryScreen() {
  const screenInsets = useScreenInsets();
  const accent = useAccent();
  const mode = useAppMode();
  const { t } = useTerms();
  const { t: tRamp } = useTranslation('ramp');
  const { t: tw } = useTranslation('wallet');
  const { t: tc } = useTranslation();
  const country = useKycCountry();
  const contractId = useAuthStore((s) => s.contractId);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [opened, setOpened] = useState<OpenedOperation | null>(null);
  // O que o país da operação oferece: o prazo de chegada do saque.
  const capabilities = useRampCapabilities(opened !== null);
  const openedCapabilities = opened
    ? (capabilities.data?.find((c) => c.country === opened.country) ?? null)
    : null;

  const deposits = useDeposits();
  const withdrawals = useWithdrawals();
  const transfers = useUsdcTransfers(walletAddress);
  const gifts = useGifts();
  const rampTransactions = useRampTransactions(contractId);
  const vaults = useVaults();
  const sources = [deposits, withdrawals, transfers, gifts, rampTransactions];

  const vaultAssetById = useMemo(() => {
    const map = new Map<string, string>();
    for (const vault of vaults.data ?? []) map.set(vault.id, vault.assetSymbol);
    return map;
  }, [vaults.data]);

  const items = useMemo(
    () =>
      buildHistory({
        deposits: deposits.data,
        withdrawals: withdrawals.data,
        transfers: transfers.data,
        gifts: gifts.data,
        rampTransactions: rampTransactions.data,
        vaultAssetById,
      }),
    [
      deposits.data,
      withdrawals.data,
      transfers.data,
      gifts.data,
      rampTransactions.data,
      vaultAssetById,
    ],
  );
  const groups = useMemo(
    () => groupByMonth(filterHistory(items, filter, country)),
    [items, filter, country],
  );

  const vaultNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const vault of vaults.data ?? []) map.set(vault.id, formatVaultNameForMode(vault.name, mode));
    return map;
  }, [vaults.data, mode]);

  // Cada fonte carrega no seu tempo; o histórico aparece quando todas
  // responderam (com dado ou erro), para a lista não "pular" de ordem.
  // A lista só monta depois da animação de entrada (ver useTransitionReady);
  // os dados já vêm aquecidos pela Carteira (usePrefetchHistory).
  const transitionReady = useTransitionReady();
  const isLoading = !transitionReady || sources.some((q) => q.isLoading);
  const allFailed = sources.every((q) => q.isError);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.allSettled(sources.map((q) => q.refetch()));
    setRefreshing(false);
  }

  // Contexto dos textos pela forma de depósito do país; sem sufixo, o Pix.
  const payin = PAYIN_METHOD_BY_COUNTRY[country];
  const rampContext = payin === 'pix' ? undefined : payin;

  function openOperation(item: HistoryItem) {
    if (!item.rampId) return;
    setOpened({
      kind: item.kind === 'ramp-deposit' ? 'deposit' : 'withdraw',
      id: item.rampId,
      country: item.country ?? 'BR',
      preview: rampTrackPreview(item),
    });
  }

  function goTo(path: '/verification' | '/kyc') {
    setOpened(null);
    router.push(path);
  }

  const filters: { id: HistoryFilter; label: string }[] = [
    { id: 'all', label: tw('history.filterAll') },
    { id: 'ramp', label: tRamp('history.filter', { context: rampContext }) },
    { id: 'vaults', label: t('history.filter.vaults') },
    { id: 'transfers', label: tw('history.filterTransfers') },
  ];

  return (
    <View style={styles.screen}>
      <ScreenGlow />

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
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={tc('actions.back')}
            hitSlop={8}
          >
            <V2Icon name="chevron-left" size={22} color={V2Colors.text} />
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>{tw('history.title')}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filters}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map((f) => (
            <FilterChip
              key={f.id}
              label={f.label}
              selected={filter === f.id}
              onPress={() => setFilter(f.id)}
            />
          ))}
        </ScrollView>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={accent.base} />
            <Text style={styles.mutedText}>{tw('history.loading')}</Text>
          </View>
        ) : allFailed ? (
          <View style={styles.messageCard}>
            <Text style={styles.mutedText}>{tw('history.error')}</Text>
            <Pressable onPress={handleRefresh} accessibilityRole="button" hitSlop={8}>
              <Text style={[styles.retry, { color: accent.base }]}>{tw('history.retry')}</Text>
            </Pressable>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={[styles.emptyIcon, { backgroundColor: accent.alpha(0.14) }]}>
              <V2Icon name="history" size={18} color={accent.base} />
            </View>
            <Text style={styles.emptyTitle}>{tw('history.emptyTitle')}</Text>
            <Text style={styles.emptyText}>{tw('history.emptyText')}</Text>
          </View>
        ) : groups.length === 0 ? (
          <View style={styles.messageCard}>
            <Text style={styles.mutedText}>
              {filter === 'ramp'
                ? tRamp('history.empty', { context: rampContext })
                : tw(EMPTY_FILTER_KEY[filter as Exclude<HistoryFilter, 'all' | 'ramp'>])}
            </Text>
          </View>
        ) : (
          groups.map((group) => (
            <View key={group.title} style={styles.group}>
              <Text style={styles.groupTitle}>{group.title}</Text>
              <ListCard style={styles.list}>
                {group.items.map((item) => (
                  <HistoryRow
                    key={item.key}
                    item={item}
                    vaultName={item.vaultId ? vaultNames.get(item.vaultId) : undefined}
                    onPress={item.rampId ? openOperation : undefined}
                  />
                ))}
              </ListCard>
            </View>
          ))
        )}
      </ScrollView>

      {/* 25k: a operação abre por cima do Histórico, na janela do Depositar ou do Sacar. */}
      <DepositSheet
        visible={opened?.kind === 'deposit'}
        onClose={() => setOpened(null)}
        country={opened?.country ?? country}
        capabilities={openedCapabilities}
        onNeedsKyc={() => goTo('/verification')}
        track={opened?.kind === 'deposit' ? opened.id : null}
        trackPreview={opened?.preview}
      />
      <WithdrawSheet
        visible={opened?.kind === 'withdraw'}
        onClose={() => setOpened(null)}
        country={opened?.country ?? country}
        capabilities={openedCapabilities}
        balance={0}
        onNeedsKyc={() => goTo('/verification')}
        onAddAccount={() => goTo('/kyc')}
        onCheckAccount={() => goTo('/verification')}
        track={opened?.kind === 'withdraw' ? opened.id : null}
        trackPreview={opened?.preview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  // Mesma coluna da Carteira: largura máxima centralizada.
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: V2Layout.gutter,
    gap: 14,
  },
  header: {
    minHeight: V2Layout.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: V2Font.black,
    fontSize: 22,
    letterSpacing: -0.44,
    color: V2Colors.text,
  },
  // Os filtros correm até a borda da tela, por baixo da margem lateral.
  filters: {
    marginHorizontal: -V2Layout.gutter,
    flexGrow: 0,
  },
  filtersContent: {
    paddingHorizontal: V2Layout.gutter,
    gap: 8,
  },
  loading: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 48,
  },
  group: {
    gap: 8,
  },
  groupTitle: {
    paddingLeft: 4,
    fontFamily: V2Font.extraBold,
    fontSize: 11,
    letterSpacing: 1.54,
    color: V2Colors.textTertiary,
  },
  list: {
    borderColor: V2Colors.surfaceBorderStrong,
  },
  messageCard: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: V2Radius.list,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  mutedText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
  retry: {
    fontFamily: V2Font.extraBold,
    fontSize: 13.5,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 26,
    paddingHorizontal: 16,
    borderRadius: V2Radius.list,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: V2Font.extraBold,
    fontSize: 14,
    color: V2Colors.text,
  },
  emptyText: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
});
