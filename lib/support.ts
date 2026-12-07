import { Linking } from 'react-native';

/**
 * Atendimento do PigFi pelo WhatsApp ("Precisa de ajuda? Fale com o
 * atendimento", Figma 43c, 43e, 43f, 43s, 43t e 44d). Só os números, com o
 * código do país: +55 (21) 96961-3366. Vazio, a linha de ajuda não aparece.
 */
export const SUPPORT_WHATSAPP = '5521969613366';

export function hasSupport(): boolean {
  return SUPPORT_WHATSAPP.length > 0;
}

/** Abre a conversa com o atendimento no WhatsApp (ou no navegador, sem o app). */
export function openSupport(): void {
  if (!hasSupport()) return;
  void Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}`).catch(() => {});
}
