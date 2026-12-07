import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { V2Checkbox } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';

interface KycChecklistProps {
  items: readonly string[];
  checked: readonly boolean[];
  onToggle: (index: number) => void;
}

/**
 * Itens para marcar das conferências (Figma 41d, 41k, 41l): cartão com uma
 * linha por item. Todos começam desmarcados e cada toque alterna.
 */
export function KycChecklist({ items, checked, onToggle }: KycChecklistProps) {
  return (
    <View style={styles.card}>
      {items.map((label, index) => (
        <Fragment key={label}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <V2Checkbox
            checked={checked[index] ?? false}
            onChange={() => onToggle(index)}
            label={label}
            style={styles.row}
            labelStyle={styles.label}
          />
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.3,
    color: V2Colors.text,
  },
});
