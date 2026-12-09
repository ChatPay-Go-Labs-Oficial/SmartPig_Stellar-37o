import type { levels as pt } from '../pt-BR/levels';
import type { Translation } from '../../types';

/** Niveles del cerdito y etapas del recorrido del Nivel de Usuario. */
export const levels: Translation<typeof pt> = {
  pig: {
    bebe: 'Cerdito Bebé',
    esperto: 'Cerdito Astuto',
    forte: 'Cerdito Fuerte',
    rei: 'Cerdito Rey',
    'rei-dourado': 'Cerdito Rey Dorado',
  },
  tier: {
    BEGINNER: {
      label: 'Principiante',
      reward: 'El título Cerdito Principiante y un marco nuevo.',
      rewardPending: 'Al completar: el título Cerdito Principiante y un marco nuevo.',
      rewardDone: 'Ganaste el título Cerdito Principiante y el marco nuevo.',
    },
    CONSISTENT: {
      label: 'Constante',
      reward: 'Un emblema junto a tu nombre en todo el app.',
      rewardPending: 'Al completar: un emblema junto a tu nombre en todo el app.',
      rewardDone: 'Ganaste el emblema junto a tu nombre.',
    },
    DEDICATED: {
      label: 'Dedicado',
      reward: 'Nuevas poses y expresiones para tu cerdito.',
      rewardPending: 'Al completar: nuevas poses y expresiones para tu cerdito.',
      rewardDone: 'Ganaste nuevas poses y expresiones para tu cerdito.',
    },
    VETERAN: {
      label: 'Veterano',
      reward: 'Un look exclusivo para tu cerdito.',
      rewardPending: 'Al completar: un look exclusivo para tu cerdito.',
      rewardDone: 'Ganaste el look exclusivo de tu cerdito.',
    },
  },
  experience: {
    title: 'Tu nivel',
    loadError: 'No fue posible cargar tu nivel.',
    retry: 'Intentar de nuevo',
    hintDone: 'Completaste todas las etapas del recorrido.',
    hintStart: 'Completa lecciones de la Ruta para llegar al Nivel 1.',
    hintNext: 'En el Nivel {{level}}, tu marco gana un punto de luz más.',
    heroA11y: 'Nivel {{level}}, {{tier}}. {{xp}}',
    max: 'Nivel máximo alcanzado',
    xpOf: '{{current}} de {{span}} XP',
    xpShort: '{{current}} / {{span}} XP',
    level: 'Nivel {{level}}',
    titlePill: 'Título: {{title}}',
    remaining: '{{xp}} XP para el Nivel {{level}}',
    daily: {
      title: 'Recompensa del día',
      available: '+{{xp}} XP, una vez al día',
      taken: '+{{xp}} XP hoy. Vuelve mañana.',
      take: 'Recoger',
      takeHint: 'Ganas {{xp}} XP',
      received: 'Recibida',
    },
    ways: {
      title: 'Cómo ganar XP',
      daily: 'Recompensa del día',
      lesson: 'Lección completada',
      module: 'Módulo completado',
      note: 'Guardar, sacar, cambiar y enviar dinero no da XP. Tu nivel muestra lo que aprendiste; la evolución del cerdito muestra lo que guardaste.',
    },
    journey: {
      title: 'Tu recorrido',
      count: '4 etapas, 50 niveles',
      a11y: '{{tier}}, niveles {{first}} a {{last}}. {{status}}',
      done: 'Completada',
      current: 'Estás aquí',
      locked: 'Bloqueada',
      range: 'Niveles {{first}} a {{last}}',
    },
    tierSheet: {
      introCurrent: 'Estás en el Nivel {{level}} de {{last}} y tienes {{xp}} XP en total.',
      intro: 'Estás en el Nivel {{level}} y tienes {{xp}} XP en total.',
      title: 'Niveles de {{tier}}',
      rewardTitle: 'Al completar el Nivel {{level}}',
      note: 'Cada nivel enciende un punto de luz en tu marco. Toca un nivel para ver el XP que pide.',
      goToTrail: 'Ir a la Ruta',
      levelA11y: 'Nivel {{level}}',
    },
  },
};
