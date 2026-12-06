import {
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAccent } from '@/hooks/use-accent';

interface CameraFrameProps {
  /** Documento (41c, 41e) ou rosto (41f). */
  shape: 'card' | 'oval';
  /** Tamanho pela largura da tela. Em tela baixa, encolhe na mesma proporção. */
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
  /** Posição e tamanho da moldura na tela, para o recorte da foto. */
  onLayout?: (event: LayoutChangeEvent) => void;
}

/** Escurecido em volta da moldura (Figma: preto a 62%). */
const DIM = 'rgba(0,0,0,0.62)';
const STROKE = 3;
const CARD_RADIUS = 18;
/** Até onde a moldura encolhe quando a tela é baixa: metade do tamanho pela largura. */
const MIN_SCALE = 0.5;

/**
 * Moldura das câmeras do cadastro Pix, com a imagem escurecida em volta.
 *
 * Sem react-native-svg: o escurecido são quatro faixas em volta da moldura e,
 * dentro dela, os cantos de fora da forma. Os cantos são uma borda recortada
 * pela moldura: o raio de dentro de uma borda é o de fora menos a largura
 * dela, então o furo sai com o canto de 18 do documento e, com o raio em
 * porcentagem (canto elíptico no Android e no iPhone), com a forma oval do
 * rosto. Uma borda só, do tamanho da tela, desenhava o mesmo, mas no iPhone
 * uma borda translúcida vira uma imagem do tamanho dela (mais de 100 MB).
 *
 * A moldura tem o tamanho pela largura e encolhe, sem mudar a proporção,
 * quando a coluna da câmera não cabe na altura da tela (flexShrink).
 *
 * Desenha por cima do que vem antes dela na tela: os textos e botões em volta
 * precisam de zIndex maior.
 */
export function CameraFrame({ shape, width, height, style, onLayout }: CameraFrameProps) {
  const accent = useAccent();
  const screen = useWindowDimensions();
  const reach = Math.ceil(Math.max(screen.width, screen.height));
  const oval = shape === 'oval';
  // Largura da borda dos cantos: o lado de fora dela precisa cobrir os cantos
  // da moldura (no oval, metade do maior semieixo basta para qualquer proporção).
  const ring = oval ? Math.ceil(Math.max(width, height) / 4) : CARD_RADIUS;

  return (
    <View
      onLayout={onLayout}
      pointerEvents="none"
      style={[
        {
          height,
          aspectRatio: width / height,
          flexShrink: 1,
          minHeight: Math.round(height * MIN_SCALE),
        },
        style,
      ]}
    >
      <View style={[styles.dim, { bottom: '100%', left: -reach, right: -reach, height: reach }]} />
      <View style={[styles.dim, { top: '100%', left: -reach, right: -reach, height: reach }]} />
      <View style={[styles.dim, { top: 0, bottom: 0, right: '100%', width: reach }]} />
      <View style={[styles.dim, { top: 0, bottom: 0, left: '100%', width: reach }]} />
      <View style={[StyleSheet.absoluteFill, styles.clip]}>
        <View
          style={{
            position: 'absolute',
            top: -ring,
            left: -ring,
            right: -ring,
            bottom: -ring,
            borderWidth: ring,
            borderColor: DIM,
            borderRadius: oval ? '50%' : CARD_RADIUS + ring,
          }}
        />
      </View>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderWidth: STROKE,
            borderColor: accent.base,
            borderRadius: oval ? '50%' : CARD_RADIUS,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dim: {
    position: 'absolute',
    backgroundColor: DIM,
  },
  clip: {
    overflow: 'hidden',
  },
});
