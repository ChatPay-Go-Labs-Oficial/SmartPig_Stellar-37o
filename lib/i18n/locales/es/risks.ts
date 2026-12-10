import type { risks as pt } from '../pt-BR/risks';
import type { Translation } from '../../types';

/**
 * Aceptación de riesgos. Traducción nuestra del texto de la CPO; el cambio de
 * divisas y la garantía hablan de la moneda del país elegido.
 */
export const risks: Translation<typeof pt> = {
  otherRisk: 'Otro riesgo',
  coin: {
    USDC: 'dólar',
    EURC: 'euro',
    XLM: 'criptomoneda',
  },
  coinIn: {
    USDC: 'dólares',
    EURC: 'euros',
    XLM: 'criptomonedas',
  },
  local: {
    BR: { one: 'real', many: 'reales' },
    MX: { one: 'peso', many: 'pesos' },
    AR: { one: 'peso', many: 'pesos' },
    CO: { one: 'peso', many: 'pesos' },
  },
  issuer: {
    proTitle: 'Activo y emisor',
    proBody:
      '{{symbol}} es emitido por {{issuer}}. Un depeg o una restricción del emisor pueden reducir su valor; no hay equivalencia garantizada con un depósito bancario.',
    proBodyNoIssuer:
      '{{symbol}} es emitido por una empresa. Un depeg o una restricción del emisor pueden reducir su valor; no hay equivalencia garantizada con un depósito bancario.',
    coinTitle: 'El {{coin}} que se usa aquí',
    coinBody:
      'Es un {{coin}} digital, emitido por una empresa. Está hecho para valer 1 {{coin}}, pero puede, en momentos excepcionales, valer menos. No es igual al dinero en el banco.',
    liteTitle: 'Quién emite la moneda',
    liteBody:
      'La moneda depende de la empresa que la emite. Si esa empresa tiene problemas o bloquea la moneda, el valor puede caer. No es igual al dinero en el banco.',
  },
  volatility: {
    proTitle: 'Volatilidad',
    proBody: 'El precio del {{symbol}} sube y baja bastante, y el valor en dólares puede caer incluso con yield.',
    cryptoTitle: 'El precio de la criptomoneda',
    cryptoBody:
      'El precio de la criptomoneda sube y baja bastante. Lo que guardaste puede valer menos, incluso con la ganancia del cerdito.',
    coinTitle: 'El precio de la moneda',
    coinBody:
      'El precio de esta moneda sube y baja. Lo que guardaste puede valer menos, incluso con la ganancia del cerdito.',
  },
  fx: {
    proTitle: 'Riesgo cambiario',
    proEurc:
      'Exposición a EUR/{{pair}} y EUR/USD. La variación cambiaria modifica el valor de la posición en {{many}} y en dólares, independientemente del APY.',
    proUsdc:
      'Exposición a USD/{{pair}}: la variación del dólar modifica el valor de la posición en {{many}}, independientemente del APY.',
    proOther:
      'Exposición a USD/{{pair}}: el {{symbol}} cotiza en dólares, y la variación cambiaria modifica el valor de la posición en {{many}}.',
    coinTitle: 'El valor del {{coin}} en {{many}}',
    coinBody:
      'Tu dinero queda en {{coinIn}}. Si el {{coin}} cae frente al {{one}}, lo que guardaste vale menos en {{many}}, aunque el valor en {{coinIn}} no cambie.',
    eurcTail: 'El euro y el dólar también varían entre sí.',
    cryptoTitle: 'El valor en {{many}}',
    cryptoBody:
      'El precio de la criptomoneda está dado en dólares. Si el dólar cae frente al {{one}}, lo que guardaste vale menos en {{many}}.',
  },
  liquidity: {
    proTitle: 'Liquidez y retiro',
    proBody:
      'El retiro depende de la liquidez no prestada del pool {{protocol}}, de la posición y de las condiciones del vault.',
    proLockup: 'Período de espera de {{hours}} h después del depósito, y sin retiro instantáneo garantizado.',
    proNoLockup: 'Sin período de espera fijo y sin retiro instantáneo garantizado.',
    liteTitle: 'Sacar el dinero',
    liteBody:
      'Sacar no siempre es inmediato. Depende de que haya dinero libre en el cerdito, y no prometemos un plazo.',
    liteLockupOne: 'Después de guardar, hay que esperar {{hours}} hora para poder sacar.',
    liteLockupMany: 'Después de guardar, hay que esperar {{hours}} horas para poder sacar.',
  },
  yield: {
    proTitle: 'APY variable',
    proLow: 'El APY observado es muy bajo hoy, varía y no está garantizado.',
    proApy: 'El APY ({{apy}} hoy) varía y no está garantizado.',
    proPlain: 'El APY varía y no está garantizado.',
    proTail: 'Depende de los intereses del pool, de las recompensas BLND y de la reinversión de la estrategia.',
    liteTitle: 'La tasa cambia',
    liteLow: 'La tasa cambia, es muy baja hoy y no está garantizada.',
    liteApy: 'La tasa de {{apy}} al año es la de hoy y puede cambiar en cualquier momento. No está garantizada.',
    litePlain: 'La tasa cambia en cualquier momento y no está garantizada.',
  },
  contracts: {
    proTitle: 'Contratos',
    proBody:
      'El vault y la estrategia son contratos de DeFindex. Bugs, exploits o fallas de implementación pueden causar pérdida de fondos.',
    liteTitle: 'Fallas en el sistema',
    liteBody:
      'El cerdito funciona por medio de programas en internet. Aunque se revisaron, pueden tener errores que causen pérdidas.',
  },
  oracle: {
    proTitle: 'Oráculos y precios',
    proBody:
      'Los precios de oráculos ({{oracle}}) alimentan el pool {{protocol}}. Datos erróneos o atrasados pueden causar liquidaciones indebidas y deuda incobrable.',
    proBodyNoName:
      'Los precios de oráculos alimentan el pool {{protocol}}. Datos erróneos o atrasados pueden causar liquidaciones indebidas y deuda incobrable.',
    liteTitle: 'Precios usados en los cálculos',
    liteBody:
      'Algunos cálculos dependen de precios de fuentes externas. Si una fuente se equivoca o falla, el cerdito puede verse afectado.',
  },
  lending: {
    proTitle: 'Pool {{protocol}}',
    proTitleBackstop: 'Pool {{protocol}} y backstop',
    proBody:
      'Las estrategias de USDC, EURC y XLM comparten el pool {{protocol}}: diversificar moneda no diversifica protocolo.',
    proBackstop: 'El backstop puede activarse para cubrir deuda incobrable, lo que puede afectar la posición.',
    liteTitle: 'Servicio de préstamos',
    liteBody:
      'El dinero se presta por medio de un servicio de préstamos. Si hay impagos o fallas en él, el cerdito puede perder valor. Dólar, euro y criptomoneda usan el mismo servicio, así que tener varios cerditos no reparte ese riesgo.',
  },
  roles: {
    proTitle: 'Roles administrativos',
    proBody:
      'El manager del vault puede actualizar parámetros; el emergency manager puede pausar y rescatar estrategias a idle. Esos poderes pueden cambiar el comportamiento del vault.',
    proUpgrade: 'Los contratos también pueden recibir upgrades.',
    liteTitle: 'Quién administra',
    liteBody:
      'Algunas personas y sistemas pueden pausar o actualizar partes del cerdito. Eso puede cambiar cómo funciona.',
  },
  fees: {
    proTitle: 'Fees',
    proBody: 'Performance fee de {{fee}} sobre el yield (vaultFeeBps). No es una tasa anual sobre el TVL.',
    proBodyNoFee: 'Performance fee sobre el yield (vaultFeeBps). No es una tasa anual sobre el TVL.',
    liteTitle: 'Comisiones',
    liteBody:
      'Una parte de la ganancia ({{fee}}) paga la gestión del cerdito. La tasa de rendimiento que ves ya la descuenta.',
    liteBodyNoFee:
      'Una parte de la ganancia paga la gestión del cerdito. La tasa de rendimiento que ves ya la descuenta.',
  },
  conversion: {
    proTitle: 'Slippage en la conversión',
    proBody: 'La conversión a {{symbol}} se ejecuta a precio de mercado y puede sufrir slippage de hasta {{slippage}}.',
    proBodyNoMax: 'La conversión a {{symbol}} se ejecuta a precio de mercado y puede sufrir slippage.',
    liteTitle: 'Cambio de monedas',
    liteBody:
      'Si hace falta cambiar de moneda para guardar, el cambio usa la cotización del momento y puede salir un poco peor que la mostrada.',
    liteMax: 'La diferencia puede llegar a {{slippage}}.',
  },
  insurance: {
    proTitle: 'Sin seguro de depósitos',
    proBody:
      'No hay cobertura del {{guarantor}}, seguro de depósitos ni fondo de garantía. En caso de pérdida, no hay recuperación.',
    liteTitle: 'Sin garantía de banco',
    liteBody:
      'El dinero guardado aquí no tiene la garantía del {{guarantor}}, como en un banco. Si hay una pérdida, no hay un fondo que la cubra.',
  },
  sections: {
    howItEarns: { lite: 'Cómo rinde', pro: 'Cómo rinde' },
    withdrawalConditions: { lite: 'Para sacar', pro: 'Condiciones de retiro' },
    additionalNotes: { lite: 'Otros puntos', pro: 'Notas adicionales' },
  },
  screen: {
    pro: {
      title: 'Riesgos del vault',
      intro: 'Principales riesgos del vault {{symbol}} ({{strategy}}). El PigFi no recomienda vaults: la elección es tuya.',
      checkbox: 'Leí y entendí los riesgos de este vault.',
      footnote: 'La aceptación vale solo para depósitos. El retiro nunca depende de ella.',
      updated: 'Los riesgos de este vault se actualizaron. Léelos de nuevo para seguir depositando.',
    },
    lite: {
      title: 'Antes de guardar',
      intro:
        'Lee con calma. Estos son los principales riesgos de guardar en el {{name}}. El PigFi no recomienda ningún cerdito: la elección es tuya.',
      checkbox: 'Leí y entendí los riesgos de este cerdito.',
      footnote: 'Aceptar vale solo para guardar. Sacar tu dinero nunca depende de eso.',
      updated: 'Los riesgos de este cerdito se actualizaron. Léelos de nuevo para seguir guardando.',
    },
    accept: 'Aceptar y continuar',
    stale: 'El texto de los riesgos cambió mientras leías. Lee la nueva versión para continuar.',
    readToEnd: 'Lee hasta el final de la lista para continuar.',
    unreadable:
      'Este texto tiene un punto que esta versión de la app no puede mostrar. Actualiza la app para leer y aceptar.',
    captionPro: 'v{{version}} · {{date}}',
    captionProNoDate: 'v{{version}}',
    captionLite: 'Texto del {{date}}',
    captionLiteNoDate: 'Versión {{version}}',
    changed: 'Cambió: {{list}}.',
    and: 'y',
  },
};
