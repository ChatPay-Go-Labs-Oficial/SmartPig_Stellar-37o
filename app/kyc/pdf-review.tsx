import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, FitText, V2Dialog, V2Icon } from '@/components/v2';
import { DocumentExample, PHOTO_BOX_RATIO } from '@/components/kyc/DocumentArt';
import { KycChecklist } from '@/components/kyc/KycChecklist';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKycColumn } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycPdfPicker } from '@/hooks/use-kyc-pdf';
import {
  deleteLocalFile,
  dropKycFile,
  heldKycFile,
  holdKycFile,
  uploadKycDocument,
} from '@/lib/kyc/files';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useFinishResendItem, useKycResend } from '@/lib/kyc/resend';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Espaço entre o arquivo e o exemplo. */
const PHOTOS_GAP = 12;

/**
 * Conferir o PDF da versão digital (41k), do RG ou da CNH. Um arquivo vale
 * como frente e verso. Confirmado, vai para o servidor, sai do aparelho e a
 * câmera da selfie abre. A tela é dona do arquivo: o apaga ao trocar de
 * arquivo e ao fechar sem enviar.
 *
 * O arquivo chega por uma chave do seletor, nunca pelo endereço (lib/kyc/
 * files): sem chave válida, a tela não abre e o cadastro volta à abertura.
 */
export default function KycPdfReviewScreen() {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const params = useLocalSearchParams<{ file?: string }>();
  const fileKey = typeof params.file === 'string' ? params.file : '';
  const file = heldKycFile(fileKey);
  const uri = file?.uri ?? '';
  const name = file?.name || 'documento.pdf';
  const storedType = useKycDraftStore((s) => s.draft.docType);
  // O PDF só aparece para o RG e a CNH.
  const docType = storedType === 'DRIVERS' ? 'DRIVERS' : 'ID_CARD';
  const pdf = useKycPdfPicker();
  // No reenvio, o PDF vale pela frente e pelo verso recusados: confirmado,
  // segue para o próximo item.
  const resend = useKycResend();
  const finishResend = useFinishResendItem();
  // Figma 41k: o cartão do arquivo e o exemplo com a altura das caixas das
  // conferências. Com nome comprido ou a fonte do sistema maior, o cartão
  // cresce para baixo, em vez de o conteúdo vazar, e o exemplo acompanha.
  const column = useKycColumn();
  const boxHeight = (column.width - PHOTOS_GAP) / 2 / PHOTO_BOX_RATIO;

  // Os itens voltam desmarcados quando o arquivo muda.
  const [checked, setChecked] = useState({ fileKey, values: [false, false] });
  const values = checked.fileKey === fileKey ? checked.values : [false, false];
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(true);
  useHoldBack(sending);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => () => dropKycFile(fileKey), [fileKey]);

  const confirm = async () => {
    if (sending || !uri) return;
    const owner = useKycDraftStore.getState().owner;
    setSending(true);
    try {
      const url = await uploadKycDocument(uri, 'pdf');
      deleteLocalFile(uri);
      const store = useKycDraftStore.getState();
      if (store.owner !== owner) return;
      store.update({ docSource: 'pdf', docFrontUrl: url, docBackUrl: url });
      if (!mounted.current) return;
      if (resend) finishResend();
      else router.replace({ pathname: '/kyc/camera', params: { side: 'selfie' } });
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      if (mounted.current) setSending(false);
    }
  };

  const chooseAnother = () => {
    if (sending) return;
    void pdf.choose((picked) => router.setParams({ file: holdKycFile(picked) }));
  };

  // Aberta por link, sem arquivo da câmera ou do seletor.
  if (!file) return <Redirect href="/kyc" />;

  return (
    <KycScreen
      progress={
        resend
          ? {
              label: t('resend.front', { doc: t('status.docOf', { context: docType }) }),
              fraction: resend.fraction,
            }
          : { stage: 'documents', step: 2 }
      }
      onBack={() => {
        if (!sending) router.back();
      }}
      title={t('pdf.title')}
      subtitle={t('pdf.subtitle', { context: docType })}
      footer={
        <>
          <Button3D
            label={t('review.confirm')}
            onPress={confirm}
            disabled={!values.every(Boolean)}
            loading={sending}
            loadingLabel={t('pdf.sending')}
          />
          <Button3D
            label={t('pdf.choose')}
            variant="glass"
            onPress={chooseAnother}
            disabled={sending}
          />
        </>
      }
    >
      <View style={styles.photos}>
        <View style={styles.photo}>
          <Text style={styles.photoLabel}>{t('review.yourPhoto')}</Text>
          <View style={[styles.file, { minHeight: boxHeight }]}>
            <V2Icon name="file-text" size={28} color={accent.light} />
            {/* O nome inteiro: diminui para caber e, se não der, quebra a linha. */}
            <FitText style={styles.fileName} containerStyle={styles.fileNameBox}>
              {name}
            </FitText>
            <Text style={styles.fileSource}>{t('pdf.source')}</Text>
          </View>
        </View>
        <View style={styles.photo}>
          <Text style={styles.photoLabel}>{t('review.example')}</Text>
          <DocumentExample type={docType} side="front" minHeight={boxHeight} />
        </View>
      </View>

      <KycChecklist
        items={[t('pdf.isDocument', { context: docType }), t('pdf.downloaded')]}
        checked={values}
        onToggle={(index) =>
          setChecked({ fileKey, values: values.map((value, i) => (i === index ? !value : value)) })
        }
      />

      {pdf.notice}

      <V2Dialog
        visible={failed}
        onClose={() => setFailed(false)}
        title={t('uploadError.title', { context: 'pdf' })}
        message={t('uploadError.message')}
      >
        <Button3D
          label={t('uploadError.retry')}
          onPress={() => {
            setFailed(false);
            void confirm();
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
    gap: PHOTOS_GAP,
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
  // Figma 41k: o cartão do arquivo no lugar da foto (a altura vem da tela).
  file: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: V2Colors.chip,
  },
  fileNameBox: {
    alignSelf: 'stretch',
  },
  fileName: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.text,
    textAlign: 'center',
  },
  fileSource: {
    fontFamily: V2Font.medium,
    fontSize: 11.5,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
});
