import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from '@/lib/i18n';
import { setFormatCountry } from '@/lib/i18n/format';
import { deviceLanguage, isAppLanguage, type AppLanguage } from '@/lib/i18n/languages';
import type { CountryCode } from '@/lib/locale/countries';
import { useAuthStore } from '@/lib/stores/auth.store';

interface LocaleState {
  /** Idioma escolhido. Nulo: segue o do aparelho. Vale para o aparelho, não para a conta. */
  language: AppLanguage | null;
  /**
   * País de cada conta que entrou neste aparelho, pelo id do usuário. A escolha
   * do primeiro acesso (48a) aparece uma vez por conta: sair e entrar de novo
   * não pergunta outra vez, e outra conta no mesmo aparelho escolhe o dela.
   */
  countryByAccount: Record<string, CountryCode>;
  _hydrated: boolean;

  setLanguage: (language: AppLanguage) => void;
  setCountry: (accountId: string, country: CountryCode) => void;
}

function applyLanguage(language: AppLanguage | null) {
  const next = language ?? deviceLanguage();
  if (i18next.language !== next) void i18next.changeLanguage(next);
}

/** País e idioma (Figma 48 e 49). */
export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      language: null,
      countryByAccount: {},
      _hydrated: false,

      // Troca na hora (48b, 48c e 49c).
      setLanguage: (language) => {
        set({ language });
        applyLanguage(language);
      },
      setCountry: (accountId, country) =>
        set((s) => ({ countryByAccount: { ...s.countryByAccount, [accountId]: country } })),
    }),
    {
      name: 'smartpig-locale',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ language: s.language, countryByAccount: s.countryByAccount }),
      onRehydrateStorage: () => (state) => {
        const language = isAppLanguage(state?.language) ? state.language : null;
        applyLanguage(language);
        useLocaleStore.setState({ language, _hydrated: true });
      },
    },
  ),
);

/**
 * O país da conta que está no app vai para a formatação de números
 * (lib/i18n/format): "8,4%" ou "8.4%" no espanhol do México.
 */
function syncFormatCountry(): void {
  const accountId = useAuthStore.getState().contractId;
  setFormatCountry(accountId ? (useLocaleStore.getState().countryByAccount[accountId] ?? null) : null);
}

useLocaleStore.subscribe(syncFormatCountry);
useAuthStore.subscribe(syncFormatCountry);
