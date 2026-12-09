import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { analyzeKycFile, uploadKycFile, type KycPhotoQuality } from '@/lib/api/blindpay';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';

/**
 * Arquivos do cadastro Pix no aparelho: fotos e o PDF existem só entre a
 * captura (ou a escolha) e o envio. Cada um sai logo depois do envio, e a tela
 * que o mostra o apaga ao fechar sem enviar. A varredura das pastas temporárias
 * cobre o que sobrar (app fechado no meio, erro no meio do caminho).
 */

/** Limite do nosso servidor (POST /ramp/upload). A BlindPay aceita até 5 MB. */
export const KYC_MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

export type KycUploadKind = 'front' | 'back' | 'selfie' | 'pdf';

/** Nomes fixos no envio: o nome do arquivo escolhido não sai do aparelho. */
const UPLOAD_FILES: Record<KycUploadKind, { name: string; mimeType: string }> = {
  front: { name: 'documento-frente.jpg', mimeType: 'image/jpeg' },
  back: { name: 'documento-verso.jpg', mimeType: 'image/jpeg' },
  selfie: { name: 'selfie.jpg', mimeType: 'image/jpeg' },
  pdf: { name: 'documento.pdf', mimeType: 'application/pdf' },
};

/** Envia o arquivo e devolve o link que o servidor guardou. */
export async function uploadKycDocument(uri: string, kind: KycUploadKind): Promise<string> {
  const { name, mimeType } = UPLOAD_FILES[kind];
  const { url } = await uploadKycFile(uri, name, mimeType);
  if (!url) throw new Error('Envio sem link');
  return url;
}

/** Quanto a pré-análise espera antes de deixar a foto seguir sem ela. */
const ANALYZE_TIMEOUT_MS = 20_000;

/**
 * Pré-análise da foto (41g a 41i, 43v). Erro, demora ou resposta estranha
 * viram `unknown`: a análise só aconselha, nunca segura o cadastro.
 */
export async function analyzeKycPhoto(
  uri: string,
  side: 'front' | 'back' | 'selfie',
  passport: boolean,
): Promise<KycPhotoQuality> {
  const { name, mimeType } = UPLOAD_FILES[side];
  const kind = side === 'selfie' ? 'selfie' : passport ? 'passport' : 'document';
  try {
    return await analyzeKycFile(uri, name, mimeType, kind, ANALYZE_TIMEOUT_MS);
  } catch {
    return 'unknown';
  }
}

/** Apaga o arquivo, se ainda existir. Nunca lança. */
export function deleteLocalFile(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Já saiu, ou não é um arquivo do app.
  }
}

/**
 * Arquivo entregue pela câmera ou pelo seletor à tela de conferência. O
 * endereço fica só na memória do app e a conferência recebe uma chave: a
 * navegação também recebe links de fora do app, e um link com o endereço de
 * qualquer arquivo do app fazia a conferência apagá-lo ao fechar (ou enviá-lo,
 * se a pessoa confirmasse). Chave que não saiu daqui não abre arquivo nenhum.
 */
export interface KycHeldFile {
  uri: string;
  name?: string;
}

const heldFiles = new Map<string, KycHeldFile>();
let heldCount = 0;

/** Guarda o arquivo para a conferência e devolve a chave dele. */
export function holdKycFile(file: KycHeldFile): string {
  heldCount += 1;
  const key = `${heldCount}-${Math.random().toString(36).slice(2, 10)}`;
  heldFiles.set(key, file);
  return key;
}

/** O arquivo da chave; null quando ela não veio da câmera nem do seletor. */
export function heldKycFile(key: string): KycHeldFile | null {
  return heldFiles.get(key) ?? null;
}

/** Apaga o arquivo da chave e esquece a chave. Nunca lança. */
export function dropKycFile(key: string): void {
  const file = heldFiles.get(key);
  heldFiles.delete(key);
  if (file) deleteLocalFile(file.uri);
}

/** Tamanho em bytes; null quando não dá para ler. */
export function localFileSize(uri: string): number | null {
  try {
    const file = new File(uri);
    return file.exists ? file.size : null;
  } catch {
    return null;
  }
}

/**
 * Tamanho do arquivo escolhido no seletor, medido na cópia do app. O número
 * que o seletor informa vem do índice do Android e pode estar errado: na lista
 * "Documentos", um arquivo recém-chegado aparece com 0 B.
 */
export function pickedFileSize(asset: { uri: string; size?: number | null }): number | null {
  return localFileSize(asset.uri) ?? asset.size ?? null;
}

/**
 * Pastas onde a câmera (Camera), o ajuste da foto (ImageManipulator) e os
 * seletores (DocumentPicker e o ImagePicker do cadastro antigo) gravam, dentro
 * do cache do app. Os mesmos nomes no Android e no iPhone.
 */
const TEMP_FOLDERS = ['Camera', 'ImageManipulator', 'DocumentPicker', 'ImagePicker'] as const;

/**
 * Esvazia as pastas temporárias. As pastas ficam: as bibliotecas as recriam,
 * mas não precisam. Nunca lança.
 */
export function sweepKycTempFiles(): void {
  // As chaves saem junto: nenhuma fica apontando para arquivo apagado.
  heldFiles.clear();
  for (const name of TEMP_FOLDERS) {
    try {
      const folder = new Directory(Paths.cache, name);
      if (!folder.exists) continue;
      for (const entry of folder.list()) {
        try {
          entry.delete();
        } catch {
          // Segue com os outros.
        }
      }
    } catch {
      // Pasta ilegível: segue com as outras.
    }
  }
}

export type KycPdfPick =
  | { status: 'picked'; uri: string; name: string }
  | { status: 'too-large' }
  | { status: 'canceled' };

/**
 * Seletor do PDF da versão digital (41k). O arquivo acima do limite sai do
 * aparelho na hora. O seletor vai dentro da trava dos seletores nativos: sem
 * ela, a volta para o app pede a digital.
 */
export async function pickKycPdf(): Promise<KycPdfPick> {
  beginNativePicker();
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
      multiple: false,
    });
    const asset = result.canceled ? null : result.assets?.[0];
    if (!asset) return { status: 'canceled' };
    const size = pickedFileSize(asset);
    if (size !== null && size > KYC_MAX_UPLOAD_BYTES) {
      deleteLocalFile(asset.uri);
      return { status: 'too-large' };
    }
    return { status: 'picked', uri: asset.uri, name: asset.name || 'documento.pdf' };
  } catch {
    return { status: 'canceled' };
  } finally {
    endNativePicker();
  }
}
