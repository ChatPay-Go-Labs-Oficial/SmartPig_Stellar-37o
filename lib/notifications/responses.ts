import * as Notifications from 'expo-notifications';
import type { QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useKycNoticeStore } from '@/lib/stores/kyc-notice.store';
import { useNotificationsStore } from '@/lib/stores/notifications.store';
import { PUSH_OPEN_ACTION, readPushData, safeInternalUrl, type PushData } from './config';
import { invalidateForPush } from './setup';

/**
 * Respostas já tratadas nesta execução. O mesmo toque pode chegar duas vezes:
 * pela resposta que abriu o app (getLastNotificationResponse) e pelo
 * listener, e o NotificationsGate pode remontar. Sem isto, a rota abria de
 * novo por cima dela mesma.
 */
const handled = new Set<string>();

function responseKey(response: Notifications.NotificationResponse): string {
  return `${response.notification.request.identifier}:${response.actionIdentifier}`;
}

/**
 * Rota do toque numa notificação do cadastro (KYC_*): a Sua verificação. O
 * aprovado abre o Depositar ou o Sacar quando a pessoa tinha tentado um deles
 * antes do cadastro (Figma 43b e 47g); sem isso, ou com o app ainda abrindo
 * (o que ela tentou ainda não foi lido do aparelho), a Sua verificação, que
 * oferece o mesmo botão.
 */
function kycPushUrl(data: PushData): string | null {
  if (!data.type?.startsWith('KYC_')) return null;
  if (data.type === 'KYC_APPROVED') {
    const account = useAuthStore.getState().contractId;
    const intent = account ? useKycNoticeStore.getState().intent[account] : undefined;
    if (intent) return `/(tabs)/wallet?pix=${intent}`;
  }
  return '/verification';
}

/**
 * Trata o toque numa notificação: atualiza as consultas da transação e guarda
 * a rota para quando a sessão estiver pronta. Não navega: com o app fechado
 * ou voltando do segundo plano, a abertura, o cadeado e os gates ainda estão
 * na frente (ver NotificationsGate).
 */
export function handleNotificationResponse(
  response: Notifications.NotificationResponse,
  queryClient: QueryClient,
): void {
  const key = responseKey(response);
  if (handled.has(key)) return;
  handled.add(key);

  // O toque na notificação e o botão dela (ver NOTIFICATION_CATEGORIES) abrem
  // a mesma rota.
  const action = response.actionIdentifier;
  if (action !== Notifications.DEFAULT_ACTION_IDENTIFIER && action !== PUSH_OPEN_ACTION) return;

  const data = readPushData(response.notification.request.content.data);
  // Com o app em segundo plano o listener de recebimento não roda: o toque
  // é o primeiro sinal de que o saldo mudou.
  invalidateForPush(queryClient, data);

  const url = kycPushUrl(data) ?? safeInternalUrl(data.url);
  if (url) useNotificationsStore.getState().setPendingUrl(url);
}

/**
 * A resposta que abriu o app fechado. Depois de lida, é apagada no lado
 * nativo: uma remontagem, ou a próxima abertura sem toque, não a repete.
 */
export function consumeLaunchResponse(queryClient: QueryClient): void {
  const response = Notifications.getLastNotificationResponse();
  if (!response) return;
  handleNotificationResponse(response, queryClient);
  Notifications.clearLastNotificationResponse();
}
