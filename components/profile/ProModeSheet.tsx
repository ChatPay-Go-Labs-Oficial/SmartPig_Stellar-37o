import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button3D, SheetLink, V2Sheet } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

/** Os textos ficam em `profile.pro.items`. */
const PRO_ITEMS = ['address', 'receipt', 'transfer', 'precision', 'assets'] as const;

interface ProModeSheetProps {
  visible: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Pergunta antes de ligar o modo Pro pela primeira vez (Figma 26k). */
export function ProModeSheet({ visible, onConfirm, onClose }: ProModeSheetProps) {
  const accent = useAccent();
  const { t } = useTranslation('profile');
  return (
    <V2Sheet visible={visible} onClose={onClose} title={t('pro.title')}>
      <View style={styles.body}>
        <Text style={styles.intro}>{t('pro.intro')}</Text>
        <View style={styles.list}>
          {PRO_ITEMS.map((item) => (
            <View key={item} style={styles.item}>
              {/* Figma "alinha": ponto do tema na altura da primeira linha. */}
              <View style={styles.bulletSlot}>
                <View style={[styles.bullet, { backgroundColor: accent.base }]} />
              </View>
              <Text style={styles.itemText}>{t(`pro.items.${item}`)}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.footnote}>{t('pro.footnote')}</Text>
        <View style={styles.actions}>
          <Button3D label={t('pro.confirm')} onPress={onConfirm} />
          <SheetLink label={t('pro.notNow')} onPress={onClose} />
        </View>
      </View>
    </V2Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
  },
  intro: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 21,
    color: V2Colors.textSecondary,
  },
  list: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  // Altura da primeira linha (13,5 × 1,4): o ponto fica centrado nela.
  bulletSlot: {
    height: 19,
    justifyContent: 'center',
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  itemText: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 13.5,
    lineHeight: 19,
    color: V2Colors.textSecondary,
  },
  footnote: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 19,
    color: V2Colors.textSecondary,
  },
  actions: {
    gap: 8,
    paddingTop: 6,
  },
});
