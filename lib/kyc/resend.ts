import { useCallback } from 'react';
import { Keyboard } from 'react-native';
import { router, useLocalSearchParams, useNavigation, type Href } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import { create } from 'zustand';
import { hasBackSide, isKycDocType, type KycDocType, type KycRoute } from '@/lib/kyc/documents';
import type { KycFix } from '@/lib/kyc/rejection';
import { useKycDraftStore, type KycDraft } from '@/lib/stores/kyc-draft.store';

/**
 * Reenvio dos itens recusados (Figma 43c, 43q, 43r, 43s e 43t, depois 43n e
 * 43o): só a foto, o número fiscal ou o comprovante que a recusa pediu, e a
 * revisão no fim, que manda o cadastro inteiro (o `resubmit` da BlindPay pede
 * tudo de novo).
 *
 * As telas do item abrem por cima da Sua verificação, numa pilha do cadastro
 * só com elas: o X e o voltar voltam à Sua verificação. A tela sabe que está
 * no reenvio pelo parâmetro `resend`; a fila dos itens fica aqui, em memória
 * (o app fechado no meio recomeça pela Sua verificação).
 */
interface KycResendState {
  /** Itens que faltam; o primeiro é o da vez. */
  queue: KycFix[];
  /** Itens do reenvio, para o andamento do cabeçalho. */
  total: number;
  start: (fixes: KycFix[]) => void;
  /** O documento trocado na conferência da foto: os dois lados vão de novo. */
  bothSides: () => void;
  /** Tira o item da vez e devolve o próximo. */
  advance: () => KycFix | null;
}

export const useKycResendStore = create<KycResendState>()((set, get) => ({
  queue: [],
  total: 0,
  start: (fixes) => set({ queue: fixes.map((fix) => ({ ...fix })), total: fixes.length }),
  bothSides: () =>
    set((state) => {
      const [current, ...rest] = state.queue;
      if (!current || current.item !== 'document' || current.sides === 'both') return state;
      return { queue: [{ ...current, sides: 'both' }, ...rest] };
    }),
  advance: () => {
    const queue = get().queue.slice(1);
    set({ queue });
    return queue[0] ?? null;
  },
}));

/** O parâmetro das telas do reenvio. */
const RESEND = { resend: '1' } as const;

function draftDocType(draft: KycDraft): KycDocType {
  return isKycDocType(draft.docType) ? draft.docType : 'ID_CARD';
}

/**
 * Os lados do documento a fotografar de novo. O PDF da versão digital vale
 * pelos dois: trocado por foto, vão a frente e o verso.
 */
export function resendSides(fix: KycFix, draft: KycDraft): 'front' | 'back' | 'both' {
  if (!hasBackSide(draftDocType(draft))) return 'front';
  if (draft.docSource === 'pdf') return 'both';
  return fix.sides ?? 'both';
}

/** A tela onde o item começa. */
export function resendRoutes(fix: KycFix, draft: KycDraft): KycRoute[] {
  switch (fix.item) {
    case 'document':
      return [
        {
          name: 'camera',
          params: { side: resendSides(fix, draft) === 'back' ? 'back' : 'front', ...RESEND },
        },
      ];
    case 'selfie':
      return [{ name: 'camera', params: { side: 'selfie', ...RESEND } }];
    case 'taxId':
      return [{ name: 'identity', params: { ...RESEND } }];
    case 'addressProof':
      return [{ name: 'address-proof', params: { ...RESEND } }];
  }
}

/** Abre o primeiro item, a partir da Sua verificação ou do Depositar e Sacar. */
export function startResend(fixes: KycFix[]): void {
  const [first] = fixes;
  if (!first) return;
  useKycResendStore.getState().start(fixes);
  const [route] = resendRoutes(first, useKycDraftStore.getState().draft);
  router.push({ pathname: `/kyc/${route.name}`, params: route.params } as Href);
}

/** O reenvio na tela: o item da vez e o andamento do cabeçalho, ou null fora dele. */
export function useKycResend(): { fix: KycFix; fraction: number } | null {
  const params = useLocalSearchParams<{ resend?: string }>();
  const fix = useKycResendStore((s) => s.queue[0] ?? null);
  const left = useKycResendStore((s) => s.queue.length);
  const total = useKycResendStore((s) => s.total);
  if (params.resend !== RESEND.resend || !fix) return null;
  // Cada item é um passo, e a revisão o último (43r: a frente de um item só, na metade).
  return { fix, fraction: (total - left + 1) / (total + 1) };
}

/**
 * Fim do item: o próximo, ou a revisão (43n). A pilha do cadastro fica só com
 * ele: o voltar volta à Sua verificação.
 */
export function useFinishResendItem() {
  const navigation = useNavigation();
  return useCallback(() => {
    Keyboard.dismiss();
    const next = useKycResendStore.getState().advance();
    const routes: KycRoute[] = next
      ? resendRoutes(next, useKycDraftStore.getState().draft)
      : [{ name: 'review' }];
    navigation.dispatch(CommonActions.reset({ index: routes.length - 1, routes }));
  }, [navigation]);
}
