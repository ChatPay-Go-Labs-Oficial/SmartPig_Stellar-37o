import type { guardar as pt } from '../pt-BR/guardar';
import type { Translation } from '../../types';

/**
 * Guardar y Sacar. En el Lite, "guardar" y "sacar" del cerdito; en el Pro,
 * "depósito" y "retiro" del vault.
 */
export const guardar: Translation<typeof pt> = {
  retry: 'Intentar de nuevo',
  retryAgain: 'Intentar de nuevo',
  empty: 'No hay cerditos disponibles ahora.',
  estimate: 'estimación',
  and: 'y',
  carousel: {
    a11y: 'Cerditos',
    position: '{{index}} de {{total}}',
  },
  card: {
    save: 'Guardar',
    withdraw: 'Sacar',
    show: 'Mostrar este cerdito',
    saveHint: 'Guardar en el {{name}}',
    withdrawHint: 'Sacar del {{name}}',
  },
  steps: {
    count: '{{done}} de {{total}}',
    done: '{{label}}, hecho',
    missing: '{{label}}, pendiente',
  },
  totalSheet: {
    noValue: 'sin valor',
    close: 'Cerrar',
  },
  details: {
    title: 'Datos técnicos',
    network: 'Red',
    asset: 'Activo',
    strategy: 'Estrategia',
    strategyContract: 'Contrato de la estrategia',
    pool: 'Pool Blend',
    vaultContract: 'Contrato del vault',
    copied: 'Copiado',
    copyA11y: '{{label}}: copiar',
  },
  risksScreen: {
    loadError: 'No fue posible cargar los riesgos ahora.',
    missingPro:
      'Este vault aún no tiene la divulgación de riesgos publicada. Los depósitos no están disponibles hasta entonces.',
    missingLite: 'Los riesgos de este cerdito aún no se publicaron. Guardar no está disponible hasta entonces.',
    acceptedPro: 'Ya aceptaste estos riesgos.',
    acceptedLite: 'Ya aceptaste los riesgos de este cerdito.',
    continue: 'Continuar',
    checkHint: 'Marca la casilla para aceptar.',
    unavailablePro: 'La divulgación de riesgos de este vault no está disponible ahora. Intenta más tarde.',
    unavailableLite: 'Los riesgos de este cerdito no están disponibles ahora. Intenta más tarde.',
    ackFailed: 'No fue posible registrar la aceptación. Intenta de nuevo.',
    updated: 'Actualizado',
    updatedA11y: 'Actualizado. {{title}}. {{body}}',
    cardA11y: '{{title}}. {{body}}',
  },
  sheet: {
    all: 'Todo',
    available: 'Saldo disponible: {{amount}}',
    savedHere: 'Guardado en este cerdito: {{amount}}',
    vaultBalance: 'Saldo en el vault: {{amount}}',
    backToWallet: 'El monto vuelve a tu billetera.',
    lowApyPro: 'APY muy bajo hoy.',
    lowApyLite: 'La tasa es muy baja hoy.',
    pillLowPro: 'APY muy bajo',
    pillLowLite: 'tasa muy baja hoy',
    saveTitlePro: 'Depósito en el vault {{symbol}}',
    saveTitleLite: 'Guardar en el cerdito',
    withdrawTitlePro: 'Retiro del vault {{symbol}}',
    withdrawTitleLite: 'Sacar del cerdito',
    withdrawing: 'Sacando...',
    ok: 'Entendido',
    continue: 'Continuar',
    back: 'Volver',
    swap: 'Hacer swap',
    confirm: 'Confirmar',
    confirmSavePro: 'Confirmar depósito',
    confirmWithdrawPro: 'Confirmar retiro',
    reservePro: 'Reserva mínima de la cuenta ({{reserve}}) descontada del máximo.',
    reserveLite:
      'Dejamos {{reserve}} en la billetera: es el mínimo que la red exige para mantener tu cuenta. Puedes guardar hasta {{spendable}} de {{balance}}.',
    receivePro: 'Recibes (estimado)',
    receiveLite: 'Recibes cerca de',
    approvePro: 'Aprobar retiro',
    approveLite: 'Aprobar y sacar',
    stepAmount: 'Monto',
    stepReview: 'Revisar y aprobar',
    step: 'Paso {{step}} de {{total}} · {{label}}',
    yieldStart: 'Cerca de',
    yieldEnd: 'al año',
  },
  op: {
    amountIn: 'Monto en {{symbol}}',
    amountCoin: {
      USDC: 'Monto en dólares',
      EURC: 'Monto en euros',
      XLM: 'Monto en criptomoneda',
    },
    lockIos: 'el código',
    lockAndroid: 'el PIN',
    auth: {
      proSaveTitle: 'Confirma el depósito...',
      proSaveCaption: 'Biometría o bloqueo de pantalla para depositar {{amount}}',
      proWithdrawTitle: 'Confirma el retiro...',
      proWithdrawCaption: 'Biometría o bloqueo de pantalla para retirar {{amount}}',
      liteTitle: 'Confirma que eres tú...',
      liteSaveCaption: 'Usa la biometría o {{lock}} del dispositivo para guardar {{amount}}',
      liteWithdrawCaption: 'Usa la biometría o {{lock}} del dispositivo para sacar {{amount}}',
    },
    prompt: {
      proSave: {
        message: 'Confirma el depósito de {{amount}}',
        subtitle: 'Depósito en el vault {{symbol}}',
        description: 'El monto sale de tu billetera hacia el vault.',
      },
      proWithdraw: {
        message: 'Confirma el retiro de {{amount}}',
        subtitle: 'Retiro del vault {{symbol}}',
        description: 'El monto vuelve a tu billetera.',
      },
      liteSave: {
        message: 'Confirma para guardar {{amount}}',
        subtitle: 'Guardar en el cerdito',
        description: 'El monto sale de tu billetera hacia el cerdito.',
      },
      liteWithdraw: {
        message: 'Confirma para sacar {{amount}}',
        subtitle: 'Sacar del cerdito',
        description: 'El monto vuelve a tu billetera.',
      },
    },
    deviceLock: {
      iosPro: 'Activa el código del iPhone en Ajustes para autorizar la operación.',
      iosLite: 'Para continuar, activa el código del iPhone en Ajustes.',
      androidPro:
        'Activa un bloqueo de pantalla en el dispositivo (PIN, patrón o contraseña) para autorizar la operación.',
      androidLite: 'Para continuar, activa un bloqueo de pantalla en el celular (PIN, patrón o contraseña).',
    },
    preparing: {
      proTitle: 'Generando transacción...',
      proSave: 'Preparando el depósito en el vault',
      proWithdraw: 'Preparando el retiro del vault',
      liteTitle: 'Preparando...',
      liteSave: 'Preparando para guardar en el cerdito',
      liteWithdraw: 'Preparando para sacar del cerdito',
    },
    confirming: {
      pro: 'Esperando la inclusión en el ledger',
      liteSave: 'Llevando el monto al cerdito',
      liteWithdraw: 'Enviando a tu billetera',
    },
    slow: 'Está tardando más de lo normal. Tu dinero está seguro.',
    paused: {
      pro: 'Depósitos en pausa en este vault. Los retiros siguen disponibles.',
      lite: 'Guardar más en este cerdito está en pausa por ahora. Sacar sigue disponible.',
    },
    unknownBalance: {
      pro: 'No fue posible leer el saldo de este vault ahora. Intenta de nuevo.',
      lite: 'No pudimos leer el saldo de este cerdito ahora. Suele volver en unos instantes.',
    },
    overBalance: {
      savePro: 'Monto por encima del saldo disponible.',
      saveLite: 'Ese monto es mayor que tu saldo disponible.',
      withdrawPro: 'Monto por encima del saldo en el vault.',
      withdrawLite: 'Ese monto es mayor que lo guardado en este cerdito.',
    },
    success: {
      savePro: { title: 'Depósito confirmado', caption: 'Depositaste {{amount}} en el vault.' },
      saveLite: { title: 'Monto guardado', caption: 'Guardaste {{amount}} en tu cerdito.' },
      withdrawPro: {
        title: 'Retiro confirmado',
        caption: 'Retiraste cerca de {{amount}}. El monto está en tu billetera.',
      },
      withdrawLite: { title: 'Monto de vuelta en la billetera', caption: 'Sacaste cerca de {{amount}} del cerdito.' },
    },
    signing: {
      pro: 'La firma de la billetera falló o no respondió a tiempo. No se envió nada a la red. Intenta de nuevo.',
      liteSave: 'No pudimos terminar ahora. Nada salió de tu billetera. Revisa tu internet e intenta de nuevo.',
      liteWithdraw: 'No pudimos terminar ahora. Nada salió del cerdito. Revisa tu internet e intenta de nuevo.',
    },
    network: 'Error de conexión. Revisa tu internet e intenta de nuevo.',
    session: 'Sesión vencida. Sal y vuelve a entrar en la app.',
    authFailed: 'No fue posible confirmar tu identidad. Intenta de nuevo.',
    saveErrors: {
      insufficientEurcPro: 'Saldo de EURC insuficiente en la billetera.',
      insufficientEurcLite: 'Saldo insuficiente de euros en la billetera.',
      insufficientXlmPro: 'Saldo de XLM insuficiente en la billetera.',
      insufficientXlmLite: 'Saldo insuficiente de criptomoneda en la billetera.',
      insufficientPro: 'Saldo de USDC insuficiente en la billetera. Usa "Depositar" para agregar fondos.',
      insufficientLite: 'Saldo insuficiente en la billetera. Deposita con el botón "Depositar" antes de guardar.',
      pausedPro: 'Los nuevos depósitos en este vault están en pausa.',
      risksPro: 'Antes del primer depósito, lee y acepta los riesgos de este vault.',
      risksLite: 'Antes de guardar por primera vez, lee y acepta los riesgos de este cerdito.',
      risksMissingPro: 'Depósitos no disponibles: este vault aún no tiene la divulgación de riesgos publicada.',
      risksMissingLite: 'Guardar en este cerdito no está disponible ahora. Intenta más tarde.',
      genericPro: 'No fue posible procesar el depósito. Intenta de nuevo en unos instantes.',
      genericLite: 'No fue posible guardar ahora. Intenta de nuevo en unos instantes.',
    },
    withdrawErrors: {
      insufficientPro:
        'El vault no pudo ejecutar este retiro ahora (saldo o liquidez). Prueba con un monto menor o más tarde. Nada salió del vault.',
      insufficientLite:
        'El cerdito no pudo liberar ese monto ahora. Prueba con un monto menor o vuelve más tarde. No se sacó nada.',
      genericPro: 'No fue posible procesar el retiro. Intenta de nuevo en unos instantes.',
      genericLite: 'No fue posible sacar ahora. Intenta de nuevo en unos instantes.',
    },
    noFunds: {
      pro: 'Sin saldo de {{symbol}} disponible en la billetera. Usa el swap para obtener {{symbol}}.',
      liteCrypto: 'No tienes criptomoneda disponible en la billetera. El cambio de monedas llega pronto.',
      liteCoin: 'No tienes euros en la billetera. El cambio de monedas llega pronto.',
    },
    liquidity: {
      pro: 'Liquidez insuficiente en el vault para este retiro ahora. Prueba con un monto menor o más tarde. Nada salió del vault.',
      lite: 'El cerdito no tiene suficiente dinero libre para ese monto ahora. Prueba con un monto menor o vuelve más tarde. No se sacó nada.',
    },
    liquidityNote: {
      pro: 'Sin liquidez suficiente en el vault, el retiro no se ejecuta y nada sale del vault.',
      lite: 'Si el cerdito no tiene suficiente dinero libre ahora, la operación no se realiza y no se saca nada.',
    },
    failed: {
      savePro: 'La transacción no se completó y nada salió de tu billetera. Intenta de nuevo.',
      saveLite: 'No funcionó y nada salió de tu billetera. Intenta de nuevo.',
      withdrawPro: 'El retiro no se completó y nada salió del vault. Intenta de nuevo.',
      withdrawLite: 'No funcionó y nada salió del cerdito. Intenta de nuevo.',
    },
    pendingTitle: 'Aún confirmando',
    pending: {
      savePro:
        'Aún sin confirmación de la red. La transacción es atómica: o el depósito entra en el vault, o nada sale de la billetera. Puedes cerrar; revisa el saldo antes de reenviar.',
      withdrawPro:
        'Aún sin confirmación de la red. La transacción es atómica: o el retiro llega a la billetera, o nada sale del vault. Puedes cerrar; revisa el saldo antes de reenviar.',
      saveLite:
        'Todavía no recibimos la confirmación de la red. Tu dinero no se pierde: o entra en el cerdito, o sigue en tu billetera. Puedes cerrar; revisa el saldo antes de intentar de nuevo.',
      withdrawLite:
        'Todavía no recibimos la confirmación de la red. Tu dinero no se pierde: o llega a tu billetera, o sigue en el cerdito. Puedes cerrar; revisa el saldo antes de intentar de nuevo.',
    },
    checking: 'Verificando la confirmación...',
    gaveUp: {
      pro: 'Sin respuesta de la red hasta ahora. Revisa el saldo del vault y de la billetera en unos minutos.',
      lite: 'No recibimos respuesta hasta ahora. Revisa el saldo en unos minutos.',
    },
  },
};
