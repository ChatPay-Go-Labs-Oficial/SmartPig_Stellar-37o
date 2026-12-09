/**
 * Nomes dos níveis do porquinho (constants/pig-levels.ts) e das etapas da
 * jornada do Nível de Usuário (constants/experience-tiers.ts).
 */
export const levels = {
  pig: {
    bebe: 'Porquinho Bebê',
    esperto: 'Porquinho Esperto',
    forte: 'Porquinho Forte',
    rei: 'Porquinho Rei',
    'rei-dourado': 'Porquinho Rei Dourado',
  },
  tier: {
    BEGINNER: {
      label: 'Iniciante',
      reward: 'Título Porquinho Iniciante e uma moldura nova.',
      rewardPending: 'Ao completar: título Porquinho Iniciante e uma moldura nova.',
      rewardDone: 'Você ganhou o título Porquinho Iniciante e a moldura nova.',
    },
    CONSISTENT: {
      label: 'Consistente',
      reward: 'Um emblema ao lado do seu nome em todo o app.',
      rewardPending: 'Ao completar: um emblema ao lado do seu nome em todo o app.',
      rewardDone: 'Você ganhou o emblema ao lado do seu nome.',
    },
    DEDICATED: {
      label: 'Dedicado',
      reward: 'Novas poses e expressões para o seu porquinho.',
      rewardPending: 'Ao completar: novas poses e expressões para o seu porquinho.',
      rewardDone: 'Você ganhou novas poses e expressões para o seu porquinho.',
    },
    VETERAN: {
      label: 'Veterano',
      reward: 'Um visual exclusivo para o seu porquinho.',
      rewardPending: 'Ao completar: um visual exclusivo para o seu porquinho.',
      rewardDone: 'Você ganhou o visual exclusivo do seu porquinho.',
    },
  },
} as const;
