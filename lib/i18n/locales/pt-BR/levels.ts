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
  /** Seu nível (app/(tabs)/learn/level.tsx) e as peças dele. */
  experience: {
    title: 'Seu nível',
    loadError: 'Não foi possível carregar o seu nível.',
    retry: 'Tentar novamente',
    hintDone: 'Você completou todas as etapas da jornada.',
    hintStart: 'Conclua lições da Trilha para chegar ao Nível 1.',
    hintNext: 'No Nível {{level}}, sua moldura ganha mais um ponto de luz.',
    heroA11y: 'Nível {{level}}, {{tier}}. {{xp}}',
    max: 'Nível máximo atingido',
    xpOf: '{{current}} de {{span}} XP',
    xpShort: '{{current}} / {{span}} XP',
    level: 'Nível {{level}}',
    titlePill: 'Título: {{title}}',
    remaining: '{{xp}} XP para o Nível {{level}}',
    daily: {
      title: 'Recompensa do dia',
      available: '+{{xp}} XP, uma vez por dia',
      taken: '+{{xp}} XP hoje. Volte amanhã.',
      take: 'Pegar',
      takeHint: 'Ganha {{xp}} XP',
      received: 'Recebida',
    },
    ways: {
      title: 'Como ganhar XP',
      daily: 'Recompensa do dia',
      lesson: 'Lição concluída',
      module: 'Módulo concluído',
      note: 'Guardar, tirar, trocar e enviar dinheiro não dão XP. Seu nível mostra o que você aprendeu; a evolução do porquinho mostra o que você guardou.',
    },
    journey: {
      title: 'Sua jornada',
      count: '4 etapas, 50 níveis',
      a11y: '{{tier}}, níveis {{first}} a {{last}}. {{status}}',
      done: 'Concluída',
      current: 'Você está aqui',
      locked: 'Bloqueada',
      range: 'Níveis {{first}} a {{last}}',
    },
    tierSheet: {
      introCurrent: 'Você está no Nível {{level}} de {{last}} e tem {{xp}} XP no total.',
      intro: 'Você está no Nível {{level}} e tem {{xp}} XP no total.',
      title: 'Níveis do {{tier}}',
      rewardTitle: 'Ao completar o Nível {{level}}',
      note: 'Cada nível acende um ponto de luz na sua moldura. Toque em um nível para ver o XP que ele pede.',
      goToTrail: 'Ir pra Trilha',
      levelA11y: 'Nível {{level}}',
    },
  },
} as const;
