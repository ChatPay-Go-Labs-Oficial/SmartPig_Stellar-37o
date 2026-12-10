import { Tabs } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TabBar, type TabBarItem } from '@/components/v2';
import { LevelUpGate } from '@/components/v2/experience';
import { PiggyUnlockGate } from '@/components/guardar/PiggyUnlockScene';
import { useAutoWalletActivation } from '@/hooks/use-auto-wallet-activation';
import { useExperienceModeSync } from '@/hooks/use-experience-mode-sync';

type TabName = 'index' | 'vaults' | 'learn' | 'wallet' | 'profile';

// Os nomes vêm do idioma do app (home.tabs).
const TABS: readonly { name: TabName; icon: TabBarItem['icon'] }[] = [
  { name: 'index', icon: 'home' },
  // A rota segue "vaults": links e históricos apontam para ela.
  { name: 'vaults', icon: 'piggy' },
  { name: 'learn', icon: 'graduation' },
  { name: 'wallet', icon: 'wallet' },
  { name: 'profile', icon: 'user' },
];

// Abas já migradas para o V2 (fundo V2Colors.background). Sai quando todas forem.
const V2_ROUTES: ReadonlySet<string> = new Set(['vaults', 'learn', 'wallet', 'profile']);

export default function TabLayout() {
  useAutoWalletActivation();
  useExperienceModeSync();
  const { t } = useTranslation('home');
  const items = useMemo<TabBarItem[]>(
    () => TABS.map((tab) => ({ ...tab, title: t(`tabs.${tab.name}`) })),
    [t],
  );

  return (
    <>
      <Tabs
        tabBar={(props) => <TabBar {...props} items={items} v2Routes={V2_ROUTES} />}
        screenOptions={{ headerShown: false }}
      >
        {items.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
        ))}
      </Tabs>
      {/* Subida do Nível de Usuário (37a), por cima das abas e da lição. */}
      <LevelUpGate />
      {/* Porquinho liberado pela trilha (11b), por cima da Guardar. */}
      <PiggyUnlockGate />
    </>
  );
}
