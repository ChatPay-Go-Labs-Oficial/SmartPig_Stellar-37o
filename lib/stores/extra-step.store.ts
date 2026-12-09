import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ExtraAddressProofType, RampProvider } from '@/lib/api/ramp';

/**
 * O passo extra do México (Figma 52c a 52p): o rascunho do que a pessoa já
 * deu e o caminho de volta ao Depositar ou ao Sacar.
 *
 * O rascunho, como o do cadastro:
 * - Só no SecureStore (Keychain/Keystore): o RFC é um dado fiscal. No iPhone,
 *   com WHEN_UNLOCKED_THIS_DEVICE_ONLY, não vai para outro aparelho pelo
 *   backup.
 * - Tem dono: a conta vai gravada junto, e o rascunho de outra conta nunca
 *   aparece (useExtraStepDraft).
 * - Sai na saída da conta e na exclusão (use-sign-out, wipe-local-state), na
 *   aprovação e na recusa sem volta. Até lá fica: a correção do RFC (52n)
 *   mostra o que foi enviado.
 * - Do comprovante, só o link que o servidor devolve: o arquivo sai do
 *   aparelho logo depois do envio (KycFileField).
 */
export interface ExtraStepDraft {
  /** RFC como a pessoa digitou, em maiúsculas e sem espaços. */
  taxId: string;
  occupationCode: string;
  addressProofType: ExtraAddressProofType | '';
  addressProofUrl: string;
  addressProofName: string;
}

export const EMPTY_EXTRA_STEP_DRAFT: ExtraStepDraft = {
  taxId: '',
  occupationCode: '',
  addressProofType: '',
  addressProofUrl: '',
  addressProofName: '',
};

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const secureStorage = createJSONStorage(() => ({
  getItem: (name: string) => SecureStore.getItemAsync(name, SECURE_OPTIONS),
  setItem: (name: string, value: string) => SecureStore.setItemAsync(name, value, SECURE_OPTIONS),
  removeItem: (name: string) => SecureStore.deleteItemAsync(name, SECURE_OPTIONS),
}));

interface ExtraStepDraftState {
  owner: string | null;
  draft: ExtraStepDraft;
  /** Grava no rascunho da conta; o de outra conta é descartado antes. */
  update: (owner: string, patch: Partial<ExtraStepDraft>) => void;
  clear: () => void;
}

export const useExtraStepDraftStore = create<ExtraStepDraftState>()(
  persist(
    (set) => ({
      owner: null,
      draft: EMPTY_EXTRA_STEP_DRAFT,
      update: (owner, patch) =>
        set((state) => ({
          owner,
          draft: { ...(state.owner === owner ? state.draft : EMPTY_EXTRA_STEP_DRAFT), ...patch },
        })),
      clear: () => set({ owner: null, draft: EMPTY_EXTRA_STEP_DRAFT }),
    }),
    {
      name: 'smartpig-extra-step-draft',
      storage: secureStorage,
      version: 1,
      partialize: (state) => ({ owner: state.owner, draft: state.draft }),
    },
  ),
);

/** O rascunho da conta; vazio quando o guardado é de outra conta. */
export function useExtraStepDraft(owner: string | null): ExtraStepDraft {
  return useExtraStepDraftStore((s) =>
    owner && s.owner === owner ? s.draft : EMPTY_EXTRA_STEP_DRAFT,
  );
}

// ─── Volta ao Depositar e ao Sacar ──────────────────────────────────────────

export type ExtraStepDirection = 'deposit' | 'withdraw';

/**
 * Onde a pessoa estava quando abriu o passo extra, e o que a Carteira reabre
 * quando ele fecha: a confirmação com o mesmo valor (52m) ou, sem valor, o
 * começo do Depositar ou do Sacar.
 */
export interface ExtraStepOrigin {
  direction: ExtraStepDirection;
  /** Valor em dólar da cotação; null quando o passo extra abriu direto. */
  amountUsd: string | null;
}

export interface RampResume extends ExtraStepOrigin {
  /** A forma da cotação ao voltar; null: a que rende mais entre as prontas. */
  provider: RampProvider | null;
  /** Passo extra aprovado agora: o aviso verde na confirmação (52m). */
  approved: boolean;
}

interface ExtraStepFlowState {
  origin: ExtraStepOrigin | null;
  /** O que a Carteira reabre; ela limpa ao reabrir. */
  resume: RampResume | null;
  /**
   * A tela do parceiro não abriu nem com o link renovado: o aviso da selfie
   * mostra "Não deu para abrir" (52k).
   */
  selfieFailed: boolean;
  start: (origin: ExtraStepOrigin) => void;
  setSelfieFailed: (failed: boolean) => void;
  /** Fecha o passo extra: a Carteira reabre o Depositar ou o Sacar. */
  finish: (approved: boolean) => void;
  takeResume: () => RampResume | null;
}

export const useExtraStepFlowStore = create<ExtraStepFlowState>()((set, get) => ({
  origin: null,
  resume: null,
  selfieFailed: false,
  start: (origin) => set({ origin, resume: null, selfieFailed: false }),
  setSelfieFailed: (selfieFailed) => set({ selfieFailed }),
  finish: (approved) => {
    const { origin } = get();
    set({
      origin: null,
      resume: origin
        ? { ...origin, provider: approved ? 'etherfuse' : null, approved }
        : null,
    });
  },
  takeResume: () => {
    const { resume } = get();
    if (resume) set({ resume: null });
    return resume;
  },
}));
