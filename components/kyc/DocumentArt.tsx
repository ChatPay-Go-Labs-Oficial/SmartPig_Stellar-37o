import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { V2Colors } from '@/constants/theme-v2';
import { hasBackSide, type KycDocType } from '@/lib/kyc/documents';

/**
 * Ilustrações dos documentos (Figma, página Componentes, "v2/Cadastro Pix ·
 * Ilustrações"), exportadas em 3x. Fundo transparente nos cantos.
 */
const ID_CARD_ART = {
  front: require('@/assets/images/v2/documento-rg-frente.png') as ImageSource,
  back: require('@/assets/images/v2/documento-rg-verso.png') as ImageSource,
};

const DOCUMENTS: Record<KycDocType, { front: ImageSource; back: ImageSource }> = {
  ID_CARD: ID_CARD_ART,
  // A cédula de estrangeiro (Colômbia) usa a ilustração da identidade, como no Figma.
  FOREIGN_ID: ID_CARD_ART,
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

/** Silhueta neutra da selfie (v2/Documento/Selfie). */
const SELFIE: ImageSource = require('@/assets/images/v2/documento-selfie.png');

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
 * Resumo do documento na revisão (42b): os lados e a selfie pelas
 * ilustrações, nunca pelas fotos da pessoa. O passaporte só tem a página com
 * a foto. No reenvio (43o), a foto nova com a borda na cor do app.
 */
export function DocumentSummary({
  type,
  changed,
  highlight,
}: {
  type: KycDocType;
  changed?: { front: boolean; back: boolean; selfie: boolean };
  /** Cor da borda da foto nova. */
  highlight?: string;
}) {
  const border = (on: boolean | undefined) =>
    on && highlight ? [styles.summaryChanged, { borderColor: highlight }] : null;
  return (
    <View style={styles.summary} importantForAccessibility="no-hide-descendants">
      <View style={border(changed?.front)}>
        <Image source={DOCUMENTS[type].front} style={styles.summaryCard} contentFit="contain" />
      </View>
      {hasBackSide(type) ? (
        <View style={border(changed?.back)}>
          <Image source={DOCUMENTS[type].back} style={styles.summaryCard} contentFit="contain" />
        </View>
      ) : null}
      <View style={[styles.summarySelfie, border(changed?.selfie)]}>
        <Image source={SELFIE} style={styles.summarySelfieImage} contentFit="cover" />
      </View>
    </View>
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

/**
 * "Sua foto" na recusa (43c). Sem a foto enviada (as fotos reais ainda não
 * chegam ao app), a ilustração com a borda de erro; nos cantos cortados,
 * saindo da caixa, como a foto recusada.
 */
export function RejectedPhotoExample({
  type,
  side,
  cropped,
}: {
  type: KycDocType;
  side: 'front' | 'back';
  cropped: boolean;
}) {
  return (
    <PhotoBox style={[styles.rejectedBox, !cropped && styles.centered]}>
      <Image
        source={DOCUMENTS[type][side]}
        style={cropped ? styles.croppedExample : styles.example}
        contentFit="contain"
      />
    </PhotoBox>
  );
}

/**
 * Miniatura do item recusado (43t e 44b), com a borda de erro: o documento
 * cortado, ou a selfie (escurecida quando o motivo é a pouca luz).
 */
export function RejectedThumb({
  type,
  side,
  selfie,
  dark,
}: {
  type: KycDocType;
  side: 'front' | 'back';
  selfie?: boolean;
  dark?: boolean;
}) {
  if (selfie) {
    return (
      <View style={[styles.thumb, styles.thumbSelfie]} importantForAccessibility="no-hide-descendants">
        <Image source={SELFIE} style={styles.thumbSelfieImage} contentFit="cover" />
        {dark ? <View style={styles.thumbDark} /> : null}
      </View>
    );
  }
  return (
    <View style={[styles.thumb, styles.thumbCard]} importantForAccessibility="no-hide-descendants">
      <Image source={DOCUMENTS[type][side]} style={styles.thumbCardImage} contentFit="contain" />
    </View>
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
  // 42b: documento de 72 × 45 e a selfie de 36 × 46, lado a lado.
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryCard: {
    width: 72.24,
    height: 45.36,
  },
  // Figma: a silhueta (36 × 45) no alto de uma caixa branca de 36 × 46.
  summarySelfie: {
    width: 36,
    height: 46,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  summarySelfieImage: {
    width: 36,
    height: 45,
  },
  summaryChanged: {
    borderWidth: 1.5,
    borderRadius: 7,
    overflow: 'hidden',
  },
  // 43c: borda de 2 na cor de erro; o documento cortado sai pela direita e por
  // baixo (183,6 × 115,3 a 36,2 e 27,2 de uma caixa de 168,5 × 112,3).
  rejectedBox: {
    borderWidth: 2,
    borderColor: V2Colors.error,
  },
  croppedExample: {
    position: 'absolute',
    left: '21.5%',
    top: '24.2%',
    width: '108.9%',
    aspectRatio: 172 / 108,
  },
  // 43t: 60 × 40 (documento) e 40 × 48 (selfie), raio 8, borda de 1,5.
  thumb: {
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: V2Colors.error,
    overflow: 'hidden',
  },
  thumbCard: {
    width: 60,
    height: 40,
    backgroundColor: '#4a4250',
  },
  thumbCardImage: {
    position: 'absolute',
    left: 12.1,
    top: 8.9,
    width: 65.36,
    height: 41.04,
  },
  thumbSelfie: {
    width: 40,
    height: 48,
    backgroundColor: '#2e2838',
  },
  thumbSelfieImage: {
    position: 'absolute',
    left: -1.5,
    top: -1.5,
    width: 40,
    height: 50,
  },
  thumbDark: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
});
