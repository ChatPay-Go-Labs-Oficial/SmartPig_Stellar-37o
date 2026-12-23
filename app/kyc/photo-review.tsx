import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Dialog } from '@/components/v2';
import { DocumentExample, DocumentThumb, PhotoBox } from '@/components/kyc/DocumentArt';
import { KycChecklist } from '@/components/kyc/KycChecklist';
import { KycNotice } from '@/components/kyc/KycNotice';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import {
  hasBackSide,
  isKycDocType,
  isKycPhotoSide,
  kycDocTypesFor,
  type KycDocType,
  type KycPhotoSide,
} from '@/lib/kyc/documents';
import {
  analyzeKycPhoto,
  deleteLocalFile,
  dropKycFile,
  heldKycFile,
  uploadKycDocument,
} from '@/lib/kyc/files';
import {
  resendSides,
  useFinishResendItem,
  useKycResend,
  useKycResendStore,
} from '@/lib/kyc/resend';
import { useFinishKycStage, useHoldBack } from '@/hooks/use-kyc-flow';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Indicador do cabeçalho: 4,5/9 na frente, 5/9 no verso, 6/9 na selfie. */
const STEP: Record<KycPhotoSide, number> = { front: 1.5, back: 2, selfie: 3 };

/**
 * A pré-análise: ainda não feita, em andamento (41g), ou com um aviso (41h e
 * 43v em atenção, 41i em risco). Boa, ou sem resposta, a foto segue direto.
 */
type PhotoCheck = 'idle' | 'checking' | 'attention' | 'risk';

/**
 * Conferir a foto: frente (41d), verso (41p) e selfie (41l). Os itens começam
 * desmarcados e o "Confirmar" só vale com todos. Confirmada, a foto vai para o
 * servidor e sai do aparelho; a tela é dona do arquivo e o apaga também ao
 * fechar sem enviar ("Tirar nova foto", voltar, sair do cadastro).
 *
 * Na frente, "Trocar o documento" (41j) troca o tipo e mantém a foto.
 *
 * A foto chega por uma chave da câmera, nunca pelo endereço (lib/kyc/files):
 * sem chave válida, a tela não abre e o cadastro volta à abertura.
 *
 * No reenvio (43r), só a foto recusada: confirmada, segue para o verso quando
 * ele também vai de novo, ou para o próximo item (lib/kyc/resend).
 *
 * Confirmada, a foto passa antes pela pré-análise (41g). Com um aviso, a
 * pessoa escolhe entre tirar outra e usar esta (41h, 41i, 43v); a análise só
 * aconselha, e o envio nunca depende dela.
 */
export default function KycPhotoReviewScreen() {
  const { t, country } = useKycTranslation();
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const params = useLocalSearchParams<{ side?: string; file?: string }>();
  const side: KycPhotoSide = isKycPhotoSide(params.side) ? params.side : 'front';
  const fileKey = typeof params.file === 'string' ? params.file : '';
  const uri = heldKycFile(fileKey)?.uri ?? '';
  const storedType = useKycDraftStore((s) => s.draft.docType);
  const docType = isKycDocType(storedType) ? storedType : 'ID_CARD';

  const [checked, setChecked] = useState([false, false, false]);
  const [switching, setSwitching] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [check, setCheck] = useState<PhotoCheck>('idle');
  const mounted = useRef(true);
  const finishStage = useFinishKycStage();
  const resend = useKycResend();
  const finishResend = useFinishResendItem();
  const busy = sending || check === 'checking';
  useHoldBack(busy);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => () => dropKycFile(fileKey), [fileKey]);

  const items =
    side === 'selfie'
      ? [t('review.selfieFace'), t('review.selfieNoHat'), t('review.selfieSharp')]
      : [
          side === 'back'
            ? t('review.isBack', { context: docType })
            : t('review.isDocument', { context: docType }),
          t('review.corners'),
          t('review.legible'),
        ];
  const allChecked = checked.every(Boolean);

  const doc = t('status.docOf', { context: docType });
  const title = resend
    ? side === 'selfie'
      ? t('resend.reviewSelfie')
      : t('resend.reviewTitle')
    : side === 'selfie'
      ? t('review.selfieTitle')
      : side === 'back'
        ? t('review.backTitle')
        : t('review.frontTitle', { context: docType });
  // 43r: "Reenvio · frente do RG".
  const resendLabel =
    side === 'selfie'
      ? t('resend.selfie')
      : docType === 'PASSPORT'
        ? t('resend.passport')
        : side === 'back'
          ? t('resend.back', { doc })
          : t('resend.front', { doc });

  const retake = () => {
    if (!busy) router.back();
  };

  const switchTo = (type: KycDocType) => {
    // O que foi enviado antes era de outro documento: sai do rascunho.
    useKycDraftStore
      .getState()
      .update({ docType: type, idDocNumber:'', docSource:'', docFrontUrl:'', docBackUrl:'' });
    // No reenvio, o outro documento vai inteiro: frente e verso.
    if (resend) useKycResendStore.getState().bothSides();
    setChecked([false, false, false]);
    setSwitching(false);
  };

  /** Confirmar: a pré-análise e, sem aviso, o envio. */
  const confirm = async () => {
    if (busy || !uri) return;
    setCheck('checking');
    const quality = await analyzeKycPhoto(uri, side, docType === 'PASSPORT');
    if (!mounted.current) return;
    if (quality === 'attention' || quality === 'risk') {
      setCheck(quality);
      return;
    }
    setCheck('idle');
    await send();
  };

  /** Envia a foto e segue o cadastro. */
  const send = async () => {
    if (sending || !uri) return;
    const owner = useKycDraftStore.getState().owner;
    // No reenvio, o verso vai de novo junto com a frente, salvo quando só a
    // frente foi recusada (e o verso de antes vale).
    const resendBack =
      resend !== null &&
      side === 'front' &&
      hasBackSide(docType) &&
      resendSides(resend.fix, useKycDraftStore.getState().draft) !== 'front';
    setSending(true);
    try {
      const url = await uploadKycDocument(uri, side);
      deleteLocalFile(uri);
      const store = useKycDraftStore.getState();
      // A conta mudou no meio do envio: o link não é desta.
      if (store.owner !== owner) return;
      if (resend) {
        if (side === 'front') {
          store.update({
            docFrontUrl: url,
            docSource: 'camera',
            ...(resendBack ? { docBackUrl: '' } : {}),
          });
        } else if (side === 'back') {
          store.update({ docBackUrl: url });
        } else {
          store.update({ selfieUrl: url });
        }
        if (!mounted.current) return;
        if (resendBack) {
          router.replace({ pathname: '/kyc/camera', params: { side: 'back', resend: '1' } });
        } else {
          finishResend();
        }
        return;
      }
      if (side === 'front') {
        // Frente nova: o verso (ou o PDF) de antes não vale mais.
        store.update({ docFrontUrl: url, docSource: 'camera', docBackUrl: '' });
      } else if (side === 'back') {
        store.update({ docBackUrl: url });
      } else {
        store.update({ selfieUrl: url });
        store.completeStage('documents');
      }
      if (!mounted.current) return;
      if (side === 'selfie') {
        // Etapa concluída: de volta à abertura (40f), ou à revisão no "Editar".
        finishStage();
      } else if (side === 'front' && hasBackSide(docType)) {
        router.replace({ pathname: '/kyc/camera', params: { side: 'back' } });
      } else {
        router.replace({ pathname: '/kyc/camera', params: { side: 'selfie' } });
      }
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      if (mounted.current) setSending(false);
    }
  };

  // Aberta por link, sem foto da câmera.
  if (!uri) return <Redirect href="/kyc" />;

  const warned = check === 'attention' || check === 'risk';
  // 41h e 43v: a borda de atenção; 41i: a de erro.
  const warnBorder = warned
    ? [styles.warnBorder, { borderColor: check === 'risk' ? V2Colors.error : V2Colors.warning }]
    : null;

  return (
    <KycScreen
      progress={
        resend
          ? { label: resendLabel, fraction: resend.fraction }
          : { stage: 'documents', step: STEP[side] }
      }
      onBack={retake}
      title={title}
      subtitle={
        warned
          ? t(check === 'risk' ? 'review.check.subtitleRisk' : 'review.check.subtitleAttention')
          : t('review.subtitle')
      }
      footer={
        warned ? (
          <>
            <Button3D label={t('review.retake')} onPress={retake} disabled={sending} />
            {check === 'attention' ? (
              <Button3D
                label={t('review.check.use')}
                variant="glass"
                onPress={send}
                loading={sending}
                loadingLabel={t('review.sending')}
              />
            ) : (
              <Pressable
                onPress={send}
                disabled={sending}
                style={styles.useAnyway}
                accessibilityRole="button"
                accessibilityState={{ busy: sending }}
                hitSlop={{ ...LINK_HIT_SLOP, top: 10 }}
              >
                <Text style={styles.useAnywayText}>
                  {sending ? t('review.sending') : t('review.check.useAnyway')}
                </Text>
              </Pressable>
            )}
          </>
        ) : (
          <>
            <Button3D
              label={t('review.confirm')}
              onPress={confirm}
              disabled={!allChecked}
              loading={busy}
              loadingLabel={check === 'checking' ? t('review.checking') : t('review.sending')}
            />
            <Button3D label={t('review.retake')} variant="glass" onPress={retake} disabled={busy} />
          </>
        )
      }
    >
      {side === 'selfie' ? (
        <View style={[styles.selfie, warnBorder]}>
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
        </View>
      ) : (
        <View style={styles.photos}>
          <View style={styles.photo}>
            <Text style={styles.photoLabel}>{t('review.yourPhoto')}</Text>
            <PhotoBox style={warnBorder}>
              <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="contain" />
            </PhotoBox>
          </View>
          <View style={styles.photo}>
            <Text style={styles.photoLabel}>{t('review.example')}</Text>
            <DocumentExample type={docType} side={side === 'back' ? 'back' : 'front'} />
          </View>
        </View>
      )}

      {warned ? (
        <KycNotice
          tone={check === 'risk' ? 'error' : 'warning'}
          icon="alert"
          title={
            side === 'selfie'
              ? t(check === 'risk' ? 'review.check.riskSelfie' : 'review.check.attentionSelfie')
              : t(check === 'risk' ? 'review.check.risk' : 'review.check.attention')
          }
          message={side === 'selfie' ? t('review.check.tipSelfie') : t('review.check.tip')}
        />
      ) : (
        <KycChecklist
          items={items}
          checked={checked}
          onToggle={(index) =>
            busy
              ? undefined
              : setChecked((current) => current.map((value, i) => (i === index ? !value : value)))
          }
        />
      )}

      {side === 'front' && !warned ? (
        <Pressable
          onPress={() => setSwitching(true)}
          disabled={busy}
          style={styles.switch}
          accessibilityRole="button"
          hitSlop={LINK_HIT_SLOP}
        >
          <Text style={[styles.switchText, { color: accent.light }]}>
            {t('review.switch', { context: docType })}
          </Text>
        </Pressable>
      ) : null}

      <V2Dialog
        visible={switching}
        onClose={() => setSwitching(false)}
        title={t('switchDocument.title')}
        message={t('switchDocument.message')}
      >
        <View style={styles.options}>
          {kycDocTypesFor(country).filter((type) => type !== docType).map((type) => (
            <Pressable
              key={type}
              onPress={() => switchTo(type)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <DocumentThumb type={type} size="dialog" />
              <Text style={styles.optionLabel}>{t(`document.types.${type}.title` as const)}</Text>
            </Pressable>
          ))}
        </View>
      </V2Dialog>

      <V2Dialog
        visible={failed}
        onClose={() => setFailed(false)}
        title={t('uploadError.title')}
        message={t('uploadError.message')}
      >
        <Button3D
          label={t('uploadError.retry')}
          onPress={() => {
            setFailed(false);
            void send();
          }}
        />
        <Button3D label={tc('actions.close')} variant="glass" onPress={() => setFailed(false)} />
      </V2Dialog>
    </KycScreen>
  );
}

const styles = StyleSheet.create({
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
  // Figma 41l: 208 × 260, raio 28, no centro.
  selfie: {
    alignSelf: 'center',
    width: 208,
    height: 260,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: '#2e2838',
    overflow: 'hidden',
  },
  warnBorder: {
    borderWidth: 2,
  },
  // 41i: o "Usar esta foto mesmo assim", texto abaixo do botão.
  useAnyway: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  useAnywayText: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  switch: {
    alignSelf: 'flex-start',
  },
  switchText: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
  options: {
    gap: 12,
  },
  // Figma 41j: 62 de altura, raio 16.
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 62,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  optionLabel: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
});
