import { Fragment, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button3D,
  FitText,
  ScreenGlow,
  StepHeader,
  V2Dialog,
  V2Icon,
  V2Spinner,
  type V2IconName,
} from '@/components/v2';
import { kycLayout } from '@/components/kyc/KycScreenParts';
import { useKycToneColors, type KycTone } from '@/components/kyc/kyc-tone';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useExtraStepNavigation, type ExtraStepSendNotice } from '@/hooks/use-extra-step';

/**
 * Peças das telas do passo extra do México (Figma 52c a 52p), no molde das do
 * cadastro: o cabeçalho de etapa, o selo, as linhas numeradas e a nota.
 */

interface ExtraStepHeaderProps {
  /** Rótulo e andamento da barra; sem ele, só o X (abertura, 52c). */
  progress?: { label: string; fraction: number };
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Pergunta antes de sair (52p). A abertura sai direto. */
  confirmClose?: boolean;
  /** Só o rótulo, sem a barra (a correção do nome e do RFC, 52n2). */
  hideTrack?: boolean;
}

/**
 * Cabeçalho de etapa, fixo, fora da rolagem. O X pergunta antes de sair (52p),
 * com o rascunho guardado, e volta ao Depositar ou ao Sacar.
 */
export function ExtraStepHeader({
  progress,
  onBack,
  confirmClose = true,
  hideTrack,
}: ExtraStepHeaderProps) {
  const { t } = useTranslation('extraStep');
  const insets = useSafeAreaInsets();
  const { exit } = useExtraStepNavigation();
  const [leaving, setLeaving] = useState(false);

  return (
    <>
      <View style={[kycLayout.column, { paddingTop: insets.top + 4 }]}>
        <StepHeader
          label={progress?.label}
          progress={progress?.fraction ?? 0}
          hideTrack={hideTrack}
          onBack={
            onBack
              ? () => {
                  Keyboard.dismiss();
                  onBack();
                }
              : undefined
          }
          onClose={() => {
            if (!confirmClose) return exit();
            Keyboard.dismiss();
            setLeaving(true);
          }}
        />
      </View>

      {confirmClose ? (
        <V2Dialog
          visible={leaving}
          onClose={() => setLeaving(false)}
          title={t('leave.title')}
          message={t('leave.message')}
        >
          <Button3D label={t('leave.stay')} onPress={() => setLeaving(false)} />
          <Button3D
            label={t('leave.exit')}
            variant="glass"
            onPress={() => {
              setLeaving(false);
              exit();
            }}
          />
        </V2Dialog>
      ) : null}
    </>
  );
}

/** Cabeçalho da situação (52l a 52o): o voltar e "Passo extra", sem barra nem X. */
export function ExtraStepStatusHeader({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation('extraStep');
  const insets = useSafeAreaInsets();
  return (
    <View style={[kycLayout.column, { paddingTop: insets.top + 4 }]}>
      <StepHeader label={t('status.title')} hideTrack onBack={onBack} />
    </View>
  );
}

/** Tela de espera, enquanto a situação chega do parceiro. */
export function ExtraStepLoading() {
  const accent = useAccent();
  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      <View style={styles.loading}>
        <V2Spinner size={28} color={accent.light} />
      </View>
    </View>
  );
}

/** Selo de 76 acima do título, no tom da tela (52c, 52h, 52j a 52o). */
export function ExtraStepBadge({ icon, tone }: { icon: V2IconName; tone: KycTone }) {
  const colors = useKycToneColors(tone);
  return (
    <View
      style={[styles.badge, { backgroundColor: colors.seal, borderColor: colors.sealBorder }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <V2Icon name={icon} size={35} color={colors.icon} />
    </View>
  );
}

/** Nota com ícone, abaixo do cartão (52c, 52h). */
export function ExtraStepNote({ icon, children }: { icon: V2IconName; children: string }) {
  return (
    <View style={styles.note}>
      <V2Icon name={icon} size={16} color={V2Colors.textSecondary} />
      <Text style={styles.noteText}>{children}</Text>
    </View>
  );
}

interface ExtraStepRow {
  /** O número da etapa (52c) ou o ícone da dica (52h). */
  marker: number | V2IconName;
  title: string;
  detail?: string;
}

/** Cartão de linhas: as 3 etapas (52c) ou as dicas da selfie (52h). */
export function ExtraStepRows({ rows }: { rows: readonly ExtraStepRow[] }) {
  const accent = useAccent();
  return (
    <View style={styles.card}>
      {rows.map((row, index) => (
        <Fragment key={row.title}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.row}>
            <View
              style={[
                styles.marker,
                { backgroundColor: accent.alpha(0.14), borderColor: accent.alpha(0.32) },
              ]}
            >
              {typeof row.marker === 'number' ? (
                <Text style={[styles.number, { color: accent.light }]}>{row.marker}</Text>
              ) : (
                <V2Icon name={row.marker} size={15} color={accent.light} />
              )}
            </View>
            <View style={styles.texts}>
              <Text style={styles.title}>{row.title}</Text>
              {row.detail ? <Text style={styles.detail}>{row.detail}</Text> : null}
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

/** Os itens enviados, com o selo "Enviado" (52l). */
export function ExtraStepSentItems() {
  const { t } = useTranslation('extraStep');
  const items: { icon: V2IconName; label: string }[] = [
    { icon: 'user', label: t('status.items.tax') },
    { icon: 'file-text', label: t('status.items.proof') },
    { icon: 'scan-face', label: t('status.items.selfie') },
  ];
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.item}>
            <View style={styles.itemIcon}>
              <V2Icon name={item.icon} size={18} color={V2Colors.textSecondary} />
            </View>
            <FitText style={styles.itemLabel} containerStyle={styles.itemLabelBox}>
              {item.label}
            </FitText>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{t('status.items.sent')}</Text>
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

/** Avisos do envio: o RFC recusado pelo servidor ou a falha (fora do Figma). */
export function ExtraStepSendDialog({
  notice,
  onClose,
  onFixTaxId,
}: {
  notice: ExtraStepSendNotice;
  onClose: () => void;
  /** Leva ao RFC; sem ele, o aviso só fecha. */
  onFixTaxId?: () => void;
}) {
  const { t } = useTranslation('extraStep');
  const { t: tc } = useTranslation();
  return (
    <V2Dialog
      visible={notice !== null}
      onClose={onClose}
      title={notice === 'taxId' ? t('rfc.invalid') : t('proof.failed')}
    >
      {notice === 'taxId' && onFixTaxId ? (
        <Button3D
          label={t('rfc.fix')}
          onPress={() => {
            onClose();
            onFixTaxId();
          }}
        />
      ) : null}
      <Button3D
        label={tc('actions.close')}
        variant={notice === 'taxId' && onFixTaxId ? 'glass' : undefined}
        onPress={onClose}
      />
    </V2Dialog>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Figma 52c: 76 × 76, raio 23, o tom a 14% no fundo e a 32% na borda.
  badge: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noteText: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 12.5 * 1.45,
    color: V2Colors.textSecondary,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  detail: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: V2Colors.chip,
  },
  itemLabelBox: {
    flex: 1,
    minWidth: 0,
  },
  itemLabel: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pillText: {
    fontFamily: V2Font.bold,
    fontSize: 11,
    color: V2Colors.textSecondary,
  },
});
