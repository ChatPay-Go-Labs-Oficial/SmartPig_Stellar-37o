import { Pressable, StyleSheet, Text } from 'react-native';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

interface SheetLinkProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Texto na cor de destaque, quando o Figma pede (ex.: "Trocar de país?"). */
  accent?: boolean;
}

/** Ação secundária em texto, sob o botão de um sheet (Figma "link": "Cancelar"). */
export function SheetLink({ label, onPress, disabled = false, accent = false }: SheetLinkProps) {
  const accentColors = useAccent();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.link, (pressed || disabled) && styles.dimmed]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      hitSlop={8}
    >
      <Text style={[styles.label, accent && { color: accentColors.base }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  dimmed: {
    opacity: 0.5,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
});
