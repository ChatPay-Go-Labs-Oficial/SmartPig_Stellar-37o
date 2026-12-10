import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button3D, SheetLink, V2Sheet } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';

interface NotificationPermissionSheetProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

/**
 * Pré-tela do pedido de permissão (Figma 39f/39g, no padrão da 28a). Vem antes
 * do diálogo do sistema porque um "não" no diálogo é definitivo no iOS (e no
 * Android, depois da segunda vez): o pedido real só sai se a pessoa tocar em
 * "Ativar notificações".
 */
export function NotificationPermissionSheet({
  visible,
  onAccept,
  onDecline,
}: NotificationPermissionSheetProps) {
  const { t } = useTranslation('profile');
  return (
    <V2Sheet
      visible={visible}
      onClose={onDecline}
      title={t('permission.title')}
      icon="bell"
    >
      <View style={styles.body}>
        <Text style={styles.text}>{t('permission.text')}</Text>
        <Button3D label={t('permission.enable')} icon="bell" onPress={onAccept} />
        <SheetLink label={t('permission.notNow')} onPress={onDecline} />
      </View>
    </V2Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 14,
  },
  text: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 21,
    color: V2Colors.textSecondary,
  },
});
