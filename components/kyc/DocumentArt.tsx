import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import type { KycDocType } from '@/lib/kyc/documents';

/**
 * Ilustrações dos documentos (Figma, página Componentes, "v2/Cadastro Pix ·
 * Ilustrações"), exportadas em 3x. Fundo transparente nos cantos.
 */
const DOCUMENTS: Record<KycDocType, { front: ImageSource; back: ImageSource }> = {
  ID_CARD: {
    front: require('@/assets/images/v2/documento-rg-frente.png'),
    back: require('@/assets/images/v2/documento-rg-verso.png'),
  },
  DRIVERS: {
    front: require('@/assets/images/v2/documento-cnh-frente.png'),
    back: require('@/assets/images/v2/documento-cnh-verso.png'),
  },
  // O passaporte não tem verso: só a página com a foto.
  PASSPORT: {
    front: require('@/assets/images/v2/documento-passaporte-foto.png'),
    back: require('@/assets/images/v2/documento-passaporte-foto.png'),
  },
};

const PASSPORT_COVER: ImageSource = require('@/assets/images/v2/documento-passaporte-capa.png');

/** Exemplos de foto certa e errada (41b), já com a caixa escura. */
export const PHOTO_EXAMPLES = {
  right: require('@/assets/images/v2/foto-exemplo-certo.png') as ImageSource,
  cropped: require('@/assets/images/v2/foto-exemplo-cortado.png') as ImageSource,
  glare: require('@/assets/images/v2/foto-exemplo-reflexo.png') as ImageSource,
  copy: require('@/assets/images/v2/foto-exemplo-copia.png') as ImageSource,
};

/** Proporção dos exemplos (41b) e das caixas das conferências (41d, 41k). */
export const PHOTO_BOX_RATIO = 1.5;

/** Miniaturas nas opções de documento: 41a (lista) e 41j (diálogo). */
const THUMB_SIZES = {
  option: { card: { width: 86, height: 54 }, cover: { width: 38, height: 54 } },
  dialog: { card: { width: 58, height: 37 }, cover: { width: 27, height: 39 } },
} as const;

/** Miniatura do documento: RG e CNH pela frente, o passaporte pela capa. */
export function DocumentThumb({
  type,
  size,
}: {
  type: KycDocType;
  size: keyof typeof THUMB_SIZES;
}) {
  const passport = type === 'PASSPORT';
  const dimensions = THUMB_SIZES[size][passport ? 'cover' : 'card'];
  return (
    <Image
      source={passport ? PASSPORT_COVER : DOCUMENTS[type].front}
      style={dimensions}
      contentFit="contain"
      accessible={false}
    />
  );
}

/**
 * Caixa escura das conferências ("Sua foto", "Como deve ser"; Figma 41d). Com
 * altura mínima, ela deixa a proporção e ocupa a altura da coluna: acompanha a
 * caixa ao lado quando ela cresce (o cartão do arquivo da 41k).
 */
export function PhotoBox({
  children,
  style,
  minHeight,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  minHeight?: number;
}) {
  const size = minHeight === undefined ? styles.ratio : { flexGrow: 1, minHeight };
  return <View style={[styles.box, size, style]}>{children}</View>;
}

/** "Como deve ser": a ilustração do documento escolhido, do lado fotografado. */
export function DocumentExample({
  type,
  side,
  minHeight,
}: {
  type: KycDocType;
  side: 'front' | 'back';
  /** Ver o PhotoBox. */
  minHeight?: number;
}) {
  return (
    <PhotoBox style={styles.centered} minHeight={minHeight}>
      <Image source={DOCUMENTS[type][side]} style={styles.example} contentFit="contain" />
    </PhotoBox>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#4a4250',
    overflow: 'hidden',
  },
  ratio: {
    aspectRatio: PHOTO_BOX_RATIO,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Figma: 123,7 × 77,6 numa caixa de 168,5 × 112,3, no centro.
  example: {
    width: '73.4%',
    aspectRatio: 172 / 108,
  },
});
