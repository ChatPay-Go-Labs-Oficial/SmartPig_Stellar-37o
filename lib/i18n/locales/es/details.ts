import type { details as pt } from '../pt-BR/details';
import type { Translation } from '../../types';

/** Detalles del cerdito: Lite en lenguaje simple, Pro en términos técnicos. */
export const details: Translation<typeof pt> = {
  sharedPool: {
    lite: 'Dólar, euro y criptomoneda usan el mismo servicio de préstamos. Tener cerditos distintos no reparte ese riesgo.',
    pro: 'Las estrategias de USDC, EURC y XLM comparten el pool Blend: diversificar moneda no diversifica protocolo.',
  },
  lite: {
    titles: {
      stored: 'En qué queda guardado',
      rate: 'De dónde sale la tasa',
      withdraw: 'Cómo sacar el dinero',
      fees: 'Comisiones',
      depends: 'De qué depende este cerdito',
    },
    rate: 'El dinero guardado se presta, por medio de un servicio de préstamos, a quien lo necesita. Los intereses pagados y algunos premios del servicio vuelven a tu cerdito y se guardan de nuevo solos.',
    rateTail: 'La tasa cambia de un día a otro y no está garantizada.',
    rateTailLow: 'La tasa cambia de un día a otro, no está garantizada y hoy es muy baja.',
    withdraw:
      'Puedes pedir sacar en cualquier momento, y el dinero vuelve a tu billetera. En algunos momentos puede tardar más, porque depende de que haya dinero libre en el cerdito. No hay un plazo fijo garantizado.',
    fees: 'Una parte de la ganancia ({{fee}}) paga la gestión del cerdito.',
    feesNoFee: 'Una parte de la ganancia paga la gestión del cerdito.',
    risksTitle: 'Principales riesgos',
    riskLending: 'El servicio de préstamos puede tener fallas o pérdidas.',
    riskWithdraw: 'Sacar puede tardar cuando falta dinero libre.',
    riskRate: 'La tasa cambia y no está garantizada.',
    riskRateLow: 'La tasa cambia, es muy baja hoy y no está garantizada.',
    USDC: {
      stored:
        'Tu dinero queda en dólares, la moneda de Estados Unidos. Es un dólar digital, emitido por una empresa y hecho para valer 1 dólar. Ese valor no está garantizado como el de una cuenta en el banco.',
      depends:
        'De la empresa que emite el dólar que se usa aquí, del servicio de préstamos y de los precios usados en los cálculos. Si alguno de ellos falla, tu cerdito puede verse afectado.',
      riskCoin: 'El dólar que se usa aquí puede, en momentos excepcionales, valer menos de 1 dólar.',
    },
    EURC: {
      stored:
        'Tu dinero queda en euros, la moneda de países de Europa. Es un euro digital, emitido por una empresa y hecho para valer 1 euro. Ese valor no está garantizado como el de una cuenta en el banco.',
      depends:
        'De la empresa que emite el euro que se usa aquí, del servicio de préstamos y de los precios usados en los cálculos. Si alguno de ellos falla, tu cerdito puede verse afectado.',
      riskCoin: 'El euro que se usa aquí puede, en momentos excepcionales, valer menos de 1 euro.',
    },
    XLM: {
      stored:
        'Tu dinero queda en una criptomoneda. A diferencia del dólar y del euro, su precio sube y baja bastante. Puedes terminar con menos de lo que guardaste, incluso sumando la ganancia.',
      depends:
        'Del servicio de préstamos y de los precios usados en los cálculos. Si alguno de ellos falla, tu cerdito puede verse afectado.',
      riskCoin: 'El precio de la criptomoneda sube y baja bastante.',
    },
  },
  pro: {
    titles: {
      stored: 'Activo y estrategia',
      rate: 'Origen del APY',
      withdraw: 'Retiro y liquidez',
      fees: 'Fees',
      depends: 'Dependencias',
    },
    apy: 'Intereses del mercado de préstamos de Blend y recompensas BLND, convertidas y reinvertidas por la estrategia. El APY varía, no está garantizado y depende de la cosecha y de la reinversión de la estrategia.',
    withdraw:
      'El retiro depende de la liquidez no prestada del pool Blend, de la posición y de las condiciones del vault. Sin período de espera fijo y sin garantía de retiro instantáneo.',
    fees: 'Performance fee de {{fee}} sobre el yield (vaultFeeBps). No es una tasa anual sobre el TVL.',
    feesNoFee: 'Performance fee sobre el yield (vaultFeeBps). No es una tasa anual sobre el TVL.',
    risksTitle: 'Riesgos',
    riskProtocol: 'Falla de contrato o del protocolo, oráculos y deuda incobrable en el pool.',
    riskLiquidity: 'Liquidez insuficiente para el retiro.',
    riskRoles: 'Poderes del manager y del emergency manager (upgrades y pausa de estrategia).',
    USDC: {
      stored:
        'USDC (emisor: Circle) en la red Stellar. Estrategia DeFindex Blend Autocompound USDC, sobre el pool Blend.',
      depends:
        'Emisor (Circle), protocolo Blend, oráculos de precios, contratos de DeFindex (vault y estrategia) y claves de administración del vault.',
      riskCoin: 'Depeg o restricción del USDC por el emisor; sin equivalencia garantizada con un depósito bancario.',
    },
    EURC: {
      stored:
        'EURC (emisor: Circle) en la red Stellar. Estrategia DeFindex Blend Autocompound EURC, sobre el pool Blend.',
      depends:
        'Emisor (Circle), protocolo Blend, oráculos de precios, contratos de DeFindex (vault y estrategia) y claves de administración del vault.',
      riskCoin: 'Depeg o restricción del EURC por el emisor; sin equivalencia garantizada con un depósito bancario.',
    },
    XLM: {
      stored:
        'XLM, activo nativo de la red Stellar, sin emisor ni trustline. Estrategia DeFindex Blend Autocompound XLM, sobre el pool Blend.',
      depends:
        'Protocolo Blend, oráculos de precios, contratos de DeFindex (vault y estrategia) y claves de administración del vault.',
      riskCoin:
        'Volatilidad: el precio del XLM sube y baja bastante y el valor en dólares puede caer incluso con yield.',
      riskApy: 'El APY observado del XLM es muy bajo.',
    },
  },
};
