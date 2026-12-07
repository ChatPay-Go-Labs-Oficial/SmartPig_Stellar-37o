import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { deleteLocalFile, KYC_MAX_UPLOAD_BYTES, localFileSize } from './files';

/**
 * Foto do documento e selfie (Figma 41c a 41f): recorte na moldura e tamanho
 * do envio.
 */

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export interface LocalPhoto extends Size {
  uri: string;
}

/** Lado maior da foto enviada. */
const MAX_SIDE = 2048;
/** Qualidades do JPEG, da melhor para a menor, até caber no limite do servidor. */
const JPEG_QUALITIES = [0.85, 0.7, 0.55];
/**
 * Folga em volta da moldura, em fração da largura dela: o documento encostado
 * na moldura não perde os cantos (a BlindPay recusa documento cortado).
 */
const FRAME_SLACK = 0.1;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Retângulo da tela para o mesmo trecho da foto. A prévia da câmera preenche a
 * tela cortando o que sobra (no Android, FILL_CENTER; no iPhone, aspect fill),
 * e a foto tem a imagem inteira do sensor: a tela mostra menos do que a foto
 * tem.
 */
export function screenRectToPhoto(rect: Rect, screen: Size, photo: Size): Rect {
  const scale = Math.max(screen.width / photo.width, screen.height / photo.height);
  const offsetX = (photo.width * scale - screen.width) / 2;
  const offsetY = (photo.height * scale - screen.height) / 2;
  return {
    x: (rect.x + offsetX) / scale,
    y: (rect.y + offsetY) / scale,
    width: rect.width / scale,
    height: rect.height / scale,
  };
}

/**
 * Trecho da foto a enviar: a moldura com a folga em volta, dentro da foto.
 *
 * Sem recorte (foto inteira) quando a foto saiu deitada com a tela em pé, ou o
 * contrário: a câmera gira a foto pela posição do celular, não pela da tela, e
 * a moldura não marca mais o mesmo trecho. Acontece com o celular de lado, e no
 * Android também quando ele passou de lado antes de deitar sobre o documento.
 */
export function documentCrop(frame: Rect, screen: Size, photo: Size): Rect | null {
  if (photo.width > photo.height !== screen.width > screen.height) return null;
  const slack = frame.width * FRAME_SLACK;
  const area = screenRectToPhoto(
    {
      x: frame.x - slack,
      y: frame.y - slack,
      width: frame.width + slack * 2,
      height: frame.height + slack * 2,
    },
    screen,
    photo,
  );
  const x = Math.round(clamp(area.x, 0, photo.width - 1));
  const y = Math.round(clamp(area.y, 0, photo.height - 1));
  return {
    x,
    y,
    width: Math.max(1, Math.round(Math.min(area.x + area.width, photo.width) - x)),
    height: Math.max(1, Math.round(Math.min(area.y + area.height, photo.height) - y)),
  };
}

/**
 * Regrava a foto para o envio: recorte (documento) ou inteira (selfie), lado
 * maior de até 2048 px, em JPEG sem os dados da câmera (EXIF), até o limite do
 * servidor. A foto original sai do aparelho, dê certo ou não.
 */
export async function preparePhoto(source: LocalPhoto, crop: Rect | null): Promise<LocalPhoto> {
  const context = ImageManipulator.manipulate(source.uri);
  try {
    const area = crop ?? { x: 0, y: 0, width: source.width, height: source.height };
    if (crop) {
      context.crop({ originX: crop.x, originY: crop.y, width: crop.width, height: crop.height });
    }
    if (Math.max(area.width, area.height) > MAX_SIDE) {
      context.resize(area.width >= area.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
    }
    const image = await context.renderAsync();
    try {
      let saved: LocalPhoto | null = null;
      for (const compress of JPEG_QUALITIES) {
        if (saved) deleteLocalFile(saved.uri);
        const result = await image.saveAsync({ compress, format: SaveFormat.JPEG });
        saved = { uri: result.uri, width: result.width, height: result.height };
        const size = localFileSize(result.uri);
        if (size === null || size <= KYC_MAX_UPLOAD_BYTES) break;
      }
      // Ainda acima do limite na menor qualidade: segue, e o servidor recusa
      // com o aviso de erro na conferência.
      return saved as LocalPhoto;
    } finally {
      image.release();
    }
  } finally {
    context.release();
    deleteLocalFile(source.uri);
  }
}

/**
 * Imagem escolhida no seletor (os comprovantes da Colômbia, 42m e 42o):
 * inteira, regravada como a foto (lado maior de até 2048 px, JPEG sem EXIF).
 * O original sai do aparelho, dê certo ou não.
 */
export async function prepareImageFile(uri: string): Promise<LocalPhoto> {
  let size: Size;
  try {
    const context = ImageManipulator.manipulate(uri);
    try {
      const image = await context.renderAsync();
      size = { width: image.width, height: image.height };
      image.release();
    } finally {
      context.release();
    }
  } catch (error) {
    deleteLocalFile(uri);
    throw error;
  }
  return preparePhoto({ uri, ...size }, null);
}
