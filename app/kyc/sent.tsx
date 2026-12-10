import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { KycNotice } from '@/components/kyc/KycNotice';
import { KycScreen } from '@/components/kyc/KycScreen';
import { KycTimeline, KycTimelineStep } from '@/components/kyc/KycTimeline';
import { V2Colors, withAlpha } from '@/constants/theme-v2';
import { useKycFlow } from '@/hooks/use-kyc-flow';
import {
  openNotificationSettings,
  refreshPushPermission,
  requestPushPermission,
} from '@/lib/notifications/push-token';
import { useNotificationsStore } from '@/lib/stores/notifications.store';

/** Hora do envio, como no Figma ("Hoje, 14:32"). */
function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Cadastro enviado (42d). Com as notificações desligadas, o convite para
 * ativá-las (42h): o resultado da análise chega por elas. A pilha do cadastro
 * só tem esta tela, e o voltar fecha o cadastro.
 */
export default function KycSentScreen() {
  const { t } = useKycTranslation();
  const { close } = useKycFlow();
  const permission = useNotificationsStore((s) => s.permission);
  const [sentAt] = useState(() => new Date());
  const asking = useRef(false);

  // A pessoa pode ativar nos ajustes do sistema e voltar: relê ao voltar.
  useEffect(() => {
    void refreshPushPermission();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshPushPermission();
    });
    return () => subscription.remove();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => subscription.remove();
    }, [close]),
  );

  // Sem a informação (aparelho sem notificações), fica a tela sem o convite.
  const notificationsOff = permission === 'denied' || permission === 'undetermined';

  async function enableNotifications() {
    if (asking.current) return;
    asking.current = true;
    try {
      // Nunca perguntado: o pedido do sistema. Negado: só pelos ajustes.
      if (permission === 'undetermined') await requestPushPermission();
      else await openNotificationSettings();
    } finally {
      asking.current = false;
    }
  }

  return (
    <KycScreen
      hideHeader
      badge={
        <View
          style={styles.badge}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          <V2Icon name="check" size={35} color={V2Colors.success} />
        </View>
      }
      title={t('sent.title')}
      subtitle={t('sent.subtitle')}
      footer={
        notificationsOff ? (
          <>
            <Button3D label={t('sent.enableNotifications')} onPress={enableNotifications} />
            <Button3D label={t('sent.notNow')} variant="glass" onPress={close} />
          </>
        ) : (
          <Button3D label={t('sent.done')} onPress={close} />
        )
      }
    >
      <KycTimeline>
        <KycTimelineStep
          state="done"
          title={t('sent.sentTitle')}
          status={t('sent.sentAt', { time: formatTime(sentAt) })}
        />
        <KycTimelineStep
          state="current"
          title={t('sent.reviewTitle')}
          status={t('sent.reviewStatus')}
        />
        <KycTimelineStep
          state="next"
          title={t('sent.resultTitle')}
          status={t('sent.resultStatus')}
          last
        />
      </KycTimeline>

      {notificationsOff ? (
        <KycNotice tone="accent" icon="bell" title={t('sent.notifications')} />
      ) : null}
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(V2Colors.success, 0.14),
    borderColor: withAlpha(V2Colors.success, 0.32),
  },
});
