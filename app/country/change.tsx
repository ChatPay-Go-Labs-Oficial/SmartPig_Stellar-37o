import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, SheetLink, V2Sheet } from '@/components/v2';
import { CountryOptions, type CountryBadge } from '@/components/country/CountryOptions';
import { LocaleScreen } from '@/components/country/LocaleScreen';
import { HistoryRow } from '@/components/wallet/HistoryRow';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useCountry, useLocaleActions } from '@/hooks/use-locale';
import type { RampKycStatus } from '@/lib/api/ramp';
import { kycCountryFor, type KycCountry } from '@/lib/kyc/country';
import { COUNTRIES, type CountryCode } from '@/lib/locale/countries';
import { useRampTransactions } from '@/lib/queries/blindpay-ramp.queries';
import { useKycSituations } from '@/lib/queries/ramp.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { kycDraftCountries } from '@/lib/stores/kyc-draft.store';
import { kycNoticeKey, useKycNoticeStore } from '@/lib/stores/kyc-notice.store';
import { buildHistory, type HistoryItem, type HistoryStatus } from '@/lib/wallet/history';

/** Situação do cadastro num país, como a lista mostra (53a). */
type CountrySituation = 'approved' | 'review' | 'incomplete' | 'action';

const BADGE_TONE = {
  approved: 'success',
  review: 'accent',
  incomplete: 'accent',
  action: 'error',
} as const;

/**
 * Pela situação guardada no servidor; sem cadastro lá, o rascunho começado
 * neste aparelho conta como incompleto. Recusa e pedido de informação pedem a
 * pessoa: "Ação necessária".
 */
function situationOf(status: RampKycStatus | undefined, hasDraft: boolean): CountrySituation | null {
  switch (status) {
    case 'approved':
      return 'approved';
    case 'in_review':
      return 'review';
    case 'incomplete':
      return 'incomplete';
    case 'rejected':
    case 'info_requested':
      return 'action';
    default:
      return hasDraft ? 'incomplete' : null;
  }
}

/** Depósito ou saque que ainda não terminou. */
const IN_PROGRESS: readonly HistoryStatus[] = ['processing', 'waiting', 'unconfirmed'];

/**
 * O aviso da troca, pelo que fica no país de onde a pessoa sai:
 * - depósito ou saque em andamento (53d), com a operação mais recente;
 * - cadastro aprovado ou com pedido de informação (49d);
 * - em análise (53b);
 * - incompleto, no servidor ou só no aparelho (53c).
 */
type SwitchNotice =
  | { kind: 'operation'; item: HistoryItem }
  | { kind: 'approved' }
  | { kind: 'review' }
  | { kind: 'incomplete' };

/**
 * País onde você mora, pelas Preferências (49b e 53a), com o país atual
 * marcado e a situação do cadastro em cada país. Trocar não apaga nada: o
 * cadastro e o rascunho de cada país ficam para quando a pessoa voltar. A
 * ordem dos avisos:
 * 1. depósito ou saque em andamento no país atual (53d);
 * 2. destino com o cadastro aprovado: troca direto, e a Carteira mostra
 *    "De volta" (53e);
 * 3. o cadastro do país atual: aprovado ou com pedido de informação (49d), em
 *    análise (53b) ou incompleto (53c);
 * 4. recusado ou sem cadastro: troca direto.
 */
export default function CountryChangeScreen() {
  const { t } = useTranslation('locale');
  const accountId = useAuthStore((s) => s.contractId);
  const current = useCountry();
  const { setCountry } = useLocaleActions();
  const situationsQuery = useKycSituations(accountId);
  const transactionsQuery = useRampTransactions(accountId);
  const [drafts, setDrafts] = useState<readonly KycCountry[] | null>(accountId ? null : []);
  const [pending, setPending] = useState<{ country: CountryCode; notice: SwitchNotice } | null>(
    null,
  );

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    kycDraftCountries(accountId)
      .then((found) => active && setDrafts(found))
      .catch(() => active && setDrafts([]));
    return () => {
      active = false;
    };
  }, [accountId]);

  const situations = useMemo(() => {
    const byCountry: Partial<Record<CountryCode, CountrySituation>> = {};
    for (const country of COUNTRIES) {
      const status = situationsQuery.data?.find((s) => s.country === country)?.status;
      const situation = situationOf(status, drafts?.includes(kycCountryFor(country)) ?? false);
      if (situation) byCountry[country] = situation;
    }
    return byCountry;
  }, [situationsQuery.data, drafts]);

  const badges = useMemo(() => {
    const out: Partial<Record<CountryCode, CountryBadge>> = {};
    for (const [country, situation] of Object.entries(situations) as [
      CountryCode,
      CountrySituation,
    ][]) {
      out[country] = { label: t(`change.situation.${situation}`), tone: BADGE_TONE[situation] };
    }
    return out;
  }, [situations, t]);

  // A operação mais recente do país atual que ainda não terminou.
  const operation = useMemo(() => {
    if (!current || !transactionsQuery.data) return null;
    return (
      buildHistory({ rampTransactions: transactionsQuery.data }).find(
        (item) => item.country === current && IN_PROGRESS.includes(item.status),
      ) ?? null
    );
  }, [current, transactionsQuery.data]);

  // Um toque antes de a situação chegar não troca sem o aviso devido. Sem
  // conexão, a troca segue sem aviso: nada se perde ao trocar.
  const ready =
    !accountId || (!situationsQuery.isPending && !transactionsQuery.isPending && drafts !== null);

  const noticeFor = (next: CountryCode): SwitchNotice | null => {
    if (operation) return { kind: 'operation', item: operation };
    if (situations[next] === 'approved') return null;
    const leaving = current ? situationsQuery.data?.find((s) => s.country === current) : undefined;
    switch (leaving?.status) {
      case 'approved':
      case 'info_requested':
        return { kind: 'approved' };
      case 'in_review':
        return { kind: 'review' };
      default:
        return current && situations[current] === 'incomplete' ? { kind: 'incomplete' } : null;
    }
  };

  const apply = (country: CountryCode) => {
    setCountry(country);
    if (accountId && situations[country] === 'approved') {
      useKycNoticeStore.getState().markBack(kycNoticeKey(accountId, kycCountryFor(country)));
    }
    router.back();
  };

  const select = (country: CountryCode) => {
    if (country === current || !ready) return;
    const notice = noticeFor(country);
    if (notice) setPending({ country, notice });
    else apply(country);
  };

  const leaving = current ?? 'BR';
  let message = '';
  if (pending) {
    switch (pending.notice.kind) {
      case 'operation':
        message = t(
          pending.notice.item.kind === 'ramp-deposit'
            ? 'switch.operation_deposit'
            : 'switch.operation_withdraw',
          { country: t(`countries.${leaving}.inCountry`) },
        );
        break;
      case 'approved':
        message = t('switch.message', { country: t(`countries.${leaving}.withArticle`) });
        break;
      case 'review':
        message = t('switch.review', { country: t(`countries.${leaving}.inCountry`) });
        break;
      case 'incomplete':
        message = t('switch.incomplete', { country: t(`countries.${leaving}.inCountry`) });
        break;
    }
  }

  return (
    <LocaleScreen
      onBack={() => router.back()}
      title={t('change.title')}
      subtitle={t('change.subtitle')}
    >
      <CountryOptions selected={current} onSelect={select} badges={badges} />

      <V2Sheet
        visible={pending !== null}
        onClose={() => setPending(null)}
        icon="globe"
        title={t('switch.title')}
      >
        <View style={styles.body}>
          <Text style={styles.message}>{message}</Text>
          {pending?.notice.kind === 'operation' ? (
            <View style={styles.operation}>
              <HistoryRow item={pending.notice.item} statusOnly />
            </View>
          ) : null}
          <Button3D
            label={t('switch.confirm')}
            onPress={() => {
              const next = pending?.country;
              setPending(null);
              if (next) apply(next);
            }}
          />
          <SheetLink accent label={t('switch.cancel')} onPress={() => setPending(null)} />
        </View>
      </V2Sheet>
    </LocaleScreen>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
  },
  message: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
  // 53d: a operação num cartão, como no Histórico.
  operation: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
});
