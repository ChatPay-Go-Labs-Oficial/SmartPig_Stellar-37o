import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useContactsStore } from '@/lib/stores/contacts.store';
import { useExtraStepDraftStore } from '@/lib/stores/extra-step.store';
import { useGiftStore } from '@/lib/stores/gift.store';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';
import { useKycNoticeStore } from '@/lib/stores/kyc-notice.store';
import { sweepKycTempFiles } from '@/lib/kyc/files';
import { useNotificationsStore } from '@/lib/stores/notifications.store';
import { clearPushRegistration } from '@/lib/notifications/push-token';
import { usePixStore } from '@/lib/stores/pix.store';
import { useAppModeStore } from '@/lib/stores/app-mode.store';
import { useSettingsStore } from '@/lib/stores/settings.store';
import { useVersionGateStore } from '@/lib/stores/version-gate.store';

/** Chave da store de progresso da trilha v1, removida com a trilha V2. */
export const LEGACY_LEARNING_STORAGE_KEY = 'smartpig-learning-progress';

/**
 * Chave do rascunho do cadastro antigo (blindpay.store), removido com a
 * entrada antiga: nome, CPF e endereço no AsyncStorage, que o cadastro novo
 * não lê. Sai na abertura do app (dropLegacyStorage), na saída da conta e na
 * exclusão.
 */
export const LEGACY_BLINDPAY_STORAGE_KEY = 'smartpig-blindpay';

/**
 * Chave da memória das telas antigas da Etherfuse (etherfuse.store), que
 * saíram com o passo extra do México: cliente, organização e etapa do cadastro
 * antigo. Sai como a do cadastro antigo.
 */
export const LEGACY_ETHERFUSE_STORAGE_KEY = 'smartpig-etherfuse';

/** Apaga do aparelho o que sobrou de stores removidas. Nunca lança. */
export function dropLegacyStorage(): void {
  AsyncStorage.removeItem(LEGACY_BLINDPAY_STORAGE_KEY).catch(() => {});
  AsyncStorage.removeItem(LEGACY_ETHERFUSE_STORAGE_KEY).catch(() => {});
}

/**
 * Every persisted store in the app.
 *
 * Listing them by hand is the point: a store added later does not silently escape
 * the wipe, because adding one means touching this array. The previous approach —
 * clearing three stores inline in a screen handler — is how `gift` and `etherfuse`
 * came to survive a sign-out.
 */
const PERSISTED_STORES = [
  useAuthStore,
  useContactsStore,
  useExtraStepDraftStore,
  useGiftStore,
  useKycNoticeStore,
  useNotificationsStore,
  usePixStore,
  useAppModeStore,
  useSettingsStore,
  useVersionGateStore,
];

/**
 * Erases everything this device holds about the account.
 *
 * Two layers, and both are needed. The persisted copy in device storage is the one
 * that outlives the process; the in-memory copy is the one still readable while
 * the app is open. Clearing only storage would leave a Pix key sitting in memory.
 *
 * Written for account deletion, where the promise is absolute. It is deliberately
 * not wired into sign-out: that path works today and changing it is a separate
 * decision.
 *
 * Never throws. A device that refuses to clear one key must not stop a deletion
 * that already completed on the server — the account is gone either way, and
 * surfacing an error here would suggest otherwise.
 */
export async function wipeLocalState(): Promise<void> {
  for (const store of PERSISTED_STORES) {
    try {
      await store.persist.clearStorage();
    } catch {
      // Intentionally silent: see above.
    }
  }

  // Progresso da trilha v1, que ficava só no aparelho. A trilha agora vem do
  // backend; a chave antiga pode sobrar em quem atualizou o app.
  try {
    await AsyncStorage.removeItem(LEGACY_LEARNING_STORAGE_KEY);
    await AsyncStorage.removeItem(LEGACY_BLINDPAY_STORAGE_KEY);
    await AsyncStorage.removeItem(LEGACY_ETHERFUSE_STORAGE_KEY);
  } catch {
    // Intentionally silent: see above.
  }

  // Registro do push no SecureStore. O backend apaga os aparelhos com a conta;
  // aqui sobra só a cópia local, que faria o próximo login achar que já está
  // registrado.
  await clearPushRegistration();

  // Rascunho do cadastro Pix novo. Fica fora de PERSISTED_STORES porque não
  // usa o persist do zustand: o clear() apaga a cópia do aparelho e a da
  // memória, e nunca lança. A varredura leva foto ou PDF do documento que
  // tenha ficado no aparelho; também nunca lança.
  await useKycDraftStore.getState().clear();
  sweepKycTempFiles();

  // In-memory state, through each store's own reset. Only the stores that hold
  // something worth clearing expose one; the rest carry preferences that the
  // storage wipe already removed for the next launch.
  try {
    useContactsStore.getState().clear();
    useExtraStepDraftStore.getState().clear();
    usePixStore.getState().clearPixKey();
    // A data da última troca de modo é desta conta (ver app-mode.store).
    useAppModeStore.getState().reset();
    useNotificationsStore.getState().resetSession();
    useAuthStore.getState().clearAuth();
  } catch {
    // Intentionally silent: see above.
  }
}
