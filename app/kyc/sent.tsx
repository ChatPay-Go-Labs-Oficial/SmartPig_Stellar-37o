import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { KycNotice } from '@/components/kyc/KycNotice';
import { KycScreen } from '@/components/kyc/KycScreen';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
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
      <View style={styles.timeline}>
        <TimelineStep
          state="done"
          title={t('sent.sentTitle')}
          status={t('sent.sentAt', { time: formatTime(sentAt) })}
        />
        <TimelineStep
          state="current"
          title={t('sent.reviewTitle')}
          status={t('sent.reviewStatus')}
        />
        <TimelineStep
          state="next"
          title={t('sent.resultTitle')}
          status={t('sent.resultStatus')}
          last
        />
      </View>

      {notificationsOff ? (
        <KycNotice tone="accent" icon="bell" title={t('sent.notifications')} />
      ) : null}
    </KycScreen>
  );
}

/** Passo do andamento: feito (verde), em curso (cor do app) ou por vir. */
function TimelineStep({
  state,
  title,
  status,
  last,
}: {
  state: 'done' | 'current' | 'next';
  title: string;
  status: string;
  last?: boolean;
}) {
  const accent = useAccent();

  return (
    <View style={styles.step} accessible accessibilityLabel={`${title}. ${status}`}>
      <View style={styles.marker}>
        {state === 'done' ? (
          <View style={[styles.dot, styles.dotDone]}>
            <V2Icon name="check" size={13} color={V2Colors.background} />
          </View>
        ) : state === 'current' ? (
          <View
            style={[
              styles.dot,
              styles.dotCurrent,
              { backgroundColor: accent.alpha(0.14), borderColor: accent.base },
            ]}
          >
            <View style={[styles.dotCenter, { backgroundColor: accent.base }]} />
          </View>
        ) : (
          <View style={[styles.dot, styles.dotNext]} />
        )}
        {last ? null : (
          <View style={[styles.line, state === 'done' ? styles.lineDone : styles.lineIdle]} />
        )}
      </View>
      <View style={styles.stepTexts}>
        <Text style={[styles.stepTitle, state === 'next' && styles.muted]}>{title}</Text>
        <Text style={styles.stepStatus}>{status}</Text>
      </View>
    </View>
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
  timeline: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: V2Colors.surface,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  marker: {
    alignItems: 'center',
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: V2Colors.success,
  },
  dotCurrent: {
    borderWidth: 2,
  },
  dotCenter: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotNext: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  line: {
    width: 2,
    height: 24,
  },
  lineDone: {
    backgroundColor: V2Colors.success,
  },
  lineIdle: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  stepTexts: {
    flex: 1,
    gap: 2,
    paddingTop: 1,
  },
  stepTitle: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  muted: {
    color: V2Colors.textSecondary,
  },
  stepStatus: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
});
