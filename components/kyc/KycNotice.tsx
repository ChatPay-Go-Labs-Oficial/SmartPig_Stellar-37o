import { StyleSheet, Text, View } from 'react-native';
import { V2Icon, type V2IconName } from '@/components/v2';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

interface KycNoticeProps {
  /**
   * "error": erro ao enviar (42g) e foto que pode ser recusada (41i).
   * "warning": foto abaixo do ideal (41h, 43v). "accent": convite das
   * notificações (42h).
   */
  tone: 'error' | 'warning' | 'accent';
  icon: V2IconName;
  title: string;
  message?: string;
}

/** Aviso em caixa com ícone, no meio do conteúdo das telas do cadastro (42g, 42h, 41h, 41i). */
export function KycNotice({ tone, icon, title, message }: KycNoticeProps) {
  const accent = useAccent();
  const base = tone === 'error' ? V2Colors.error : tone === 'warning' ? V2Colors.warning : null;
  const colors = base
    ? { backgroundColor: withAlpha(base, 0.12), borderColor: withAlpha(base, 0.32) }
    : { backgroundColor: accent.alpha(0.06), borderColor: accent.alpha(0.32) };

  return (
    <View
      style={[styles.box, colors]}
      accessible
      accessibilityRole={base ? 'alert' : undefined}
      accessibilityLabel={message ? `${title}. ${message}` : title}
    >
      <V2Icon
        name={icon}
        size={18}
        color={base ?? accent.light}
        style={styles.icon}
      />
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  icon: {
    marginTop: 0.5,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 14,
    color: V2Colors.text,
  },
  message: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
});
