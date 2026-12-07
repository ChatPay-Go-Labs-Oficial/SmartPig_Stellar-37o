import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

export type KycTimelineState = 'done' | 'current' | 'next' | 'failed';

/**
 * Andamento do cadastro (Figma "andamento"): Enviado, Em análise e Resultado.
 * Na tela do envio (42d) com letra maior; na Sua verificação (43a), `compact`.
 */
export function KycTimeline({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return <View style={[styles.timeline, compact && styles.timelineCompact]}>{children}</View>;
}

/** Passo do andamento: feito (verde), em curso (cor do app), por vir ou não aprovado (43e). */
export function KycTimelineStep({
  state,
  title,
  status,
  last,
  compact,
}: {
  state: KycTimelineState;
  title: string;
  /** Sem ele, só o título. */
  status?: string;
  last?: boolean;
  compact?: boolean;
}) {
  const accent = useAccent();

  return (
    <View
      style={styles.step}
      accessible
      accessibilityLabel={status ? `${title}. ${status}` : title}
    >
      <View style={styles.marker}>
        {state === 'done' ? (
          <View style={[styles.dot, styles.dotDone]}>
            <V2Icon name="check" size={13} color={V2Colors.background} />
          </View>
        ) : state === 'failed' ? (
          <View style={[styles.dot, styles.dotFailed]}>
            <V2Icon name="x" size={13} color={V2Colors.background} />
          </View>
        ) : state === 'current' ? (
          <View
            style={[
              styles.dot,
              styles.dotCurrent,
              { backgroundColor: accent.alpha(0.14), borderColor: accent.base },
            ]}
          >
            <View style={[styles.dotCenter, { backgroundColor: accent.base }]} />
          </View>
        ) : (
          <View style={[styles.dot, styles.dotNext]} />
        )}
        {last ? null : (
          <View
            style={[
              styles.line,
              compact && styles.lineCompact,
              state === 'done' ? styles.lineDone : styles.lineIdle,
            ]}
          />
        )}
      </View>
      <View style={styles.texts}>
        <Text
          style={[styles.title, compact && styles.titleCompact, state === 'next' && styles.muted]}
        >
          {title}
        </Text>
        {status ? (
          <Text style={[styles.status, compact && styles.statusCompact]}>{status}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timeline: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: V2Colors.surface,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  // 43a: 14 em cima e embaixo, 16 dos lados.
  timelineCompact: {
    paddingVertical: 14,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  marker: {
    alignItems: 'center',
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: V2Colors.success,
  },
  dotCurrent: {
    borderWidth: 2,
  },
  dotFailed: {
    backgroundColor: V2Colors.error,
  },
  dotCenter: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotNext: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  line: {
    width: 2,
    height: 24,
  },
  lineCompact: {
    height: 20,
  },
  lineDone: {
    backgroundColor: V2Colors.success,
  },
  lineIdle: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  texts: {
    flex: 1,
    gap: 2,
    paddingTop: 1,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  titleCompact: {
    fontSize: 14.5,
  },
  muted: {
    color: V2Colors.textSecondary,
  },
  status: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  statusCompact: {
    fontSize: 12.5,
  },
});
