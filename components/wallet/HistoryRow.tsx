import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent, type Accent } from '@/hooks/use-accent';
import { useTerms } from '@/hooks/use-terms';
import { V2Icon, type V2IconName } from '@/components/v2';
import type { TermKey } from '@/lib/copy/terms';
import { PAYIN_METHOD_BY_COUNTRY, PAYOUT_METHOD_BY_COUNTRY } from '@/lib/ramp/country';
import {
  formatHistoryDate,
  isIncoming,
  isPositiveHistoryAmount,
  type HistoryItem,
  type HistoryKind,
  type HistoryStatus,
} from '@/lib/wallet/history';
import { formatUsdV2, truncateDecimalString } from '@/lib/utils/format';

/** Depósito e saque têm o título pela forma do país (textos em `ramp`). */
const TITLE_KEY: Partial<Record<HistoryKind, TermKey>> = {
  'vault-deposit': 'history.deposit',
  'vault-withdrawal': 'history.withdrawal',
  'transfer-sent': 'history.sent',
  'transfer-received': 'history.received',
  'gift-sent': 'history.gift.sent',
  'gift-received': 'history.gift.received',
};

const ICON: Record<HistoryKind, V2IconName> = {
  'vault-deposit': 'piggy',
  'vault-withdrawal': 'piggy',
  'ramp-deposit': 'pix',
  'ramp-withdrawal': 'pix',
  'transfer-sent': 'arrow-up',
  'transfer-received': 'arrow-down',
  'gift-sent': 'gift',
  'gift-received': 'gift',
};

/** Situações das outras movimentações, em `wallet.history.status`. */
const STATUS_KEY = {
  pending: 'history.status.pending',
  failed: 'history.status.failed',
  refunded: 'history.status.refunded',
  expired: 'history.status.expired',
} as const satisfies Partial<Record<HistoryStatus, string>>;

type RampStatusKey =
  | 'history.processing'
  | 'history.waiting'
  | 'history.unconfirmed'
  | 'history.failed'
  | 'history.refunded';

/** Situações do depósito e do saque, em `ramp.history`. */
const RAMP_STATUS_KEY: Partial<Record<HistoryStatus, RampStatusKey>> = {
  processing: 'history.processing',
  waiting: 'history.waiting',
  unconfirmed: 'history.unconfirmed',
  failed: 'history.failed',
  refunded: 'history.refunded',
};

const IN_PROGRESS: readonly HistoryStatus[] = ['pending', 'processing', 'waiting', 'unconfirmed'];

/** Em andamento na cor do app; vermelho só para a falha (regra das cores). */
function statusColor(status: HistoryStatus, accent: Accent): string {
  if (IN_PROGRESS.includes(status)) return accent.light;
  if (status === 'failed') return V2Colors.error;
  return V2Colors.textTertiary;
}

function isRamp(kind: HistoryKind): boolean {
  return kind === 'ramp-deposit' || kind === 'ramp-withdrawal';
}

function iconColors(item: HistoryItem, accent: Accent) {
  // Guardar no porquinho é o gesto principal do app: ícone cheio no destaque.
  if (item.kind === 'vault-deposit') return { bg: accent.base, fg: V2Colors.onPrimary };
  if (item.kind === 'vault-withdrawal') return { bg: accent.alpha(0.14), fg: accent.base };
  if (isRamp(item.kind)) {
    // Fora do Brasil, o banco em branco sobre o mesmo fundo do Pix (25j).
    return item.country && item.country !== 'BR'
      ? { bg: 'rgba(77,163,255,0.12)', fg: V2Colors.text }
      : { bg: 'rgba(77,163,255,0.14)', fg: '#4da3ff' };
  }
  return { bg: V2Colors.chip, fg: V2Colors.text };
}

/** O que não aconteceu (falhou, devolvido, expirado): o valor sai do verde e do vermelho. */
const DID_NOT_HAPPEN: readonly HistoryStatus[] = ['failed', 'refunded', 'expired'];

function amountColor(item: HistoryItem, accent: Accent): string {
  if (DID_NOT_HAPPEN.includes(item.status)) return V2Colors.textTertiary;
  // Movimento entre carteira e porquinho não é ganho nem perda: fica no destaque.
  if (item.kind === 'vault-deposit' || item.kind === 'vault-withdrawal') return accent.light;
  return isIncoming(item.kind) ? V2Colors.success : V2Colors.error;
}

interface HistoryRowProps {
  item: HistoryItem;
  vaultName?: string;
  /** Depósito e saque: abre o acompanhamento (25k). */
  onPress?: (item: HistoryItem) => void;
  /** Só a situação na segunda linha, sem a data (53d). */
  statusOnly?: boolean;
}

/** Movimentação do Histórico (Figma 25a, 25i e 25j). */
function HistoryRowView({ item, vaultName, onPress, statusOnly }: HistoryRowProps) {
  const accent = useAccent();
  const { t, isPro } = useTerms();
  const { t: tRamp } = useTranslation('ramp');
  const { t: tw } = useTranslation('wallet');

  const sign = isPositiveHistoryAmount(item.kind) ? '+' : '-';
  const amount = isPro
    ? `${sign}${truncateDecimalString(item.amount.toFixed(7), 2)} ${item.assetCode}`
    : `${sign}${formatUsdV2(item.amount)}`;

  const date = formatHistoryDate(item.createdAt);
  const isTransfer = item.kind === 'transfer-sent' || item.kind === 'transfer-received';
  const subtitleParts = [
    vaultName,
    // Endereço e hash só dizem algo a quem reconhece um endereço Stellar.
    isPro && isTransfer && item.counterparty
      ? `${item.counterparty.slice(0, 6)}…${item.counterparty.slice(-6)}`
      : undefined,
    date,
  ].filter(Boolean);
  const ramp = isRamp(item.kind);
  const rampStatusKey = ramp ? RAMP_STATUS_KEY[item.status] : undefined;
  const statusKey = item.status in STATUS_KEY ? STATUS_KEY[item.status as keyof typeof STATUS_KEY] : undefined;
  const statusLabel = rampStatusKey
    ? tRamp(rampStatusKey)
    : ramp || !statusKey
      ? undefined
      : tw(statusKey);
  const icon = iconColors(item, accent);
  const country = item.country ?? 'BR';
  const iconName: V2IconName = ramp && country !== 'BR' ? 'landmark' : ICON[item.kind];

  let title: string;
  if (ramp) {
    const deposit = item.kind === 'ramp-deposit';
    const method = deposit ? PAYIN_METHOD_BY_COUNTRY[country] : PAYOUT_METHOD_BY_COUNTRY[country];
    const key = deposit ? (isPro ? 'history.depositPro' : 'history.deposit') : isPro ? 'history.withdrawPro' : 'history.withdraw';
    // A chave sem sufixo é a do Pix.
    title = tRamp(key, { context: method === 'pix' ? undefined : method });
  } else {
    const key = TITLE_KEY[item.kind];
    title = key ? t(key) : '';
  }

  const content = (
    <>
      <View style={[styles.iconBox, { backgroundColor: icon.bg }]}>
        <V2Icon name={iconName} size={19} color={icon.fg} />
      </View>

      <View style={styles.texts}>
        <View style={[styles.line, styles.lineTop]}>
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
          <Text
            style={[styles.amount, { color: amountColor(item, accent) }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >{amount}</Text>
        </View>
        <View style={styles.line}>
          {statusOnly ? null : (
            <Text style={styles.subtitle} numberOfLines={1}>{subtitleParts.join(' · ')}</Text>
          )}
          {statusLabel && (
            <Text style={[styles.status, { color: statusColor(item.status, accent) }]}>{statusLabel}</Text>
          )}
        </View>
        {isPro && isTransfer && item.hash && (
          <Text style={styles.hash} numberOfLines={1}>
            Tx {item.hash.slice(0, 8)}…{item.hash.slice(-6)}
          </Text>
        )}
      </View>
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={[title, amount, statusLabel].filter(Boolean).join(', ')}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  // Com o título em duas linhas, o valor fica alinhado ao topo.
  lineTop: {
    alignItems: 'flex-start',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    letterSpacing: -0.145,
    color: V2Colors.text,
  },
  amount: {
    flexShrink: 1,
    maxWidth: '55%',
    textAlign: 'right',
    fontFamily: V2Font.extraBold,
    fontSize: 14.5,
    letterSpacing: -0.145,
  },
  subtitle: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 12,
    color: V2Colors.textTertiary,
  },
  pressed: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  // 25j: semibold 12, altura de linha 15.
  status: {
    fontFamily: V2Font.semiBold,
    fontSize: 12,
    lineHeight: 15,
  },
  hash: {
    fontFamily: V2Font.medium,
    fontSize: 11.5,
    color: V2Colors.textTertiary,
  },
});

/** Memoizado: a tela re-renderiza ao abrir modais; a linha só muda com os dados. */
export const HistoryRow = memo(HistoryRowView);
