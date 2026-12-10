import { useEffect } from 'react';
import { router, useSegments } from 'expo-router';
import { useCountry, useLocaleReady } from '@/hooks/use-locale';
import { useAppLockStore } from '@/lib/stores/app-lock.store';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useOpeningStore } from '@/lib/stores/opening.store';
import { useVersionGateStore } from '@/lib/stores/version-gate.store';

/**
 * Abre "Onde você mora?" (48a) uma vez por conta: logo depois do login, com a
 * sessão pronta (nada do AppGate cobrindo o app) e a conta ainda sem país.
 * A pré-tela das notificações só aparece na Home, então espera esta escolha.
 */
export function CountryGate() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const accountId = useAuthStore((s) => s.contractId);
  const locked = useAppLockStore((s) => s.locked);
  const forceUpdateRequired = useVersionGateStore((s) => s.forceUpdateRequired);
  const openingDone = useOpeningStore((s) => s.exited);
  const ready = useLocaleReady();
  const country = useCountry();
  const segments = useSegments();
  const inTabs = segments[0] === '(tabs)';

  const due =
    isAuthenticated &&
    !!accountId &&
    !locked &&
    !forceUpdateRequired &&
    openingDone &&
    ready &&
    !country &&
    inTabs;

  useEffect(() => {
    if (due) router.push('/country');
  }, [due]);

  return null;
}
