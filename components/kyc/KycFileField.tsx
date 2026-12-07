import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button3D, FitText, V2Dialog, V2Icon, V2Spinner } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { deleteLocalFile } from '@/lib/kyc/files';
import {
  pickKycProofFile,
  uploadKycProof,
  type KycProof,
  type KycProofFile,
} from '@/lib/kyc/proof-files';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

interface KycFileFieldProps {
  proof: KycProof;
  /** Nome do arquivo já enviado; vazio quando ainda não há arquivo. */
  fileName: string;
  /** O arquivo chegou ao servidor: o link e o nome, para o rascunho. */
  onUploaded: (url: string, name: string) => void;
  /** Envio em andamento: a tela segura o voltar e o "Continuar". */
  onSendingChange?: (sending: boolean) => void;
  /** Texto da caixa vazia; sem ele, "Enviar foto ou PDF". */
  uploadLabel?: string;
}

/**
 * Arquivo de um comprovante da Colômbia ou do pedido de informação (43h):
 * "Enviar foto ou PDF" (42m) e o arquivo anexado com "Trocar arquivo" (42r,
 * 42o). O arquivo vai para o servidor assim que é escolhido e sai do aparelho
 * depois do envio. Com erro no envio, ele fica até a pessoa tentar de novo ou
 * fechar o aviso.
 */
export function KycFileField({
  proof,
  fileName,
  onUploaded,
  onSendingChange,
  uploadLabel,
}: KycFileFieldProps) {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<'too-large' | 'unsupported' | 'failed' | null>(null);
  // O arquivo que falhou no envio, à espera do "Tentar novamente".
  const pending = useRef<KycProofFile | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      deleteLocalFile(pending.current?.uri);
      pending.current = null;
    };
  }, []);

  function setBusy(value: boolean) {
    busy.current = value;
    if (!mounted.current) return;
    setSending(value);
    onSendingChange?.(value);
  }

  async function send(file: KycProofFile) {
    const owner = useKycDraftStore.getState().owner;
    setBusy(true);
    try {
      const url = await uploadKycProof(file, proof);
      deleteLocalFile(file.uri);
      pending.current = null;
      // Outra conta entrou no meio do envio: o link não vai para o rascunho dela.
      if (useKycDraftStore.getState().owner !== owner || !mounted.current) return;
      onUploaded(url, file.name);
    } catch {
      if (!mounted.current) {
        deleteLocalFile(file.uri);
        return;
      }
      pending.current = file;
      setNotice('failed');
    } finally {
      setBusy(false);
    }
  }

  async function choose() {
    if (busy.current) return;
    busy.current = true;
    let picked: Awaited<ReturnType<typeof pickKycProofFile>>;
    try {
      picked = await pickKycProofFile();
    } finally {
      busy.current = false;
    }
    if (!mounted.current) {
      if (picked.status === 'picked') deleteLocalFile(picked.uri);
      return;
    }
    if (picked.status === 'too-large' || picked.status === 'unsupported') {
      setNotice(picked.status);
      return;
    }
    if (picked.status !== 'picked') return;
    // Um arquivo novo substitui o que falhou antes.
    deleteLocalFile(pending.current?.uri);
    pending.current = null;
    void send({ uri: picked.uri, name: picked.name, format: picked.format });
  }

  function closeNotice() {
    if (notice === 'failed') {
      deleteLocalFile(pending.current?.uri);
      pending.current = null;
    }
    setNotice(null);
  }

  function retry() {
    const file = pending.current;
    setNotice(null);
    if (file) void send(file);
  }

  let content;
  if (sending) {
    content = (
      <View
        style={[styles.box, styles.upload, { borderColor: accent.light }]}
        accessibilityRole="progressbar"
        accessibilityLabel={t('proofs.sending')}
      >
        <V2Spinner size={18} color={accent.light} />
        <Text style={[styles.uploadText, { color: accent.light }]}>{t('proofs.sending')}</Text>
      </View>
    );
  } else if (fileName) {
    content = (
      <View style={[styles.box, styles.attached]}>
        <V2Icon name="file-text" size={18} color={V2Colors.textSecondary} />
        <View style={styles.texts}>
          {/* O nome inteiro: diminui para caber e, se não der, quebra a linha. */}
          <FitText style={styles.name}>{fileName}</FitText>
          <View style={styles.status}>
            <V2Icon name="check" size={14} color={V2Colors.success} />
            <Text style={styles.statusText}>{t('proofs.attached')}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => void choose()}
          hitSlop={12}
          accessibilityRole="button"
          style={({ pressed }) => (pressed ? styles.pressed : null)}
        >
          <Text style={[styles.replace, { color: accent.light }]}>{t('proofs.replace')}</Text>
        </Pressable>
      </View>
    );
  } else {
    content = (
      <Pressable
        onPress={() => void choose()}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.box,
          styles.upload,
          { borderColor: accent.light },
          pressed && styles.pressed,
        ]}
      >
        <V2Icon name="file-text" size={18} color={accent.light} />
        <Text style={[styles.uploadText, { color: accent.light }]}>
          {uploadLabel ?? t('proofs.upload')}
        </Text>
      </Pressable>
    );
  }

  return (
    <>
      {content}
      <V2Dialog
        visible={notice === 'too-large' || notice === 'unsupported'}
        onClose={closeNotice}
        title={notice === 'unsupported' ? t('proofs.unsupportedTitle') : t('proofs.tooLargeTitle')}
        message={
          notice === 'unsupported' ? t('proofs.unsupportedMessage') : t('proofs.tooLargeMessage')
        }
      >
        <Button3D label={tc('actions.close')} onPress={closeNotice} />
      </V2Dialog>
      <V2Dialog
        visible={notice === 'failed'}
        onClose={closeNotice}
        title={t('uploadError.title', { context: 'pdf' })}
        message={t('uploadError.message')}
      >
        <Button3D label={t('uploadError.retry')} onPress={retry} />
        <Button3D label={tc('actions.close')} variant="glass" onPress={closeNotice} />
      </V2Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  // Figma 42m e 42r: caixa de raio 16, 16 por dentro e 10 entre os itens.
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  upload: {
    justifyContent: 'center',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  uploadText: {
    fontFamily: V2Font.bold,
    fontSize: 14,
  },
  attached: {
    // Explícito: no Android, a caixa que era tracejada (enviando) continua
    // tracejada se o estilo só deixar de existir.
    borderStyle: 'solid',
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: V2Font.bold,
    fontSize: 14,
    color: V2Colors.text,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontFamily: V2Font.semiBold,
    fontSize: 12.5,
    color: V2Colors.success,
  },
  replace: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
  },
});
