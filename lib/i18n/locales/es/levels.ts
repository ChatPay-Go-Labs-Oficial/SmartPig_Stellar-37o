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
};
