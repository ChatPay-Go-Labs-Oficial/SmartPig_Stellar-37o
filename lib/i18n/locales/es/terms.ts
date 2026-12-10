import type { terms as pt } from '../pt-BR/terms';
import type { Translation } from '../../types';

/**
 * Termos do Lite e do Pro em espanhol. Mesmo vocabulário do resto do app em
 * espanhol: "billetera", "cerdito", "registro", "retirar".
 */
export const terms: Translation<typeof pt> = {
  // ── Carteira / conta ──────────────────────────────────────────────────
  'wallet.title': { lite: 'Tu cuenta', pro: 'Billetera Stellar' },
  'wallet.address.label': { lite: 'Código de tu cuenta', pro: 'Dirección Stellar' },
  'wallet.address.empty': { lite: 'Cuenta no creada', pro: 'Ninguna billetera' },
  'wallet.status.ok': { lite: 'Cuenta lista', pro: 'Cuenta activada' },
  'wallet.status.pending': { lite: 'Terminando tu cuenta', pro: 'Cuenta no activada' },
  'wallet.activate.cta': { lite: 'Terminar', pro: 'Activar ahora' },
  'wallet.activate.busy': { lite: 'Terminando...', pro: 'Activando cuenta Stellar...' },
  'wallet.activate.ok': {
    lite: '¡Listo! Tu cuenta está preparada.',
    pro: '¡Cuenta activada con éxito!',
  },
  'wallet.activate.fail': {
    lite: 'No fue posible terminar ahora: ',
    pro: 'No fue posible activar: ',
  },

  // ── Ativo / moeda ─────────────────────────────────────────────────────
  'asset.name': { lite: 'dólar', pro: 'USDC' },
  'asset.symbol': { lite: 'USD', pro: 'USDC' },

  // ── Rede ──────────────────────────────────────────────────────────────
  'network.confirming': { lite: 'Confirmando...', pro: 'Confirmando en Stellar...' },
  'network.processing': { lite: 'Procesando...', pro: 'Procesando en Stellar...' },
  'network.badge': { lite: 'Cerdito en dólares', pro: 'Stellar · USDC' },

  // ── Transferência entre contas ────────────────────────────────────────
  'transfer.title': { lite: 'Enviar dinero', pro: 'Transferir USDC' },
  'transfer.cta': { lite: 'Enviar a otra cuenta', pro: 'Transferir USDC' },
  'transfer.dest.label': { lite: '¿Para quién?', pro: 'Dirección de destino' },
  'transfer.dest.placeholder': {
    lite: 'Código de la cuenta de destino',
    pro: 'G... (dirección Stellar)',
  },
  'transfer.memo.label': { lite: 'Mensaje', pro: 'Memo' },
  'transfer.memo.placeholder': {
    lite: 'Ej.: almuerzo, alquiler...',
    pro: 'Ej.: pago, referencia...',
  },
  'transfer.memo.empty': { lite: 'Sin mensaje', pro: 'Sin memo' },
  'transfer.warning': {
    lite: 'Revisa el código de destino. Los envíos no se pueden deshacer.',
    pro: 'Envía solo a direcciones Stellar con trustline USDC. Las transferencias son irreversibles.',
  },
  'transfer.success.title': { lite: '¡Dinero enviado!', pro: '¡Transferencia enviada!' },

  // ── Transação ─────────────────────────────────────────────────────────
  'tx.hash.label': { lite: 'Comprobante', pro: 'Tx' },

  // ── Carteira (V2) ─────────────────────────────────────────────────────
  'carteira.balance.label': { lite: 'Saldo en la billetera', pro: 'Total estimado' },
  'carteira.assets.title': { lite: 'Tus monedas', pro: 'Activos' },
  'carteira.segment.coins': { lite: 'Monedas', pro: 'Activos' },
  'carteira.segment.piggies': { lite: 'Cerditos', pro: 'Vaults' },
  'carteira.piggies.note': {
    lite: 'El dinero de los cerditos queda separado del saldo de la billetera.',
    pro: 'Las posiciones en vaults quedan fuera del total de la billetera.',
  },
  'carteira.action.swap': { lite: 'Cambiar', pro: 'Swap' },
  'carteira.action.send': { lite: 'Enviar', pro: 'Transferir' },
  'carteira.swap.title': { lite: 'Cambiar monedas', pro: 'Swap' },
  'carteira.swap.soon': {
    lite: 'Pronto vas a poder convertir dólares a euros y a otras monedas, directo desde tu billetera.',
    pro: 'Próximamente: swap entre los activos de la billetera (USDC, EURC y XLM) por las rutas de la red Stellar.',
  },
  'carteira.asset.USDC.name': { lite: 'Dólar', pro: 'USDC' },
  'carteira.asset.USDC.caption': { lite: 'Listo para guardar', pro: 'Dólar digital' },
  'carteira.asset.EURC.name': { lite: 'Euro', pro: 'EURC' },
  'carteira.asset.EURC.caption': { lite: 'Euro digital', pro: 'Euro digital' },
  'carteira.asset.XLM.name': { lite: 'Criptomoneda', pro: 'XLM' },
  'carteira.asset.XLM.caption': { lite: 'Moneda de la red', pro: 'Stellar' },

  // ── Histórico ─────────────────────────────────────────────────────────
  'history.deposit': { lite: 'Guardado en el cerdito', pro: 'Depósito en el vault' },
  'history.withdrawal': { lite: 'Sacado del cerdito', pro: 'Retiro del vault' },
  'history.sent': { lite: 'Dinero enviado', pro: 'USDC enviado' },
  'history.received': { lite: 'Dinero recibido', pro: 'USDC recibido' },
  'history.gift.sent': { lite: 'Regalo enviado', pro: 'Regalo enviado' },
  'history.gift.received': { lite: 'Regalo recibido', pro: 'Regalo recibido' },
  'history.filter.vaults': { lite: 'Cerditos', pro: 'Vaults' },

  // ── Home ──────────────────────────────────────────────────────────────
  'home.total.label': { lite: 'Guardado en los cerditos', pro: 'Total en los vaults' },
  'home.wallet.label': { lite: 'Saldo en la billetera', pro: 'Saldo en la billetera' },
  'home.wallet.go': { lite: 'Ir a la billetera', pro: 'Ir a la billetera' },
  'home.piggies.title': { lite: 'Mis cerditos', pro: 'Mis vaults' },
  'home.piggies.seeAll': { lite: 'Ver todos', pro: 'Ver todos' },
  'home.piggy.empty': { lite: 'Empieza y míralo crecer', pro: 'Sin depósito' },

  // ── Guardar (aba dos porquinhos) ──────────────────────────────────────
  'guardar.piggy.USDC.name': { lite: 'Cerdito Ahorrador', pro: 'Cerdito Ahorrador' },
  'guardar.piggy.EURC.name': { lite: 'Cerdito Viajero', pro: 'Cerdito Viajero' },
  'guardar.piggy.XLM.name': { lite: 'Cerdito Aventurero', pro: 'Cerdito Aventurero' },
  'guardar.pill.USDC.caption': { lite: '', pro: 'Dólar digital' },
  'guardar.pill.EURC.caption': { lite: '', pro: 'Euro digital' },
  'guardar.pill.XLM.caption': { lite: 'sube y baja más', pro: 'Stellar' },
  'guardar.title': { lite: 'Tus cerditos', pro: 'Tus vaults' },
  'guardar.total.label': { lite: 'Total guardado', pro: 'Total en los vaults' },
  'guardar.total.estimated': { lite: 'Total estimado', pro: 'Total estimado' },
  'guardar.total.byPiggy': { lite: 'Ver por cerdito', pro: 'Ver por activo' },
  'guardar.total.partial': {
    lite: 'No fue posible leer todos los cerditos ahora.',
    pro: 'Falla al leer uno o más vaults.',
  },
  'guardar.error': {
    lite: 'No fue posible cargar los cerditos.',
    pro: 'No fue posible cargar los vaults.',
  },
  'guardar.state.paused': { lite: 'Guardar en pausa', pro: 'Depósitos en pausa' },
  'guardar.state.risks': { lite: 'Falta leer los riesgos', pro: 'Aceptación de riesgos pendiente' },
  'guardar.notice.paused': {
    lite: 'Guardar más en este cerdito está en pausa por ahora. Sacar sigue disponible.',
    pro: 'Los nuevos depósitos en este vault están en pausa.',
  },
  'guardar.notice.risks': {
    lite: 'Antes de guardar por primera vez, lee los riesgos de este cerdito.',
    pro: 'Antes del primer depósito, lee y acepta los riesgos de este vault.',
  },
  'guardar.notice.risks.cta': { lite: 'Leer los riesgos', pro: 'Leer los riesgos' },
  'guardar.state.lessons': { lite: 'Pasos pendientes', pro: 'Requisitos pendientes' },
  'guardar.notice.lessons': {
    lite: 'Para guardar de nuevo en este cerdito, completa los pasos de abajo. Sacar sigue disponible.',
    pro: 'Para depositar de nuevo en este vault, completa los requisitos de abajo. El retiro sigue disponible.',
  },
  'guardar.lock.one': { lite: 'Falta 1 lección', pro: 'Falta 1 lección' },
  'guardar.unlock.title': { lite: 'Para desbloquear', pro: 'Para desbloquear' },
  'guardar.unlock.cta': { lite: 'Ir a la Ruta', pro: 'Ir a la Ruta' },
  'guardar.unlocked.seal': { lite: 'Nuevo cerdito', pro: 'Nuevo cerdito' },
  'guardar.unlocked.title': { lite: '¡Desbloqueado!', pro: '¡Desbloqueado!' },
  'guardar.unlocked.later': { lite: 'Ahora no', pro: 'Ahora no' },
  'guardar.unlocked.continue': { lite: 'Continuar', pro: 'Continuar' },
  'guardar.how.title': { lite: 'Cómo funciona', pro: 'Cómo funciona' },
  'guardar.how.rate.caption': {
    lite: 'Tasa variable, actualizada todos los días',
    pro: 'Variable, actualizado todos los días',
  },
  'guardar.how.withdraw.title': { lite: 'Sacar del cerdito', pro: 'Retiro del vault' },
  'guardar.how.withdraw.caption': {
    lite: 'El monto vuelve a tu billetera',
    pro: 'El monto vuelve a tu billetera Stellar',
  },
  'guardar.how.USDC.title': { lite: 'Guardado en dólares', pro: 'Guardado en USDC' },
  'guardar.how.USDC.caption': { lite: 'Cerdito en dólares del PigFi', pro: 'Vault USDC PigFi' },
  'guardar.how.EURC.title': { lite: 'Guardado en euros', pro: 'Guardado en EURC' },
  'guardar.how.EURC.caption': { lite: 'Cerdito en euros del PigFi', pro: 'Vault EURC PigFi' },
  'guardar.how.XLM.title': { lite: 'Guardado en criptomoneda', pro: 'Guardado en XLM' },
  'guardar.how.XLM.caption': {
    lite: 'Cerdito en criptomoneda del PigFi',
    pro: 'Vault XLM PigFi',
  },
  'guardar.quoteOf.EURC': { lite: 'del euro', pro: 'del EURC' },
  'guardar.quoteOf.XLM': { lite: 'de la criptomoneda', pro: 'del XLM' },
  'guardar.totalSheet.subtitle': {
    lite: 'Equivalente en dólares, por cerdito',
    pro: 'Equivalente en USD, por vault',
  },
  'guardar.totalSheet.totalCaption': {
    lite: 'Suma en dólares de los activos de arriba',
    pro: 'Suma en USD de las posiciones de arriba',
  },
  'guardar.totalSheet.empty': { lite: 'Sin saldo', pro: 'Sin saldo' },
  'guardar.details.title': { lite: 'Detalles del cerdito', pro: 'Detalles del vault' },
  'guardar.details.link': { lite: 'Ver detalles del cerdito', pro: 'Ver detalles del vault' },
  'guardar.details.empty': { lite: 'Aún no guardaste aquí', pro: 'Sin saldo en el vault' },
  'guardar.details.lowRate': { lite: 'Tasa muy baja hoy', pro: 'APY muy bajo' },
  'guardar.details.error': {
    lite: 'No fue posible cargar este cerdito.',
    pro: 'No fue posible cargar este vault.',
  },

  // ── Cofrinho / vault ──────────────────────────────────────────────────
  'vault.apy.label': { lite: 'Cuánto rinde por año', pro: 'APY (anualizado)' },
  'vault.apy.short': { lite: 'AL AÑO', pro: 'APY' },
  'vault.tvl.label': { lite: 'Total de todos los inversionistas', pro: 'TVL' },
  'vault.tvl.note': {
    lite: 'Es el total guardado por todos en este cerdito, no solo por ti.',
    pro: 'El TVL es el total depositado en el vault por todos los participantes.',
  },
  'vault.shares.suffix': { lite: 'en el cerdito', pro: 'dfTokens (cuotas)' },
  'vault.balance.label': { lite: 'Tienes guardado aquí', pro: 'Tu saldo en el vault' },

  // ── Ramp ──────────────────────────────────────────────────────────────
  'ramp.deposit.fromWallet': {
    lite: 'Guarda el dinero disponible en tu cerdito',
    pro: 'Deposita USDC de la billetera directo en el vault',
  },
  'ramp.withdraw.toWallet': {
    lite: 'Saca del cerdito y déjalo disponible en tu cuenta',
    pro: 'Retira del vault a tu billetera Stellar',
  },

  // ── Presente ──────────────────────────────────────────────────────────
  'gift.claim.confirming': {
    lite: 'Confirmando tu regalo...',
    pro: 'Confirmando en la red Stellar...',
  },

  // ── Exclusão de conta · títulos dos bloqueios ─────────────────────────
  'deletion.blocker.vaultBalance.title': {
    lite: 'Aún tienes dinero guardado',
    pro: 'Aún tienes saldo en un vault',
  },
  'deletion.blocker.vaultUnknown.title': {
    lite: 'No pudimos verificar un cerdito',
    pro: 'No pudimos leer el saldo de un vault',
  },
  'deletion.blocker.walletUsdc.title': {
    lite: 'Aún tienes dinero en la cuenta',
    pro: 'Aún tienes USDC en la billetera',
  },
  'deletion.blocker.walletAsset.title': {
    lite: 'Aún tienes dinero en la cuenta',
    pro: 'Tienes saldo de otro activo en la billetera',
  },
  'deletion.blocker.giftLocked.title': {
    lite: 'Tienes un regalo esperando que lo reclamen',
    pro: 'Tienes un regalo esperando que lo reclamen',
  },
  'deletion.blocker.giftRefundable.title': {
    lite: 'Tienes un regalo para recuperar',
    pro: 'Tienes un regalo para recuperar',
  },
  'deletion.blocker.deposit.title': {
    lite: 'Tienes un depósito en curso',
    pro: 'Depósito en vault en curso',
  },
  'deletion.blocker.withdrawal.title': {
    lite: 'Tienes un retiro en curso',
    pro: 'Retiro de vault en curso',
  },
  'deletion.blocker.tx.title': {
    lite: 'Un movimiento se está confirmando',
    pro: 'Transacción on-chain aún no conciliada',
  },
  'deletion.blocker.onramp.title': {
    lite: 'Tienes un Pix de entrada abierto',
    pro: 'Payin Pix abierto',
  },
  'deletion.blocker.offramp.title': {
    lite: 'Tienes un retiro por Pix en curso',
    pro: 'Payout Pix en curso',
  },
  'deletion.blocker.etherfuse.title': {
    lite: 'Tienes una orden en curso',
    pro: 'Orden en curso',
  },

  // ── Exclusão de conta · detalhes sem valor ────────────────────────────
  'deletion.blocker.deposit.detail': {
    lite: 'Espera a que termine el depósito para poder eliminar la cuenta.',
    pro: 'Espera la confirmación del depósito para eliminar la cuenta.',
  },
  'deletion.blocker.withdrawal.detail': {
    lite: 'Espera a que termine el retiro para poder eliminar la cuenta.',
    pro: 'Espera la confirmación del retiro para eliminar la cuenta.',
  },
  'deletion.blocker.tx.detail': {
    lite: 'Espera la confirmación para poder eliminar la cuenta.',
    pro: 'Espera la conciliación de la transacción en la red.',
  },
  'deletion.blocker.onramp.detail': {
    lite: 'Completa el pago o espera a que el cobro venza. Si pagas después de eliminar la cuenta, el dinero se pierde.',
    pro: 'Completa o deja vencer el payin. Un Pix pagado después de la eliminación llega a una billetera sin dueño.',
  },
  'deletion.blocker.offramp.detail': {
    lite: 'Espera a que el dinero llegue a tu cuenta bancaria.',
    pro: 'Espera la liquidación del payout.',
  },
  'deletion.blocker.etherfuse.detail': {
    lite: 'Espera a que termine la orden para poder eliminar la cuenta.',
    pro: 'Espera la conclusión de la orden.',
  },

  // ── Frases com variável ───────────────────────────────────────────────
  'tx.hash.short': { lite: 'Comprobante {{hash}}', pro: 'Tx: {{hash}}' },
  'balance.pill': { lite: '${{amount}}', pro: '${{amount}} USDC' },
  'gift.reserving': {
    lite: 'Guardando ${{amount}} en tu cerdito...',
    pro: 'Reservando {{amount}} USDC en la red Stellar',
  },
  'deletion.blocker.vaultBalance.detail': {
    lite: '${{amount}} guardados en {{vaultName}}',
    pro: '{{amount}} USDC en el vault {{vaultName}}',
  },
  'deletion.blocker.vaultUnknown.detail': {
    lite: 'No fue posible consultar {{vaultName}} ahora. Intenta de nuevo en unos minutos.',
    pro: 'La consulta de saldo del vault {{vaultName}} falló. Intenta de nuevo en unos minutos.',
  },
  'deletion.blocker.walletUsdc.detail': {
    lite: '${{amount}} en tu cuenta',
    pro: '{{amount}} USDC en la billetera',
  },
  'deletion.blocker.walletAsset.detail': {
    lite: '{{amount}} de {{assetCode}} en tu cuenta',
    pro: '{{amount}} {{assetCode}} en la billetera',
  },
  'deletion.blocker.walletAsset.detailEuro': {
    lite: '€{{amount}} en tu cuenta',
    pro: '{{amount}} {{assetCode}} en la billetera',
  },
  'deletion.blocker.giftLocked.detail': {
    lite: '${{amount}} bloqueados hasta el {{date}}. Pide a quien lo recibió que lo reclame, o espera esa fecha para recuperarlo.',
    pro: '{{amount}} USDC en claimable balance hasta el {{date}}. Solo se puede recuperar después de esa fecha.',
  },
  'deletion.blocker.giftRefundable.detail': {
    lite: '${{amount}} esperando que los recuperes.',
    pro: '{{amount}} USDC en claimable balance vencido, listos para recuperar.',
  },
  'guardar.rate': { lite: '{{apy}} al año', pro: 'APY {{apy}}' },
  'guardar.lock.until': {
    lite: 'Se desbloquea al completar la lección {{lesson}}',
    pro: 'Se desbloquea al completar la lección {{lesson}}',
  },
  'guardar.lock.level': {
    lite: 'Se desbloquea en el Nivel {{level}}',
    pro: 'Se desbloquea en el Nivel {{level}}',
  },
  'guardar.lock.pill': { lite: 'Lección {{lesson}}', pro: 'Lección {{lesson}}' },
  'guardar.lock.levelPill': { lite: 'Nivel {{level}}', pro: 'Nivel {{level}}' },
  'guardar.unlock.lesson': { lite: 'Lección “{{title}}”', pro: 'Lección “{{title}}”' },
  'guardar.unlock.level': { lite: 'Llegar al Nivel {{level}}', pro: 'Llegar al Nivel {{level}}' },
  'guardar.unlocked.message': {
    lite: 'Cumpliste todos los pasos para desbloquear el {{name}}. Antes de guardar por primera vez, lee los riesgos.',
    pro: 'Cumpliste todos los requisitos para desbloquear el {{name}}. Antes del primer depósito, lee los riesgos.',
  },
  'guardar.unlocked.messageNoRisks': {
    lite: 'Cumpliste todos los pasos para desbloquear el {{name}}.',
    pro: 'Cumpliste todos los requisitos para desbloquear el {{name}}.',
  },
  'guardar.total.quote': {
    lite: '{{assets}} · cotización de las {{time}}',
    pro: '{{assets}} · cotización a las {{time}}',
  },
  'guardar.total.quoteReference': {
    lite: '{{assets}} · cotización de referencia',
    pro: '{{assets}} · precio de referencia',
  },
  'guardar.totalSheet.noteReference': {
    lite: 'Los valores en dólares son estimaciones, con una cotización de referencia {{quoteOf}}.',
    pro: 'Los valores en USD son estimaciones, con precio de referencia {{quoteOf}}.',
  },
  'guardar.totalSheet.note': {
    lite: 'Los valores en dólares son estimaciones, con la cotización {{quoteOf}} de las {{time}}.',
    pro: 'Los valores en USD son estimaciones, con la cotización {{quoteOf}} a las {{time}}.',
  },
};
