import { hasIdentityDeclaration,hasBrazilProfile,isNationality } from '@/lib/kyc/blindpay-profile';
import { proofsReady } from '@/lib/kyc/proofs';
import { StyleSheet, Text, View } from 'react-native';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { KycStages } from '@/components/kyc/KycStages';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { nextKycRoutes, useKycFlow } from '@/hooks/use-kyc-flow';
import { hasDraftData, kycStagesFor, useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Abertura do cadastro: as três etapas (40a) ou, para quem parou no meio, o
 * que falta e o "Continuar de onde parei" (40f).
 */
export default function KycIntroScreen() {
  const { t, country } = useKycTranslation();
  const accent = useAccent();
  const { start, resume } = useKycFlow();
  const completed = useKycDraftStore((s) => s.completed);
  const resumeAt = useKycDraftStore((s) => s.resumeAt);
  const draft = useKycDraftStore((s) => s.draft);

  // "Pela metade" (40f) é ter algo preenchido: quem tocou em Começar e voltou
  // sem digitar nada continua vendo a abertura (40a).
  const started = completed.length > 0 || hasDraftData(draft);
  const next = nextKycRoutes(resumeAt, completed, draft);
  const stages = kycStagesFor(country,draft.nationality);
  const effective=completed.filter(stage=>stage!=='data'||isNationality(draft.nationality))
    .filter(stage=>stage!=='documents'||hasIdentityDeclaration(draft))
    .filter(stage=>stage!=='proofs'||hasBrazilProfile(draft)&&(country!=='CO'||proofsReady(draft)));
  const current = started ? (stages.find((stage) => !effective.includes(stage)) ?? null) : null;
  const remaining = stages.filter((stage) => !effective.includes(stage)).length;

  return (
    <KycScreen
      confirmClose={false}
      badge={
        <View
          style={[
            styles.badge,
            { backgroundColor: accent.alpha(0.14), borderColor: accent.alpha(0.32) },
          ]}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          {/* Fora do Brasil não há Pix: o banco. */}
          <V2Icon name={country === 'BR' ? 'pix' : 'landmark'} size={35} color={accent.light} />
        </View>
      }
      title={started ? t('resume.title') : t('intro.title')}
      subtitle={
        !started
          ? t('intro.subtitle')
          : remaining > 0
            ? t('resume.subtitle', { count: remaining })
            : t('resume.subtitleReview')
      }
      footer={
        started ? (
          <Button3D
            label={t('resume.action')}
            onPress={() => {
              if (next) resume(next);
            }}
            disabled={!next}
          />
        ) : (
          <Button3D label={t('intro.action')} onPress={start} />
        )
      }
    >
      <KycStages completed={effective} current={current} />
      <View style={styles.privacy}>
        <V2Icon name="shield" size={16} color={V2Colors.textSecondary} />
        <Text style={styles.privacyText}>{t('privacy')}</Text>
      </View>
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
  },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyText: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
});
