import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useKycCountry } from '@/hooks/use-kyc-country';
import type { KycCountry } from '@/lib/kyc/country';
import { kycSituationOf, type KycSituation } from '@/lib/kyc/situation';
import { useBlindPayReceiver, useKycStatus } from '@/lib/queries/blindpay.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import {
  draftCountry,
  hasDraftData,
  kycStagesFor,
  useKycDraftStore,
} from '@/lib/stores/kyc-draft.store';
import { kycNoticeKey, useKycNoticeStore } from '@/lib/stores/kyc-notice.store';

/**
 * Situações em que o aviso de aprovado passa a valer quando a aprovação
 * chegar. O pedido de informação só com depósitos e saques suspensos: com eles
 * ativos, a conta já estava aprovada.
 */
const AWAITING: readonly KycSituation['kind'][] = ['incomplete', 'review', 'rejected'];

function awaitsApproval(situation: KycSituation): boolean {
  if (situation.kind === 'review' && situation.operational) return false;
  return AWAITING.includes(situation.kind) || (situation.kind === 'info' && situation.paused);
}

/**
 * Situação do cadastro desta conta no país escolhido (lib/kyc/situation). A
 * conta tem um cadastro por país: aprovada no Brasil, ela vê o México sem
 * cadastro, e o Brasil aprovado de novo quando volta.
 *
 * `enabled` segura as consultas (ex.: a Carteira fora de foco).
 */
export function useKycSituation(enabled = true) {
  const contractId = useAuthStore((s) => s.contractId);
  const accountId = enabled ? contractId : null;
  const country: KycCountry = useKycCountry();
  const receiverQuery = useBlindPayReceiver(accountId, country);
  const statusQuery = useKycStatus(accountId, country);

  const receiver = receiverQuery.data;

  // O rascunho fica no aparelho, por conta e país: lido aqui quando o cadastro
  // ainda não foi aberto nesta execução, e de novo depois de apagado (a
  // aprovação apaga o rascunho e a leitura dele): sem isso, um cadastro que
  // sumisse depois deixaria a situação carregando para sempre.
  const draftReady = useKycDraftStore(
    (s) => s.hydrated && s.owner === accountId && s.country === country,
  );
  useEffect(() => {
    if (accountId && !draftReady) void useKycDraftStore.getState().hydrate(accountId, country);
  }, [accountId, country, draftReady]);
  const draft = useKycDraftStore((s) => s.draft);
  const completed = useKycDraftStore((s) => s.completed);

  const stages = kycStagesFor(country,draft.nationality);
  const draftStarted =
    draftReady &&
    draftCountry(draft) === country &&
    (completed.length > 0 || hasDraftData(draft));
  const remaining = stages.filter((stage) => !completed.includes(stage)).length;
  const draftComplete = draftReady && draftCountry(draft) === country && remaining === 0;
  const noticeKey = accountId ? kycNoticeKey(accountId, country) : null;
  const lastSentAt = useKycNoticeStore((s) => (noticeKey ? (s.sentAt[noticeKey] ?? null) : null));
  const answeredAt = useKycNoticeStore((s) =>
    noticeKey ? (s.answeredAt[noticeKey] ?? null) : null,
  );

  const situation = useMemo(
    () =>
      kycSituationOf({
        receiver,
        receiverError: receiverQuery.isError,
        status: statusQuery.data,
        statusError: statusQuery.isError,
        draftReady,
        draftStarted,
        remaining,
        draftComplete,
        country,
        lastSentAt,
        answeredAt,
      }),
    [
      receiver,
      receiverQuery.isError,
      statusQuery.data,
      statusQuery.isError,
      draftReady,
      draftStarted,
      remaining,
      draftComplete,
      country,
      lastSentAt,
      answeredAt,
    ],
  );

  // Quem é visto esperando a aprovação recebe o aviso de aprovado depois.
  const awaiting = awaitsApproval(situation);
  useEffect(() => {
    if (noticeKey && awaiting) useKycNoticeStore.getState().markAwaiting(noticeKey);
  }, [noticeKey, awaiting]);

  const refetchReceiver = receiverQuery.refetch;
  const refetchStatus = statusQuery.refetch;
  const retry = useCallback(() => {
    void refetchReceiver();
    void refetchStatus();
  }, [refetchReceiver, refetchStatus]);

  return { situation, country, accountId, retry };
}

/**
 * Aviso de aprovado na Home ou na Carteira (43l e 45f): uma única vez, no
 * primeiro lugar em que a pessoa o vê, para o cadastro do país escolhido. Fica
 * à vista enquanto a tela estiver em foco e some na próxima vez.
 */
export function useApprovedNotice(
  situation: KycSituation,
  accountId: string | null,
  country: KycCountry,
): boolean {
  const [showing, setShowing] = useState(false);
  const approved = situation.kind === 'approved';

  useFocusEffect(
    useCallback(() => {
      if (!approved || !accountId) return;
      const key = kycNoticeKey(accountId, country);
      const store = useKycNoticeStore.getState();
      if (!store.awaiting[key]) return;
      store.consumeApproved(key);
      setShowing(true);
      return () => setShowing(false);
    }, [approved, accountId, country]),
  );

  return showing && approved;
}

/**
 * "De volta" a um país com o cadastro aprovado (53e): na Carteira, uma vez, no
 * lugar do aviso de aprovado. Fica enquanto a tela estiver em foco.
 */
export function useBackNotice(
  situation: KycSituation,
  accountId: string | null,
  country: KycCountry,
): boolean {
  const [showing, setShowing] = useState(false);
  const approved = situation.kind === 'approved';

  useFocusEffect(
    useCallback(() => {
      if (!approved || !accountId) return;
      const key = kycNoticeKey(accountId, country);
      const store = useKycNoticeStore.getState();
      if (!store.back[key]) return;
      store.consumeBack(key);
      setShowing(true);
      return () => setShowing(false);
    }, [approved, accountId, country]),
  );

  return showing && approved;
}
