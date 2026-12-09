import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { KycCountry } from '@/lib/kyc/country';

export type KycIntent = 'deposit' | 'withdraw';

/**
 * Chave do cadastro de um país da conta. A conta tem um cadastro por país, e o
 * que o app lembra dele (aviso de aprovado, reenvio, resposta) é de cada um.
 */
export function kycNoticeKey(accountId: string, country: KycCountry): string {
  return `${accountId}:${country}`;
}

/**
 * O que o app lembra sobre os avisos do cadastro (Figma 43b, 43l, 45f e 47g).
 * Nada do cadastro em si: só se há aviso de aprovado por mostrar e qual ação a
 * pessoa tentou antes do cadastro. `awaiting`, `sentAt` e `answeredAt` são de
 * cada país da conta (`kycNoticeKey`); `intent`, da conta.
 *
 * - `awaiting`: a conta foi vista com o cadastro por aprovar neste aparelho. O
 *   aviso de aprovado aparece uma única vez, no primeiro lugar em que a pessoa
 *   o vê (Home ou Carteira), e só para quem esperava a aprovação: quem já
 *   estava aprovado antes desta versão não recebe o aviso.
 * - `intent`: Depositar ou Sacar, tocado antes do cadastro aprovado. O botão
 *   do aprovado segue essa ação (43b e 47g); sem ela, "Depositar agora".
 * - `sentAt`: quando o último reenvio foi feito neste aparelho. O servidor
 *   guarda só a data do primeiro envio; sem ela, o "Enviado" da Sua
 *   verificação mostraria a data de antes da recusa.
 * - `answeredAt`: quando o último pedido de informação foi respondido neste
 *   aparelho: a Sua verificação mostra "Respostas enviadas" com a data (43u).
 * - `back`: a pessoa trocou de volta para um país com o cadastro aprovado. A
 *   Carteira mostra "De volta" uma vez, no lugar do aviso de aprovado (53e).
 */
interface KycNoticeState {
  awaiting: Record<string, true>;
  intent: Record<string, KycIntent>;
  sentAt: Record<string, string>;
  answeredAt: Record<string, string>;
  back: Record<string, true>;
  markAwaiting: (key: string) => void;
  /** Aviso de aprovado visto: some da Home e da Carteira e não volta. */
  consumeApproved: (key: string) => void;
  setIntent: (accountId: string, intent: KycIntent) => void;
  clearIntent: (accountId: string) => void;
  markSent: (key: string, at: string) => void;
  markAnswered: (key: string, at: string) => void;
  markBack: (key: string) => void;
  /** "De volta" visto na Carteira: não volta. */
  consumeBack: (key: string) => void;
}

/** O guardado antes dos países, pela conta só, é do Brasil: o único país até então. */
function toBrazil<T>(record: unknown): Record<string, T> {
  if (!record || typeof record !== 'object') return {};
  return Object.fromEntries(
    Object.entries(record as Record<string, T>).map(([key, value]) => [
      key.includes(':') ? key : `${key}:BR`,
      value,
    ]),
  );
}

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  if (!(key in record)) return record;
  const next = { ...record };
  delete next[key];
  return next;
}

export const useKycNoticeStore = create<KycNoticeState>()(
  persist(
    (set, get) => ({
      awaiting: {},
      intent: {},
      sentAt: {},
      answeredAt: {},
      back: {},
      markAwaiting: (key) => {
        if (get().awaiting[key]) return;
        set((s) => ({ awaiting: { ...s.awaiting, [key]: true } }));
      },
      consumeApproved: (key) => set((s) => ({ awaiting: without(s.awaiting, key) })),
      setIntent: (accountId, intent) => {
        if (get().intent[accountId] === intent) return;
        set((s) => ({ intent: { ...s.intent, [accountId]: intent } }));
      },
      clearIntent: (accountId) => set((s) => ({ intent: without(s.intent, accountId) })),
      markSent: (key, at) => set((s) => ({ sentAt: { ...s.sentAt, [key]: at } })),
      markAnswered: (key, at) => set((s) => ({ answeredAt: { ...s.answeredAt, [key]: at } })),
      markBack: (key) => {
        if (get().back[key]) return;
        set((s) => ({ back: { ...s.back, [key]: true } }));
      },
      consumeBack: (key) => set((s) => ({ back: without(s.back, key) })),
    }),
    {
      name: 'smartpig-kyc-notice',
      storage: createJSONStorage(() => AsyncStorage),
      // 1: aviso de aprovado, reenvio e resposta passam a ser por país.
      version: 1,
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<KycNoticeState>;
        if (version >= 1) return state as KycNoticeState;
        return {
          ...state,
          awaiting: toBrazil<true>(state.awaiting),
          sentAt: toBrazil<string>(state.sentAt),
          answeredAt: toBrazil<string>(state.answeredAt),
        } as KycNoticeState;
      },
      partialize: (s) => ({
        awaiting: s.awaiting,
        intent: s.intent,
        sentAt: s.sentAt,
        answeredAt: s.answeredAt,
        back: s.back,
      }),
    },
  ),
);
