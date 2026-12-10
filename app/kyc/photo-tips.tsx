import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { PHOTO_BOX_RATIO, PHOTO_EXAMPLES } from '@/components/kyc/DocumentArt';
import { KycScreen } from '@/components/kyc/KycScreen';
import { V2Colors, V2Font } from '@/constants/theme-v2';

/** Orientações para a foto do documento (41b): o certo ao lado do errado. */
export default function KycPhotoTipsScreen() {
  const { t } = useKycTranslation();

  const tips = [
    { title: t('photoTips.whole'), wrong: PHOTO_EXAMPLES.cropped },
    { title: t('photoTips.glare'), wrong: PHOTO_EXAMPLES.glare },
    { title: t('photoTips.original'), wrong: PHOTO_EXAMPLES.copy },
  ];

  return (
    <KycScreen
      progress={{ stage: 'documents', step: 1 }}
      onBack={() => router.back()}
      title={t('photoTips.title')}
      subtitle={t('photoTips.subtitle')}
      footer={
        <Button3D
          label={t('photoTips.action')}
          onPress={() => router.push({ pathname: '/kyc/camera', params: { side: 'front' } })}
        />
      }
    >
      {tips.map((tip) => (
        <View key={tip.title} style={styles.tip}>
          <Text style={styles.tipTitle}>{tip.title}</Text>
          <View style={styles.pair}>
            <Example source={PHOTO_EXAMPLES.right} label={t('photoTips.right')} right />
            <Example source={tip.wrong} label={t('photoTips.wrong')} />
          </View>
        </View>
      ))}
    </KycScreen>
  );
}

function Example({ source, label, right = false }: { source: ImageSource; label: string; right?: boolean }) {
  const color = right ? V2Colors.success : V2Colors.error;
  return (
    <View style={styles.example}>
      <Image source={source} style={styles.image} contentFit="contain" accessible={false} />
      <View style={styles.legend}>
        <View style={[styles.mark, { backgroundColor: color }]}>
          <V2Icon name={right ? 'check' : 'x'} size={11} color={V2Colors.background} />
        </View>
        <Text style={[styles.legendText, { color }]}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tip: {
    gap: 8,
  },
  tipTitle: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  pair: {
    flexDirection: 'row',
    gap: 13,
  },
  example: {
    flex: 1,
    gap: 8,
  },
  image: {
    width: '100%',
    aspectRatio: PHOTO_BOX_RATIO,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendText: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
});
