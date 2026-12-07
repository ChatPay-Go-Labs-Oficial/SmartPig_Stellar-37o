import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useKycCountry } from '@/hooks/use-kyc-country';
import { isKycCountry, type KycCountry } from '@/lib/kyc/country';
import { kycSituationOf, type KycSituation } from '@/lib/kyc/situation';
import { useBlindPayReceiver, useKycStatus } from '@/lib/queries/blindpay.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import {
  draftCountry,
  hasDraftData,
  kycStagesFor,
  useKycDraftStore,
} from '@/lib/stores/kyc-draft.store';
import { useKycNoticeStore } from '@/lib/stores/kyc-notice.store';

/**
 * Situações em que o aviso de aprovado passa a valer quando a aprovação
 * chegar. O pedido de informação só com depósitos e saques suspensos: com eles
 * ativos, a conta já estava aprovada.
 */
const AWAITING: readonly KycSituation['kind'][] = ['incomplete', 'review', 'rejected'];

function awaitsApproval(situation: KycSituation): boolean {
  return AWAITING.includes(situation.kind) || (situation.kind === 'info' && situation.paused);
}

/**
 * Situação do cadastro desta conta (lib/kyc/situation), com o país dele: o do
 * cadastro já feito ou, sem cadastro, o da conta.
 *
 * `enabled` segura as consultas (ex.: a Carteira fora de foco).
 */
export function useKycSituation(enabled = true) {
  const contractId = useAuthStore((s) => s.contractId);
  const accountId = enabled ? contractId : null;
  const receiverQuery = useBlindPayReceiver(accountId);
  const statusQuery = useKycStatus(accountId);
  const accountCountry = useKycCountry();

  const receiver = receiverQuery.data;
  const country: KycCountry = isKycCountry(receiver?.country) ? receiver.country : accountCountry;

  // O rascunho fica no aparelho, por conta: lido aqui quando o cadastro ainda
  // não foi aberto nesta execução, e de novo depois de apagado (a aprovação
  // apaga o rascunho e a leitura dele): sem isso, um cadastro que sumisse
  // depois deixaria a situação carregando para sempre.
  const draftReady = useKycDraftStore((s) => s.hydrated && s.owner === accountId);
  useEffect(() => {
    if (accountId && !draftReady) void useKycDraftStore.getState().hydrate(accountId);
  }, [accountId, draftReady]);
  const draft = useKycDraftStore((s) => s.draft);
  const completed = useKycDraftStore((s) => s.completed);

  const stages = kycStagesFor(country);
  const draftStarted =
    draftReady &&
    draftCountry(draft) === country &&
    (completed.length > 0 || hasDraftData(draft));
  const remaining = stages.filter((stage) => !completed.includes(stage)).length;
  const draftComplete = draftReady && draftCountry(draft) === country && remaining === 0;
  const lastSentAt = useKycNoticeStore((s) => (accountId ? (s.sentAt[accountId] ?? null) : null));
  const answeredAt = useKycNoticeStore((s) =>
    accountId ? (s.answeredAt[accountId] ?? null) : null,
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
    if (accountId && awaiting) useKycNoticeStore.getState().markAwaiting(accountId);
  }, [accountId, awaiting]);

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
 * primeiro lugar em que a pessoa o vê. Fica à vista enquanto a tela estiver
 * em foco e some na próxima vez.
 */
export function useApprovedNotice(situation: KycSituation, accountId: string | null): boolean {
  const [showing, setShowing] = useState(false);
  const approved = situation.kind === 'approved';

  useFocusEffect(
    useCallback(() => {
      if (!approved || !accountId) return;
      const store = useKycNoticeStore.getState();
      if (!store.awaiting[accountId]) return;
      store.consumeApproved(accountId);
      setShowing(true);
      return () => setShowing(false);
    }, [approved, accountId]),
  );

  return showing && approved;
}
