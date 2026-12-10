import i18next from '@/lib/i18n';
import type { V2IconName } from '@/components/v2';
import type { ExperienceLevel, ExperienceTier } from '@/lib/api/experience';

// Nível de Usuário: as quatro etapas da jornada (Figma "Trilha · Seu nível",
// "Sua jornada"). O backend decide nível e etapa; aqui só o que a tela mostra.

/** Etapa da jornada. O Nível 0 (UNRANKED no backend) aparece como Iniciante, como no Figma. */
export type JourneyTier = Exclude<ExperienceTier, 'UNRANKED'>;

export interface TierInfo {
  tier: JourneyTier;
  /** Textos no idioma do app (lib/i18n/locales/<idioma>/levels.ts). */
  readonly label: string;
  firstLevel: number;
  lastLevel: number;
  /** Ícone da etapa: marcador da jornada, pílula do tier e selo do sheet. */
  icon: V2IconName;
  /** Recompensa por completar a etapa (sheet de níveis). */
  readonly reward: string;
  /** Linha da etapa ainda por completar. */
  readonly rewardPending: string;
  /** Linha da etapa concluída. */
  readonly rewardDone: string;
  /** Forma dos pontos de luz da moldura nesta etapa. */
  dot: 'circle' | 'diamond';
}

type TierText = 'label' | 'reward' | 'rewardPending' | 'rewardDone';

const tierText = (tier: JourneyTier, field: TierText): string =>
  i18next.t(`tier.${tier}.${field}`, { ns: 'levels' });

const TIER_TEXTS: readonly TierText[] = ['label', 'reward', 'rewardPending', 'rewardDone'];

/**
 * A etapa com os textos lidos no idioma do app a cada acesso. Os getters são
 * definidos à parte: num literal com spread, a compilação lê cada getter uma
 * vez e guarda o texto do momento em que o módulo carrega.
 */
function tierInfo(info: Omit<TierInfo, TierText>): TierInfo {
  const out = { ...info } as TierInfo;
  for (const field of TIER_TEXTS) {
    Object.defineProperty(out, field, { get: () => tierText(info.tier, field), enumerable: true });
  }
  return out;
}

export const JOURNEY: readonly TierInfo[] = [
  tierInfo({
    tier: 'BEGINNER',
    firstLevel: 1,
    lastLevel: 10,
    icon: 'sparkles',
    dot: 'circle',
  }),
  tierInfo({
    tier: 'CONSISTENT',
    firstLevel: 11,
    lastLevel: 25,
    icon: 'star',
    dot: 'diamond',
  }),
  tierInfo({
    tier: 'DEDICATED',
    firstLevel: 26,
    lastLevel: 40,
    icon: 'zap',
    dot: 'diamond',
  }),
  tierInfo({
    tier: 'VETERAN',
    firstLevel: 41,
    lastLevel: 50,
    icon: 'trophy',
    dot: 'diamond',
  }),
];

/** Etapa em que a pessoa está, para exibição. */
export function journeyTier(tier: ExperienceTier): TierInfo {
  return JOURNEY.find((info) => info.tier === tier) ?? JOURNEY[0];
}

/** Recompensa do backend que dá o título (Figma "Título: Porquinho Iniciante"). */
export const TITLE_REWARD_TIER = 'BEGINNER';

/**
 * Tamanho do nível atual em XP (o "196" de "51/196 XP"), para desenhar a régua.
 * null no nível máximo.
 */
export function levelSpan(level: ExperienceLevel): number | null {
  return level.nextLevelXp === null ? null : level.nextLevelXp - level.currentLevelXp;
}

/** Quanto do nível atual já foi percorrido, de 0 a 1. Cheio no nível máximo. */
export function levelFraction(level: ExperienceLevel): number {
  const span = levelSpan(level);
  if (span === null) return 1;
  return span > 0 ? Math.min(1, Math.max(0, level.xpIntoLevel / span)) : 0;
}
