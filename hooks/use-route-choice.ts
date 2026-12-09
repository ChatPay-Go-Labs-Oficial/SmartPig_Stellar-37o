import { useMemo } from 'react';
import type { RampCountryCapabilities } from '@/lib/api/ramp';
import { useProviderKycSituation } from '@/lib/queries/ramp.queries';
import { extraKycProvider, routeChoiceOf, type RouteChoice } from '@/lib/ramp/routes';
import { useAuthStore } from '@/lib/stores/auth.store';

/**
 * As formas de depositar ou sacar do país, separadas em prontas e a que pede o
 * passo extra (lib/ramp/routes). Com uma forma que pede o cadastro de outro
 * parceiro, a situação dele é consultada a cada abertura.
 *
 * undefined: ainda carregando; null: nenhuma forma (ou a configuração não
 * chegou).
 */
export function useRouteChoice(
  capabilities: RampCountryCapabilities | null | undefined,
  direction: 'deposit' | 'withdraw',
  enabled: boolean,
): RouteChoice | null | undefined {
  const accountId = useAuthStore((s) => s.contractId);
  const partner = capabilities ? extraKycProvider(capabilities[direction].filter((r) => r.available)) : null;
  const active = enabled && !!partner && !!accountId && !!capabilities;
  const situationQuery = useProviderKycSituation(
    active ? accountId : null,
    capabilities?.country ?? null,
    partner,
  );
  const situation = situationQuery.data;
  const waiting = active && situation === undefined && !situationQuery.isError;

  return useMemo(() => {
    if (capabilities === undefined || waiting) return undefined;
    if (capabilities === null) return null;
    // Sem resposta do parceiro, a forma dele fica de fora desta vez.
    return routeChoiceOf(capabilities[direction], situation ?? null);
  }, [capabilities, direction, waiting, situation]);
}
