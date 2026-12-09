import { useCallback } from 'react';
import { usePrivy } from '@privy-io/expo';
import { useAppModeStore } from '@/lib/stores/app-mode.store';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraftStore } from '@/lib/stores/extra-step.store';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';
import { sweepKycTempFiles } from '@/lib/kyc/files';
import { usePixStore } from '@/lib/stores/pix.store';
import { useContactsStore } from '@/lib/stores/contacts.store';
import { useLevelUpStore } from '@/lib/stores/level-up.store';
import { usePiggyUnlockStore } from '@/lib/stores/piggy-unlock.store';
import {
  LEGACY_BLINDPAY_STORAGE_KEY,
  LEGACY_ETHERFUSE_STORAGE_KEY,
  LEGACY_LEARNING_STORAGE_KEY,
} from '@/lib/security/wipe-local-state';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { blockSessionRestore } from '@/lib/security/session-restore-guard';
import { unregisterPushDevice } from '@/lib/notifications/push-token';
import { useNotificationsStore } from '@/lib/stores/notifications.store';

/** Quanto a saída espera o Privy antes de seguir sem ele. */
const PRIVY_LOGOUT_TIMEOUT_MS = 3_000;

/**
 * Sai da conta: a mesma sequência no Perfil e no cadeado.
 *
 * A ordem importa. Limpando a sessão local antes de o Privy terminar de sair,
 * o gate levava ao login com o usuário do Privy ainda em memória, e o login o
 * lia como sessão a restaurar: entrava de novo na Home, e voltava ao login
 * quando o Privy enfim saía. Agora:
 *
 * 1. bloqueia a restauração automática (cobre o Privy que não saiu a tempo);
 * 2. tira o aparelho do push da conta, com tempo-limite: o DELETE vai com o
 *    token do Privy, então tem que sair antes do logout;
 * 3. sai do Privy, com tempo-limite;
 * 4. só então limpa a sessão local e os dados sensíveis do aparelho.
 *
 * Não navega: sem sessão, o AppGate leva ao login, uma vez só, e limpa o
 * cache das consultas.
 */
export function useSignOut(): () => Promise<void> {
  const { logout } = usePrivy();

  return useCallback(async () => {
    blockSessionRestore();

    // Melhor esforço: falhando, o próximo login reatribui o token no backend.
    await unregisterPushDevice().catch(() => {});

    await Promise.race([
      logout().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, PRIVY_LOGOUT_TIMEOUT_MS)),
    ]);

    // Também desconecta o kit da smart account (ver clearAuth).
    useAuthStore.getState().clearAuth();
    // Chave Pix, rascunho do cadastro e documentos não podem sobreviver ao
    // logout num aparelho que outra pessoa pode voltar a usar (docs/security.md).
    // Rascunho do cadastro (nome, CPF, endereço): sai com a conta, junto com
    // foto ou PDF do documento que tenha ficado no aparelho.
    await useKycDraftStore.getState().clear();
    sweepKycTempFiles();
    // Rascunho do passo extra do México (RFC, profissão, comprovante).
    useExtraStepDraftStore.getState().clear();
    usePixStore.getState().clearPixKey();
    // O modo Lite/Pro é da conta e volta do backend no próximo login.
    useAppModeStore.getState().reset();
    // Cenas do PigFi Experience pedidas e ainda não vistas são da conta que saiu.
    useLevelUpStore.getState().dismiss();
    usePiggyUnlockStore.getState().dismiss();
    // Contatos salvos para o envio por @ são da conta que saiu.
    useContactsStore.getState().clear();
    // Rota de um push tocado e a pré-tela na fila são da conta que saiu.
    useNotificationsStore.getState().resetSession();
    // Progresso da trilha v1, de antes da trilha vir do backend.
    AsyncStorage.removeItem(LEGACY_LEARNING_STORAGE_KEY).catch(() => {});
    // Rascunho do cadastro antigo, se ainda estiver no aparelho.
    AsyncStorage.removeItem(LEGACY_BLINDPAY_STORAGE_KEY).catch(() => {});
    // Memória das telas antigas da Etherfuse, se ainda estiver no aparelho.
    AsyncStorage.removeItem(LEGACY_ETHERFUSE_STORAGE_KEY).catch(() => {});
  }, [logout]);
}
