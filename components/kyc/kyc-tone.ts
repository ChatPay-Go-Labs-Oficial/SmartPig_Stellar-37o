import { V2Colors, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import type { V2IconName } from '@/components/v2';
import type { KycSituation } from '@/lib/kyc/situation';

/** Tom de cada situação do cadastro (Figma 43 a 47). */
export type KycTone = 'accent' | 'success' | 'error' | 'warning' | 'neutral' | 'muted';

export interface KycToneColors {
  /** Ícone e rótulo colorido (Home). */
  icon: string;
  /** Selo do ícone. */
  seal: string;
  /** Fundo e borda do cartão (Carteira, Depositar e Sacar). */
  card: string;
  border: string;
  /** Borda do selo grande da tela (76). */
  sealBorder: string;
}

/**
 * Cores do tom. O neutro (sem cadastro no Depositar, 44e) é o branco de
 * vidro; o apagado (recusa sem reenvio, 44d, 45d e 45j), o mesmo com o ícone
 * em cinza; os outros, a cor do estado a 6% no cartão, 14% no selo e 32% na
 * borda.
 */
export function useKycToneColors(tone: KycTone): KycToneColors {
  const accent = useAccent();
  if (tone === 'muted') {
    return {
      icon: V2Colors.textSecondary,
      seal: V2Colors.chip,
      card: V2Colors.surface,
      border: V2Colors.surfaceBorderStrong,
      sealBorder: V2Colors.chipBorder,
    };
  }
  if (tone === 'neutral') {
    return {
      icon: V2Colors.text,
      seal: V2Colors.chip,
      card: V2Colors.surface,
      border: V2Colors.chipBorder,
      sealBorder: V2Colors.chipBorder,
    };
  }
  const base =
    tone === 'accent'
      ? accent.base
      : tone === 'success'
        ? V2Colors.success
        : tone === 'error'
          ? V2Colors.error
          : V2Colors.warning;
  return {
    // Na cor do app, o ícone vai no tom claro (#f878d3), como no Figma.
    icon: tone === 'accent' ? accent.light : base,
    seal: withAlpha(base, 0.14),
    card: withAlpha(base, 0.06),
    border: withAlpha(base, 0.32),
    sealBorder: withAlpha(base, 0.32),
  };
}

/** Tom e ícone da situação nos cartões, na linha da Home e no Depositar e Sacar. */
export function kycToneOf(situation: KycSituation): { tone: KycTone; icon: V2IconName } {
  switch (situation.kind) {
    case 'review':
      return { tone: 'accent', icon: 'clock' };
    case 'approved':
      return { tone: 'success', icon: 'check' };
    case 'rejected':
      // Sem reenvio, o Pix fica indisponível: sem o vermelho (44d, 45d, 45j).
      return situation.rejection.type === 'final'
        ? { tone: 'muted', icon: 'info' }
        : { tone: 'error', icon: 'alert' };
    case 'info':
      return { tone: 'warning', icon: 'file-text' };
    case 'incomplete':
      return { tone: 'accent', icon: 'id-card' };
    case 'error':
      return { tone: 'error', icon: 'cloud-off' };
    default:
      return { tone: 'neutral', icon: 'id-card' };
  }
}
