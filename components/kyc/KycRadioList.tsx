import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ListCard, V2Icon } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

export interface KycRadioOption<K extends string> {
  key: K;
  label: string;
}

interface KycRadioListProps<K extends string> {
  options: readonly KycRadioOption<K>[];
  /** Vazio: nenhuma marcada. */
  selected: K | '';
  onSelect: (key: K) => void;
  /** Rótulo acima da lista, como o dos campos ("Tipo de conta", 42i). */
  label?: string;
  /** O que aparece embaixo da opção marcada (a explicação do "Outro", 42q). */
  renderOpen?: (key: K) => ReactNode;
}

/**
 * Lista de opções de uma escolha só, no cartão da chave Pix (42a): tipo de
 * conta (42i), comprovante de endereço (42m), origem (42n) e finalidade (42q).
 */
export function KycRadioList<K extends string>({
  options,
  selected,
  onSelect,
  label,
  renderOpen,
}: KycRadioListProps<K>) {
  const accent = useAccent();

  const list = (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      <ListCard style={styles.card}>
        {options.map((option) => {
          const active = option.key === selected;
          const open = active && renderOpen ? renderOpen(option.key) : null;
          return (
            <View key={option.key} style={active ? { backgroundColor: accent.alpha(0.06) } : null}>
              <Pressable
                onPress={() => onSelect(option.key)}
                style={({ pressed }) => [
                  styles.row,
                  open ? styles.rowOpen : null,
                  pressed && !active && styles.pressed,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                accessibilityLabel={option.label}
              >
                <Text style={styles.title}>{option.label}</Text>
                <View
                  style={[
                    styles.radio,
                    active
                      ? { backgroundColor: accent.base, borderColor: accent.base }
                      : styles.radioIdle,
                  ]}
                >
                  {active ? <V2Icon name="check" size={13} color={V2Colors.onPrimary} /> : null}
                </View>
              </Pressable>
              {open ? <View style={styles.open}>{open}</View> : null}
            </View>
          );
        })}
      </ListCard>
    </View>
  );

  if (!label) return list;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {list}
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma 42i: 8 entre o rótulo e a lista.
  field: {
    gap: 8,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  // Figma 42a e 42m: raio de 18 e borda de 10%.
  card: {
    borderRadius: 18,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowOpen: {
    paddingBottom: 10,
  },
  pressed: {
    opacity: 0.8,
  },
  title: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderColor: 'rgba(255,255,255,0.3)',
  },
  open: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
});
