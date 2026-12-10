import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import type { KycCountry } from '@/lib/kyc/country';
import { isKycDocType, type KycDocType } from '@/lib/kyc/documents';
import type { KycFix } from '@/lib/kyc/rejection';
import { resendSides } from '@/lib/kyc/resend';
import { formatTaxId } from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useBlindPayReceiver, useKycFileLink } from '@/lib/queries/blindpay.queries';
import { hasSupport, openSupport } from '@/lib/support';
import { DocumentExample, PhotoBox, RejectedPhotoExample, RejectedThumb } from './DocumentArt';

/**
 * Textos da recusa com itens (Figma 43c, 43s, 43t, 44b e 45a): o nome, o
 * título, o motivo e a ação de cada item. O documento e os lados saem do
 * rascunho, como no reenvio (lib/kyc/resend).
 */
export function useKycRejectionTexts(country: KycCountry) {
  const { t } = useKycTranslation(country);
  const draft = useKycDraftStore((s) => s.draft);
  const docType: KycDocType = isKycDocType(draft.docType) ? draft.docType : 'ID_CARD';
  const doc = t('status.docOf', { context: docType });
  const passport = docType === 'PASSPORT';

  /** Os lados do documento no reenvio. */
  const sides = (fix: KycFix) => resendSides(fix, draft);

  function name(fix: KycFix): string {
    switch (fix.item) {
      case 'document': {
        if (passport) return t('status.rejected.itemPassport');
        const side = sides(fix);
        return side === 'front'
          ? t('status.rejected.itemFront', { doc })
          : side === 'back'
            ? t('status.rejected.itemBack', { doc })
            : t('status.rejected.itemBoth', { doc });
      }
      case 'selfie':
        return t('status.rejected.itemSelfie');
      case 'taxId':
        return t('status.rejected.itemTaxId');
      case 'addressProof':
        return t('status.rejected.itemAddressProof');
    }
  }

  /** Título da Sua verificação com um item só (43c, 43s). */
  function title(fix: KycFix): string {
    switch (fix.item) {
      case 'document': {
        if (passport) return t('status.rejected.titlePassport');
        const side = sides(fix);
        return side === 'front'
          ? t('status.rejected.titleFront', { doc })
          : side === 'back'
            ? t('status.rejected.titleBack', { doc })
            : t('status.rejected.titleBoth', { doc });
      }
      case 'selfie':
        return t('status.rejected.titleSelfie');
      case 'taxId':
        return t('status.rejected.titleTaxId');
      case 'addressProof':
        return t('status.rejected.titleAddressProof');
    }
  }

  /** Título com um ou mais itens: o do item, ou "2 itens precisam ser reenviados" (43t). */
  function heading(fixes: readonly KycFix[]): string {
    return fixes.length === 1
      ? title(fixes[0])
      : t('status.rejected.titleMany', { count: fixes.length });
  }

  /** O botão que começa o reenvio. */
  function action(fixes: readonly KycFix[]): string {
    if (fixes.length !== 1) return t('status.rejected.actionMany');
    const [fix] = fixes;
    switch (fix.item) {
      case 'document':
        return !passport && sides(fix) === 'both'
          ? t('status.rejected.actionPhotos')
          : t('status.rejected.actionPhoto');
      case 'selfie':
        return t('status.rejected.actionSelfie');
      case 'taxId':
        return t('status.rejected.actionTaxId');
      case 'addressProof':
        return t('status.rejected.actionAddressProof');
    }
  }

  /** O texto do Depositar e Sacar (44b). */
  function rampText(fixes: readonly KycFix[]): string {
    if (fixes.length !== 1) return t('status.ramp.fixMany');
    const [fix] = fixes;
    switch (fix.item) {
      case 'document':
        return !passport && sides(fix) === 'both'
          ? t('status.ramp.fixPhotos')
          : t('status.ramp.fixPhoto');
      case 'selfie':
        return t('status.ramp.fixSelfie');
      case 'taxId':
        return t('status.ramp.fixTaxId');
      case 'addressProof':
        return t('status.ramp.fixAddressProof');
    }
  }

  const reason = (fix: KycFix) => ({
    short: t(`status.reasons.${fix.reason}.short` as const),
    title: t(`status.reasons.${fix.reason}.title` as const),
    tip: t(`status.reasons.${fix.reason}.tip` as const),
  });

  return { docType, sides, name, title, heading, action, rampText, reason };
}

/** O lado do documento que aparece na miniatura e na foto recusada. */
function shownSide(fix: KycFix, sides: 'front' | 'back' | 'both'): 'front' | 'back' {
  return fix.item === 'document' && sides === 'back' ? 'back' : 'front';
}

/** "Motivo da recusa" (43c, 43s): o título e a dica. */
export function RejectionReasonCard({ fix, country }: { fix: KycFix; country: KycCountry }) {
  const { t } = useKycTranslation(country);
  const texts = useKycRejectionTexts(country);
  const reason = texts.reason(fix);
  return (
    <View style={styles.reason}>
      <Text style={styles.reasonLabel}>{t('status.rejected.reasonTitle')}</Text>
      <Text style={styles.reasonTitle}>{reason.title}</Text>
      <Text style={styles.reasonTip}>{reason.tip}</Text>
    </View>
  );
}

/**
 * "Sua foto" e "Como deve ser" (43c), só no documento. A foto é a que foi
 * recusada, pelo link temporário do servidor; sem ela (link que não veio,
 * imagem que não abriu), a ilustração com a borda de erro.
 */
export function RejectedPhotos({ fix, country }: { fix: KycFix; country: KycCountry }) {
  const { t } = useKycTranslation(country);
  const texts = useKycRejectionTexts(country);
  const side = shownSide(fix, texts.sides(fix));
  const accountId = useAuthStore((s) => s.contractId);
  const receiver = useBlindPayReceiver(accountId, country);
  const link = useKycFileLink(
    accountId,
    country,
    side === 'back' ? 'document_back' : 'document_front',
    receiver.data?.blindpayReceiverId,
  );
  const [broken, setBroken] = useState<string | null>(null);
  const url = link.data && link.data !== broken ? link.data : null;
  return (
    <View style={styles.photos}>
      <View style={styles.photo}>
        <Text style={styles.photoLabel}>{t('review.yourPhoto')}</Text>
        {url || link.isPending ? (
          <PhotoBox style={styles.rejectedPhoto}>
            {url ? (
              <Image
                source={{ uri: url }}
                style={StyleSheet.absoluteFill}
                contentFit="contain"
                // A foto do documento não fica gravada no aparelho.
                cachePolicy="memory"
                onError={() => setBroken(url)}
                accessible={false}
              />
            ) : null}
          </PhotoBox>
        ) : (
          <RejectedPhotoExample
            type={texts.docType}
            side={side}
            cropped={fix.reason === 'corners'}
          />
        )}
      </View>
      <View style={styles.photo}>
        <Text style={styles.photoLabel}>{t('review.example')}</Text>
        <DocumentExample type={texts.docType} side={side} />
      </View>
    </View>
  );
}

/** O número fiscal enviado (43s). */
export function TaxIdSentCard({ country }: { country: KycCountry }) {
  const { t } = useKycTranslation(country);
  const taxId = useKycDraftStore((s) => s.draft.taxId);
  return (
    <View style={styles.sent}>
      <Text style={styles.sentLabel}>{t('status.rejected.taxIdSent')}</Text>
      <Text style={styles.sentValue}>{formatTaxId(country, taxId)}</Text>
    </View>
  );
}

/** A miniatura do item: o documento, a selfie ou o ícone do número e do comprovante. */
function FixThumb({ fix, country }: { fix: KycFix; country: KycCountry }) {
  const texts = useKycRejectionTexts(country);
  if (fix.item === 'document' || fix.item === 'selfie') {
    return (
      <RejectedThumb
        type={texts.docType}
        side={shownSide(fix, texts.sides(fix))}
        selfie={fix.item === 'selfie'}
        dark={fix.reason === 'selfieQuality'}
      />
    );
  }
  return (
    <View style={styles.iconThumb}>
      <V2Icon name={fix.item === 'taxId' ? 'user' : 'file-text'} size={18} color={V2Colors.error} />
    </View>
  );
}

/** Os itens a reenviar (43t), com o selo "Reenviar". */
export function FixList({ fixes, country }: { fixes: readonly KycFix[]; country: KycCountry }) {
  const { t } = useKycTranslation(country);
  const texts = useKycRejectionTexts(country);
  return (
    <View style={styles.list}>
      {fixes.map((fix, index) => (
        <Fragment key={fix.item}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View
            style={styles.row}
            accessible
            accessibilityLabel={`${texts.name(fix)}. ${texts.reason(fix).short}`}
          >
            {/* Coluna da largura do documento: os textos ficam alinhados (43t). */}
            <View style={styles.thumbSlot}>
              <FixThumb fix={fix} country={country} />
            </View>
            <View style={styles.rowTexts}>
              <Text style={styles.rowName}>{texts.name(fix)}</Text>
              <Text style={styles.rowReason}>{texts.reason(fix).short}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{t('status.rejected.resend')}</Text>
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

/** Os itens no cartão do Depositar e Sacar (44b): o motivo na cor de erro. */
export function RampFixRows({ fixes, country }: { fixes: readonly KycFix[]; country: KycCountry }) {
  const texts = useKycRejectionTexts(country);
  return (
    <View style={styles.rampRows}>
      {fixes.map((fix) => (
        <View
          key={fix.item}
          style={styles.rampRow}
          accessible
          accessibilityLabel={`${texts.name(fix)}. ${texts.reason(fix).short}`}
        >
          <View style={styles.thumbSlot}>
            <FixThumb fix={fix} country={country} />
          </View>
          <View style={styles.rowTexts}>
            <Text style={styles.rampName}>{texts.name(fix)}</Text>
            <Text style={styles.rampReason}>{texts.reason(fix).short}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/**
 * "Precisa de ajuda? Fale com o atendimento" (43c, 43e, 43f, 43s, 43t, 44d):
 * só com o número do atendimento definido (lib/support).
 */
export function KycSupportLine({ country }: { country: KycCountry }) {
  const { t } = useKycTranslation(country);
  if (!hasSupport()) return null;
  return (
    <Pressable
      onPress={openSupport}
      style={({ pressed }) => [styles.support, pressed && styles.pressed]}
      accessibilityRole="link"
      accessibilityLabel={`${t('status.support.question')} ${t('status.support.action')}`}
      hitSlop={8}
    >
      <Text style={styles.supportText}>
        {t('status.support.question')}{' '}
        <Text style={styles.supportLink}>{t('status.support.action')}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 43c: borda de 2 na cor de erro, como a ilustração.
  rejectedPhoto: {
    borderWidth: 2,
    borderColor: V2Colors.error,
  },
  // 43c: fundo de erro a 10%, borda a 32%, raio 16.
  reason: {
    gap: 4,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.error, 0.32),
    backgroundColor: withAlpha(V2Colors.error, 0.1),
  },
  reasonLabel: {
    fontFamily: V2Font.bold,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  reasonTitle: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  reasonTip: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  photos: {
    flexDirection: 'row',
    gap: 12,
  },
  photo: {
    flex: 1,
    gap: 6,
  },
  photoLabel: {
    fontFamily: V2Font.bold,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  sent: {
    gap: 4,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  sentLabel: {
    fontFamily: V2Font.bold,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  sentValue: {
    fontFamily: V2Font.bold,
    fontSize: 17,
    color: V2Colors.text,
  },
  thumbSlot: {
    width: 60,
    alignItems: 'flex-start',
  },
  iconThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: V2Colors.error,
    backgroundColor: withAlpha(V2Colors.error, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 43t: raio 18, linhas de 12 × 14 com divisor.
  list: {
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
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowTexts: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  rowName: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  rowReason: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: withAlpha(V2Colors.error, 0.14),
  },
  pillText: {
    fontFamily: V2Font.bold,
    fontSize: 11,
    color: V2Colors.error,
  },
  rampRows: {
    gap: 10,
  },
  rampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rampName: {
    fontFamily: V2Font.bold,
    fontSize: 14,
    color: V2Colors.text,
  },
  rampReason: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.error,
  },
  support: {
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  supportText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textTertiary,
    textAlign: 'center',
  },
  supportLink: {
    textDecorationLine: 'underline',
  },
});
