import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { BOTTOM_BAR_FADE, BottomBar, FieldRevealContext, ScreenGlow } from '@/components/v2';
import { useSettledKeyboardHeight } from '@/hooks/use-keyboard-height';
import { KycHeader, KycTitles, kycLayout, type KycProgress } from './KycScreenParts';

export type { KycProgress } from './KycScreenParts';

/** Espera o teclado e o layout pararem de mexer antes de rolar até o campo. */
const REVEAL_DELAY = 120;

/** A tipagem do RN 0.81 não declara o getInnerViewRef nem as medidas, que a ScrollView tem. */
type ScrollWithContent = ScrollView &
  Pick<View, 'measure' | 'measureInWindow'> & { getInnerViewRef(): View | null };

interface KycScreenProps {
  /** Sem ele o cabeçalho mostra só o X (aberturas 40a e 40f). */
  progress?: KycProgress;
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Pergunta antes de sair (40k). As aberturas saem direto. */
  confirmClose?: boolean;
  /** Cabeçalho só como espaço, sem voltar nem X (42d). */
  hideHeader?: boolean;
  /** Cabeçalho próprio, no lugar do de etapa (pedido de informação, 43h). */
  header?: ReactNode;
  /** A rolagem, para a tela levar a pessoa a um campo (com o revealBlock). */
  scrollRef?: RefObject<ScrollView | null>;
  /** Selo acima do título (40a). */
  badge?: ReactNode;
  title: string;
  subtitle?: string;
  /** Ações do rodapé fixo. */
  footer: ReactNode;
  children?: ReactNode;
}

/**
 * Esqueleto das telas do cadastro Pix (Figma 40a a 40l e 40o): cabeçalho de
 * etapa fixo, título e conteúdo roláveis e o rodapé com a ação, que sobe com o
 * teclado. As listas de escolha (40m e 40n) usam o KycPickerScreen.
 */
export function KycScreen({
  progress,
  onBack,
  confirmClose,
  hideHeader,
  header,
  scrollRef,
  badge,
  title,
  subtitle,
  footer,
  children,
}: KycScreenProps) {
  const reveal = useFieldReveal();
  const revealRef = reveal.scrollRef;
  const setScroll = useCallback(
    (node: ScrollView | null) => {
      revealRef.current = node;
      if (scrollRef) scrollRef.current = node;
    },
    [revealRef, scrollRef],
  );

  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      {header ?? (
        <KycHeader
          progress={progress}
          onBack={onBack}
          confirmClose={confirmClose}
          hidden={hideHeader}
        />
      )}
      {/* O rodapé reserva o espaço do teclado: a rolagem encolhe acima dele. */}
      <View style={styles.flex}>
        <FieldRevealContext value={reveal.show}>
          <ScrollView
            ref={setScroll}
            style={styles.flex}
            contentContainerStyle={[kycLayout.column, styles.content]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onScroll={reveal.onScroll}
            scrollEventThrottle={16}
            // Android: ao rolar até o campo em foco, para acima do degradê do
            // rodapé, não embaixo dele.
            fadingEdgeLength={{ start: 0, end: BOTTOM_BAR_FADE }}
          >
            {badge}
            <KycTitles title={title} subtitle={subtitle} />
            {children}
          </ScrollView>
        </FieldRevealContext>
        <BottomBar>{footer}</BottomBar>
      </View>
    </View>
  );
}

/**
 * Rola até o bloco (um campo com o rótulo e o aviso) quando ele não está
 * inteiro à vista acima do degradê do rodapé: o campo recusado no envio, por
 * exemplo, quando a pessoa está no fim da tela, junto do botão.
 */
export function revealBlock(scroll: ScrollView | null, block: View | null) {
  const view = scroll as ScrollWithContent | null;
  const content = view?.getInnerViewRef();
  if (!view || !block || !content) return;
  view.measureInWindow((_sx, scrollTop, _sw, scrollHeight) => {
    block.measureInWindow((_bx, blockTop, _bw, blockHeight) => {
      const visibleBottom = scrollTop + scrollHeight - BOTTOM_BAR_FADE;
      if (blockTop >= scrollTop && blockTop + blockHeight <= visibleBottom) return;
      block.measureLayout(content, (_x, y) => {
        view.scrollTo({ y: Math.max(0, y - 16), animated: true });
      });
    });
  });
}

/**
 * Rola até o campo em foco quando ele ganha o foco e quando o teclado para de
 * mexer (abre, fecha ou troca de altura): a entrada inteira acima do degradê
 * do rodapé e, se couberem, o rótulo e o texto de baixo.
 *
 * O Android rola sozinho até a entrada em foco, mas sem o rótulo e nem sempre:
 * com o teclado abrindo depois do toque, a rolagem dele parava no meio e o
 * campo ficava atrás do botão (05/12, tela de 320 × 568). O iPhone não rola
 * sozinho.
 *
 * A altura da rolagem é medida na hora: o espaço do teclado no rodapé muda
 * pelo Reanimated, que não chama o onLayout. Com o onLayout, o campo tocado
 * com o teclado fechado ficava atrás dele (05/12, tela de 360 × 640).
 */
function useFieldReveal() {
  const scrollRef = useRef<ScrollView>(null);
  const offset = useRef(0);
  const field = useRef<RefObject<View | null> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settledKeyboard = useSettledKeyboardHeight();

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const run = useCallback(() => {
    timer.current = null;
    const scroll = scrollRef.current as ScrollWithContent | null;
    const block = field.current?.current;
    const input = TextInput.State.currentlyFocusedInput();
    const content = scroll?.getInnerViewRef();
    if (!scroll || !block || !input || !content) return;
    scroll.measure((_x, _y, _width, height) => {
      const visible = height - BOTTOM_BAR_FADE;
      if (visible <= 0) return;
      block.measureLayout(content, (_bx, blockTop, _bw, blockHeight) => {
        input.measureLayout(content, (_ix, inputTop, _iw, inputHeight) => {
          const blockBottom = blockTop + blockHeight;
          const inputBottom = inputTop + inputHeight;
          // O foco saiu do campo guardado (outro campo, um aviso): não mexe.
          if (inputTop < blockTop || inputBottom > blockBottom) return;
          // O maior trecho que cabe: o bloco todo, o rótulo com a entrada ou só a entrada.
          const ranges: [number, number][] = [
            [blockTop, blockBottom],
            [blockTop, inputBottom],
            [inputTop, inputBottom],
          ];
          const [top, bottom] = ranges.find(([from, to]) => to - from <= visible) ?? [
            inputBottom - visible,
            inputBottom,
          ];
          const current = offset.current;
          const target =
            top < current ? top : bottom > current + visible ? bottom - visible : current;
          if (Math.abs(target - current) >= 1) {
            scroll.scrollTo({ y: Math.max(0, target), animated: true });
          }
        });
      });
    });
  }, []);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(run, REVEAL_DELAY);
  }, [run]);

  const show = useCallback(
    (block: RefObject<View | null>) => {
      field.current = block;
      schedule();
    },
    [schedule],
  );

  // O teclado parou (abriu, fechou ou trocou de altura): a tela já está
  // desenhada com o rodapé no lugar final.
  useEffect(() => {
    if (field.current) schedule();
  }, [settledKeyboard, schedule]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = event.nativeEvent.contentOffset.y;
  }, []);

  return { scrollRef, show, onScroll };
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    // A distância do cabeçalho ao título é a mesma de quando ele rolava junto.
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
});
