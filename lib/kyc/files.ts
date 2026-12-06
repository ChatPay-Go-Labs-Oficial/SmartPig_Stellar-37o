import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { uploadKycFile } from '@/lib/api/blindpay';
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
    const size = asset.size ?? localFileSize(asset.uri);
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
