import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font, V2Radius, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { kycStagesFor, useKycDraftStore, type KycStage } from '@/lib/stores/kyc-draft.store';
import { useKycColumn } from './KycScreenParts';

/** "Documento" em negrito de 15, a palavra mais longa dos títulos (medida: 85). */
const LONGEST_TITLE_WORD = 88;
/** "Concluída" em negrito de 11, o selo mais largo (medida: 55). */
const STATUS_TEXT = 57;
const STATUS_PADDING = 9 * 2;
/** Borda do cartão, respiro da linha, marcador e os espaços entre as partes. */
const ROW_FIXED = 2 + 16 * 2 + 30 + 14 * 2;

interface KycStagesProps {
  completed: readonly KycStage[];
  /** Etapa em andamento, com o selo "Pendente"; null para quem não começou (40a). */
  current: KycStage | null;
}

/** As etapas do cadastro (Figma "etapas", 40a e 40f): 3, ou 4 na Colômbia. */
export function KycStages({ completed, current }: KycStagesProps) {
  const { t, country } = useKycTranslation();
  const nationality=useKycDraftStore(s=>s.draft.nationality);
  const accent = useAccent();
  const column = useKycColumn();
  // O selo fica ao lado, como no Figma, enquanto o título cabe sem partir uma
  // palavra; em tela estreita com a fonte maior, vai para baixo da descrição.
  const titleSpace = column.width - ROW_FIXED - (STATUS_TEXT * column.textScale + STATUS_PADDING);
  const statusBelow = titleSpace < LONGEST_TITLE_WORD * column.textScale;

  return (
    <View style={styles.card}>
      {kycStagesFor(country,nationality).map((stage, index) => {
        const done = completed.includes(stage);
        const pending = !done && stage === current;
        const status = done ? (
          <View style={[styles.status, styles.statusDone, statusBelow && styles.statusBelow]}>
            <Text style={[styles.statusText, styles.statusTextDone]}>{t('stageStatus.done')}</Text>
          </View>
        ) : pending ? (
          <View
            style={[
              styles.status,
              { backgroundColor: accent.alpha(0.14) },
              statusBelow && styles.statusBelow,
            ]}
          >
            <Text style={[styles.statusText, { color: accent.light }]}>
              {t('stageStatus.pending')}
            </Text>
          </View>
        ) : null;
        return (
          <Fragment key={stage}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.row}>
              <View
                style={[
                  styles.marker,
                  done
                    ? styles.markerDone
                    : { backgroundColor: accent.alpha(0.14), borderColor: accent.alpha(0.32) },
                ]}
              >
                {done ? (
                  <V2Icon name="check" size={16} color={V2Colors.success} />
                ) : (
                  <Text style={[styles.number, { color: accent.light }]}>{index + 1}</Text>
                )}
              </View>
              <View style={styles.texts}>
                <Text style={styles.title}>{t(`stages.${stage}.title` as const)}</Text>
                <Text style={styles.description}>
                  {t(`stages.${stage}.description` as const)}
                </Text>
                {statusBelow ? status : null}
              </View>
              {statusBelow ? null : status}
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDone: {
    backgroundColor: withAlpha(V2Colors.success, 0.14),
    borderColor: withAlpha(V2Colors.success, 0.32),
  },
  number: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  description: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  status: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: V2Radius.full,
  },
  statusDone: {
    backgroundColor: withAlpha(V2Colors.success, 0.14),
  },
  statusBelow: {
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  statusText: {
    fontFamily: V2Font.bold,
    fontSize: 11,
  },
  statusTextDone: {
    color: V2Colors.success,
  },
});
