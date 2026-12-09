import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button3D, ScreenGlow, V2Icon, V2TextField } from '@/components/v2';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKeyboardHeight, useSettledKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useKeyboardOnArrival } from '@/hooks/use-kyc-flow';
import { filterOptions, type SearchableOption } from '@/lib/kyc/option-search';
import { KycHeader, KycTitles, kycLayout, type KycProgress } from './KycScreenParts';

/** Folga entre o fim da lista e a barra do sistema ou o teclado. */
const LIST_END_GAP = 24;

/**
 * Espaço no fim da lista: o teclado aberto ocupa o espaço embaixo dela, que
 * termina nele; fechado, a lista termina acima da barra do sistema.
 */
function listEndSpace(bottomInset: number, keyboardHeight: number) {
  'worklet';
  return Math.max(LIST_END_GAP, bottomInset + LIST_END_GAP - keyboardHeight);
}

interface KycPickerScreenProps {
  progress?: KycProgress;
  onBack?: () => void;
  /** Cabeçalho próprio, no lugar do de etapa do cadastro (passo extra, 52e). */
  header?: ReactNode;
  title: string;
  subtitle?: string;
  searchPlaceholder: string;
  /** Abre com o teclado na busca: listas longas (40n). */
  autoFocusSearch?: boolean;
  options: readonly SearchableOption[];
  selectedKey?: string;
  /** Tocar na opção já escolhe, sem botão de confirmar (como o 42p). */
  onSelect: (key: string) => void;
  /** Busca sem resultado. */
  emptyText: string;
  /** Botão abaixo do texto da lista vazia (a lista que não carregou). */
  emptyAction?: { label: string; onPress: () => void };
}

/**
 * Lista de escolha do cadastro Pix (Figma 40m e 40n, no padrão do 42p):
 * cabeçalho de etapa fixo, título, busca e as opções numa moldura só. Tocar
 * numa opção já escolhe. A lista é virtualizada: Minas Gerais tem 853
 * municípios.
 */
export function KycPickerScreen({
  progress,
  onBack,
  header,
  title,
  subtitle,
  searchPlaceholder,
  autoFocusSearch = false,
  options,
  selectedKey,
  onSelect,
  emptyText,
  emptyAction,
}: KycPickerScreenProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const settledKeyboard = useSettledKeyboardHeight();
  const [query, setQuery] = useState('');
  const listRef = useRef<FlatList<SearchableOption>>(null);
  const searchY = useRef(0);
  const searching = useRef(false);
  useKeyboardOnArrival(autoFocusSearch);

  // Com a primeira letra, a busca sobe para o topo, no lugar do título: os
  // resultados aparecem acima do teclado também em tela baixa.
  useEffect(() => {
    const typed = query !== '';
    if (typed && !searching.current) {
      listRef.current?.scrollToOffset({ offset: searchY.current, animated: true });
    }
    searching.current = typed;
  }, [query]);

  const visible = useMemo(() => filterOptions(options, query), [options, query]);
  const lastIndex = visible.length - 1;

  const renderItem = useCallback<ListRenderItem<SearchableOption>>(
    ({ item, index }) => (
      <PickerRow
        option={item}
        first={index === 0}
        last={index === lastIndex}
        selected={item.key === selectedKey}
        onSelect={onSelect}
      />
    ),
    [lastIndex, selectedKey, onSelect],
  );

  const endSpace = useAnimatedStyle(() => ({
    height: listEndSpace(insets.bottom, keyboardHeight.value),
  }));
  const keyboardSpace = useAnimatedStyle(() => ({ height: keyboardHeight.value }));
  // Depois de cada estilo animado, a posição em que o teclado parou: garante
  // o lugar final quando o Reanimated atrasa (ver o KeyboardHeightProvider).
  const settledEndSpace = { height: listEndSpace(insets.bottom, settledKeyboard) };

  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      {header ?? <KycHeader progress={progress} onBack={onBack} />}
      <FlatList
        ref={listRef}
        style={styles.list}
        data={visible}
        keyExtractor={keyOf}
        renderItem={renderItem}
        extraData={selectedKey}
        ItemSeparatorComponent={PickerDivider}
        // Elemento, não componente: a busca não é recriada a cada letra e não
        // perde o foco.
        ListHeaderComponent={
          <View style={styles.top}>
            <KycTitles title={title} subtitle={subtitle} />
            {/* Na busca, o topo da lista: a mesma distância do cabeçalho que o
                título tem (o espaço de cima da lista é igual ao do título). */}
            <View
              onLayout={(event) => {
                searchY.current = event.nativeEvent.layout.y;
              }}
            >
              <V2TextField
                value={query}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                autoFocus={autoFocusSearch}
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                returnKeyType="search"
                submitBehavior="blurAndSubmit"
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            {emptyText ? <Text style={styles.empty}>{emptyText}</Text> : null}
            {emptyAction ? (
              <Button3D label={emptyAction.label} variant="glass" onPress={emptyAction.onPress} />
            ) : null}
          </View>
        }
        ListFooterComponent={<Animated.View style={[endSpace, settledEndSpace]} />}
        contentContainerStyle={[kycLayout.column, styles.content]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        initialNumToRender={16}
      />
      <Animated.View style={[keyboardSpace, { height: settledKeyboard }]} />
    </View>
  );
}

const keyOf = (option: SearchableOption) => option.key;

interface PickerRowProps {
  option: SearchableOption;
  first: boolean;
  last: boolean;
  selected: boolean;
  onSelect: (key: string) => void;
}

/**
 * Uma opção. A moldura da lista sai das linhas: todas levam as bordas dos
 * lados, a primeira a de cima e a última a de baixo.
 */
const PickerRow = memo(function PickerRow({
  option,
  first,
  last,
  selected,
  onSelect,
}: PickerRowProps) {
  const accent = useAccent();

  return (
    <Pressable
      onPress={() => onSelect(option.key)}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={option.label}
      style={[styles.frame, first && styles.first, last && styles.last]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.row,
            selected && { backgroundColor: accent.alpha(0.06) },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.label}>{option.label}</Text>
          <View
            style={[
              styles.ring,
              selected && { backgroundColor: accent.base, borderColor: accent.base },
            ]}
          >
            {selected ? <V2Icon name="check" size={13} color={V2Colors.onPrimary} /> : null}
          </View>
        </View>
      )}
    </Pressable>
  );
});

/** Divisor entre duas opções, dentro da moldura. */
function PickerDivider() {
  return (
    <View style={styles.frame}>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    // A distância do cabeçalho ao título é a mesma das outras telas.
    paddingTop: 18,
  },
  top: {
    gap: 18,
    marginBottom: 18,
  },
  frame: {
    backgroundColor: V2Colors.surface,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  first: {
    borderTopWidth: 1,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
  },
  last: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  ring: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: withAlpha('#ffffff', 0.3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  emptyBox: {
    gap: 16,
  },
  empty: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.5,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
});
