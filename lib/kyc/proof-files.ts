import * as DocumentPicker from 'expo-document-picker';
import { uploadKycFile } from '@/lib/api/blindpay';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';
import { deleteLocalFile, KYC_MAX_UPLOAD_BYTES, localFileSize, pickedFileSize } from './files';
import { prepareImageFile } from './photo';

/**
 * Arquivos dos comprovantes da Colômbia (Figma 42m, 42o e 42r) e do pedido de
 * informação (43h): foto ou PDF escolhido no aparelho. A imagem é regravada
 * em JPEG, como a foto do documento; o PDF vai como está. Acima do limite do
 * servidor (3 MB), o arquivo sai do aparelho na hora e a pessoa recebe o
 * aviso. Depois do envio, a tela o apaga (lib/kyc/files).
 */

export type KycProof = 'address' | 'funds' | 'info';
export type KycProofFormat = 'pdf' | 'jpg';

export interface KycProofFile {
  uri: string;
  /** Nome do arquivo escolhido, só para a tela: no envio, o nome é fixo. */
  name: string;
  format: KycProofFormat;
}

export type KycProofPick =
  | ({ status: 'picked' } & KycProofFile)
  | { status: 'too-large' }
  | { status: 'unsupported' }
  | { status: 'canceled' };

/** Nomes fixos no envio: o nome do arquivo escolhido não sai do aparelho. */
const UPLOAD_NAMES: Record<KycProof, string> = {
  address: 'comprovante-endereco',
  funds: 'comprovante-origem',
  info: 'informacao',
};

const IMAGE_NAME = /\.(jpe?g|png|heic|heif|webp)$/i;

/**
 * Seletor dos comprovantes: imagem ou PDF. Vai dentro da trava dos seletores
 * nativos: sem ela, a volta para o app pede a digital.
 */
export async function pickKycProofFile(): Promise<KycProofPick> {
  let asset: DocumentPicker.DocumentPickerAsset | null = null;
  beginNativePicker();
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
      multiple: false,
    });
    asset = result.canceled ? null : (result.assets?.[0] ?? null);
  } catch {
    asset = null;
  } finally {
    endNativePicker();
  }
  if (!asset) return { status: 'canceled' };

  const name = asset.name || '';
  const mimeType = asset.mimeType ?? '';
  if (mimeType === 'application/pdf' || /\.pdf$/i.test(name)) {
    const size = pickedFileSize(asset);
    if (size !== null && size > KYC_MAX_UPLOAD_BYTES) {
      deleteLocalFile(asset.uri);
      return { status: 'too-large' };
    }
    return { status: 'picked', uri: asset.uri, name: name || 'comprovante.pdf', format: 'pdf' };
  }

  if (!mimeType.startsWith('image/') && !IMAGE_NAME.test(name)) {
    deleteLocalFile(asset.uri);
    return { status: 'unsupported' };
  }
  try {
    const image = await prepareImageFile(asset.uri);
    const size = localFileSize(image.uri);
    if (size !== null && size > KYC_MAX_UPLOAD_BYTES) {
      deleteLocalFile(image.uri);
      return { status: 'too-large' };
    }
    return { status: 'picked', uri: image.uri, name: name || 'comprovante.jpg', format: 'jpg' };
  } catch {
    // A imagem não abriu (formato que o aparelho não lê): o original já saiu.
    return { status: 'unsupported' };
  }
}

/** Envia o comprovante e devolve o link que o servidor guardou. */
export async function uploadKycProof(file: KycProofFile, proof: KycProof): Promise<string> {
  const pdf = file.format === 'pdf';
  const { url } = await uploadKycFile(
    file.uri,
    `${UPLOAD_NAMES[proof]}.${file.format}`,
    pdf ? 'application/pdf' : 'image/jpeg',
  );
  if (!url) throw new Error('Envio sem link');
  return url;
}
