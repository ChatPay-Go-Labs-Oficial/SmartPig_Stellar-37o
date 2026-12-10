import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';
import { Button3D, V2Icon, V2Spinner, type V2IconName } from '@/components/v2';
import { V2Colors, V2Font, V2Radius, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

// Peças das telas do Depositar (Figma "Depositar", 50a a 50t3).

/** Quanto tempo o "Copiado!" fica à vista. */
const COPIED_MS = 2500;

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  async function copy(key: string, value: string) {
    await Clipboard.setStringAsync(value);
    setCopied(key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), COPIED_MS);
  }
  return { copied, copy };
}

// ─── Situação (50o a 50t3) ───────────────────────────────────────────────────

/**
 * Cor do selo pela regra das situações: a do app em andamento, verde quando
 * deu certo, amarelo quando nada se perdeu mas não andou, vermelho quando
 * precisa de ação ou do atendimento.
 */
export type StatusTone = 'accent' | 'success' | 'warning' | 'error';

interface DepositStatusProps {
  tone: StatusTone;
  icon: V2IconName;
  title: string;
  caption: string;
  action?: { label: string; onPress: () => void; variant?: 'primary' | 'glass'; icon?: V2IconName };
}

export function DepositStatus({ tone, icon, title, caption, action }: DepositStatusProps) {
  const accent = useAccent();
  const color =
    tone === 'accent'
      ? accent.base
      : tone === 'success'
        ? V2Colors.success
        : tone === 'warning'
          ? V2Colors.warning
          : V2Colors.error;
  const iconColor = tone === 'accent' ? accent.light : color;
  return (
    <View style={styles.statusWrap}>
      <View style={styles.status} accessibilityLiveRegion="polite">
        <View
          style={[
            styles.badge,
            { backgroundColor: withAlpha(color, 0.14), borderColor: withAlpha(color, 0.32) },
          ]}
        >
          <V2Icon name={icon} size={32} color={iconColor} />
        </View>
        <Text style={styles.statusTitle}>{title}</Text>
        <Text style={styles.statusCaption}>{caption}</Text>
      </View>
      {action ? (
        <Button3D
          label={action.label}
          onPress={action.onPress}
          variant={action.variant ?? 'primary'}
          icon={action.icon}
        />
      ) : null}
    </View>
  );
}

// ─── Esperando o pagamento ───────────────────────────────────────────────────

/** "Esperando o pagamento. Pode fechar…": o giro pequeno e a frase. */
export function WaitingLine({ text }: { text: string }) {
  return (
    <View style={styles.waiting} accessibilityLiveRegion="polite">
      <V2Spinner size={14} />
      <Text style={styles.waitingText}>{text}</Text>
    </View>
  );
}

// ─── Pix (50j, 50j2) ─────────────────────────────────────────────────────────

/** O QR desenhado no aparelho a partir do copia e cola, o código e o copiar. */
export function PixPayment({ pixCode }: { pixCode: string }) {
  const { t } = useTranslation('ramp');
  const { copied, copy } = useCopy();
  const done = copied === 'pix';
  return (
    <View style={styles.pix}>
      <View style={styles.qrBox} accessible accessibilityRole="image" accessibilityLabel={t('deposit.pay.qrLabel')}>
        <QRCode value={pixCode} size={150} backgroundColor="#ffffff" color="#000000" ecl="M" quietZone={0} />
      </View>
      <Text style={styles.qrAlternative}>{t('deposit.pay.qrAlternative')}</Text>
      {/* O código no Figma: duas linhas e reticências; o botão copia inteiro. */}
      <View style={styles.codeBox}>
        <Text style={styles.code} numberOfLines={2} ellipsizeMode="tail" selectable>
          {pixCode}
        </Text>
      </View>
      {done ? (
        <View style={styles.copied} accessibilityLiveRegion="polite">
          <V2Icon name="check" size={18} color={V2Colors.success} />
          <Text style={styles.copiedText}>{t('deposit.pay.copied')}</Text>
        </View>
      ) : (
        <Button3D
          label={t('deposit.pay.copyPix')}
          onPress={() => void copy('pix', pixCode)}
          variant="glass"
          icon="copy"
        />
      )}
    </View>
  );
}

// ─── Linhas com copiar (50k, 50l, 50m) ───────────────────────────────────────

export interface CopyRow {
  key: string;
  label: string;
  value: string;
  /** Sem ele, a linha não tem o botão de copiar (o banco do PSE). */
  copyValue?: string;
  /** Valor menor, para o que só se confere (banco e favorecido, 50k2). */
  small?: boolean;
}

/** Os dados da transferência numa moldura, cada um com o seu copiar. */
export function CopyRows({ rows }: { rows: readonly CopyRow[] }) {
  const { t } = useTranslation('ramp');
  const { copied, copy } = useCopy();
  return (
    <View style={styles.rows}>
      {rows.map((row, i) => {
        const done = copied === row.key;
        return (
          <View key={row.key}>
            {i > 0 && <View style={styles.divider} />}
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Text style={styles.rowLabel}>{row.label}</Text>
                <Text style={[styles.rowValue, row.small && styles.rowValueSmall]} selectable>
                  {row.value}
                </Text>
              </View>
              {row.copyValue ? (
                <Pressable
                  onPress={() => void copy(row.key, row.copyValue!)}
                  style={({ pressed }) => [styles.copyIcon, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={done ? t('deposit.pay.copied') : t('deposit.pay.copyField', { field: row.label })}
                  hitSlop={6}
                >
                  <V2Icon
                    name={done ? 'check' : 'copy'}
                    size={16}
                    color={done ? V2Colors.success : V2Colors.textSecondary}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Formatos das contas ─────────────────────────────────────────────────────

/** CLABE em blocos, como no Figma: "646 180 15812345678 9". */
export function formatClabe(clabe: string): string {
  const d = clabe.replace(/\D/g, '');
  if (d.length !== 18) return clabe;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 17)} ${d.slice(17)}`;
}

/** CBU ou CVU em dois blocos: "00000031 00012345678901". Alias fica como veio. */
export function formatArAccount(account: string): string {
  const d = account.replace(/\s/g, '');
  return /^\d{22}$/.test(d) ? `${d.slice(0, 8)} ${d.slice(8)}` : account;
}

const styles = StyleSheet.create({
  statusWrap: {
    gap: 4,
  },
  status: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 22,
  },
  badge: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    textAlign: 'center',
    fontFamily: V2Font.black,
    fontSize: 20,
    letterSpacing: -0.4,
    color: V2Colors.onPrimary,
  },
  statusCaption: {
    textAlign: 'center',
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 21,
    color: V2Colors.textSecondary,
  },
  waiting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  waitingText: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 17,
    color: V2Colors.textTertiary,
  },
  pix: {
    gap: 12,
    alignItems: 'stretch',
  },
  qrBox: {
    alignSelf: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#ffffff',
  },
  qrAlternative: {
    textAlign: 'center',
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  codeBox: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: V2Radius.key,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  code: {
    fontFamily: 'monospace',
    fontSize: 11.5,
    lineHeight: 17,
    color: V2Colors.textSecondary,
  },
  copied: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: V2Radius.key,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.success, 0.32),
    backgroundColor: withAlpha(V2Colors.success, 0.14),
  },
  copiedText: {
    fontFamily: V2Font.bold,
    fontSize: 16,
    color: V2Colors.success,
  },
  rows: {
    borderRadius: V2Radius.key,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowText: {
    flex: 1,
    gap: 3,
  },
  rowLabel: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  rowValue: {
    fontFamily: V2Font.black,
    fontSize: 17,
    color: V2Colors.onPrimary,
  },
  rowValueSmall: {
    fontSize: 15,
  },
  copyIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: V2Colors.chip,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
  },
  pressed: {
    opacity: 0.6,
  },
});
