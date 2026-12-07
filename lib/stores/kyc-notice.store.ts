import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type KycIntent = 'deposit' | 'withdraw';

/**
 * O que o app lembra, por conta, sobre os avisos do cadastro (Figma 43b, 43l,
 * 45f e 47g). Nada do cadastro em si: só se há aviso de aprovado por mostrar
 * e qual ação a pessoa tentou antes do cadastro.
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
 */
interface KycNoticeState {
  awaiting: Record<string, true>;
  intent: Record<string, KycIntent>;
  sentAt: Record<string, string>;
  answeredAt: Record<string, string>;
  markAwaiting: (accountId: string) => void;
  /** Aviso de aprovado visto: some da Home e da Carteira e não volta. */
  consumeApproved: (accountId: string) => void;
  setIntent: (accountId: string, intent: KycIntent) => void;
  clearIntent: (accountId: string) => void;
  markSent: (accountId: string, at: string) => void;
  markAnswered: (accountId: string, at: string) => void;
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
      markAwaiting: (accountId) => {
        if (get().awaiting[accountId]) return;
        set((s) => ({ awaiting: { ...s.awaiting, [accountId]: true } }));
      },
      consumeApproved: (accountId) =>
        set((s) => ({ awaiting: without(s.awaiting, accountId) })),
      setIntent: (accountId, intent) => {
        if (get().intent[accountId] === intent) return;
        set((s) => ({ intent: { ...s.intent, [accountId]: intent } }));
      },
      clearIntent: (accountId) => set((s) => ({ intent: without(s.intent, accountId) })),
      markSent: (accountId, at) => set((s) => ({ sentAt: { ...s.sentAt, [accountId]: at } })),
      markAnswered: (accountId, at) =>
        set((s) => ({ answeredAt: { ...s.answeredAt, [accountId]: at } })),
    }),
    {
      name: 'smartpig-kyc-notice',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        awaiting: s.awaiting,
        intent: s.intent,
        sentAt: s.sentAt,
        answeredAt: s.answeredAt,
      }),
    },
  ),
);
