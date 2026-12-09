import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

/** Uma forma na comparação. */
export interface RouteColumn {
  partner: string;
  /** Valor, câmbio e taxa; sem eles, a forma pede o passo extra (52b). */
  quote: { amount: string; rate: string; fee: string } | null;
  limits: string;
  /** Sem prazo na configuração, a linha do prazo não aparece. */
  arrival: string | null;
  /** O cadastro que a forma pede já está feito. */
  kycDone: boolean;
}

interface RouteCompareProps {
  /** "Você paga" no depósito, "Você recebe" no saque. */
  amountLabel: string;
  current: RouteColumn;
  other: RouteColumn;
}

/*
 * As colunas seguem o Figma (80, 112 e o resto, com 8 entre elas e 14 nas
 * bordas) em proporção, para caber em qualquer largura. A célula juntada da
 * 52b começa onde começa a coluna da outra forma.
 */
const LABEL = 80;
const CURRENT = 112;
const OTHER = 111;

/** A comparação lado a lado das duas formas (Figma 52a, 52a2 e 52b). */
export function RouteCompare({ amountLabel, current, other }: RouteCompareProps) {
  const { t } = useTranslation('ramp');
  const accent = useAccent();
  const pending = other.quote === null;

  const row = (key: string, label: string, a: string, b: string, strong = false) => (
    <View key={key} style={[styles.row, styles.border]}>
      <Text style={[styles.label, styles.labelCol]}>{label}</Text>
      <Text style={[strong ? styles.strong : styles.value, styles.currentCol]}>{a}</Text>
      <Text style={[strong ? styles.strong : styles.value, styles.otherCol]}>{b}</Text>
    </View>
  );

  const quoteRows: [string, string, string, string, boolean][] = [
    ['amount', amountLabel, current.quote?.amount ?? '', other.quote?.amount ?? '', true],
    ['rate', t('deposit.fees.rate'), current.quote?.rate ?? '', other.quote?.rate ?? '', false],
    ['fee', t('deposit.fees.providerFee'), current.quote?.fee ?? '', other.quote?.fee ?? '', false],
  ];

  return (
    <View style={styles.table}>
      <View style={styles.row}>
        <View style={styles.labelCol} />
        <View style={[styles.inUse, styles.currentCol]}>
          <V2Icon name="check" size={13} color={accent.light} />
          <Text style={[styles.head, { color: accent.light }]}>{t('compare.inUse')}</Text>
        </View>
        <Text style={[styles.head, styles.otherHead, styles.otherCol]}>{t('compare.other')}</Text>
      </View>
      {row('partner', t('compare.partner'), current.partner, other.partner)}
      {pending ? (
        <View style={[styles.merged, styles.border]}>
          <View style={styles.mergedLeft}>
            {quoteRows.map(([key, label, a, , strong], i) => (
              <View key={key} style={[styles.mergedRow, i > 0 && styles.border]}>
                <Text style={[styles.label, styles.labelCol]}>{label}</Text>
                <Text style={[strong ? styles.strong : styles.value, styles.currentCol]}>{a}</Text>
              </View>
            ))}
          </View>
          <View style={styles.mergedCell}>
            <Text style={styles.later}>{t('compare.afterExtraStep')}</Text>
          </View>
        </View>
      ) : (
        quoteRows.map(([key, label, a, b, strong]) => row(key, label, a, b, strong))
      )}
      {row('limits', t('compare.limits'), current.limits, other.limits)}
      {current.arrival && other.arrival
        ? row('arrival', t('deposit.fees.time'), current.arrival, other.arrival)
        : null}
      {row(
        'kyc',
        t('compare.kyc'),
        current.kycDone ? t('compare.kycDone') : t('compare.kycPending'),
        other.kycDone ? t('compare.kycDone') : t('compare.kycPending'),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    borderRadius: V2Radius.key,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  border: {
    borderTopWidth: 1,
    borderTopColor: V2Colors.divider,
  },
  labelCol: {
    flexGrow: LABEL,
    flexShrink: 1,
    flexBasis: 0,
  },
  currentCol: {
    flexGrow: CURRENT,
    flexShrink: 1,
    flexBasis: 0,
  },
  otherCol: {
    flexGrow: OTHER,
    flexShrink: 1,
    flexBasis: 0,
  },
  inUse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  head: {
    fontFamily: V2Font.bold,
    fontSize: 12.5,
    lineHeight: 16,
  },
  otherHead: {
    color: V2Colors.textTertiary,
  },
  label: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 16,
    color: V2Colors.textSecondary,
  },
  value: {
    fontFamily: V2Font.semiBold,
    fontSize: 13,
    lineHeight: 17,
    color: V2Colors.text,
  },
  strong: {
    fontFamily: V2Font.black,
    fontSize: 14.5,
    lineHeight: 19,
    color: V2Colors.text,
  },
  // 52b: as três linhas da forma em uso à esquerda e uma célula só à direita.
  // As bases (14 + 8 e 8 + 14) e os pesos mantêm as colunas das outras linhas.
  merged: {
    flexDirection: 'row',
  },
  mergedLeft: {
    flexGrow: LABEL + CURRENT,
    flexShrink: 1,
    flexBasis: 22,
  },
  mergedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingLeft: 14,
    paddingVertical: 11,
  },
  mergedCell: {
    flexGrow: OTHER,
    flexShrink: 1,
    flexBasis: 22,
    justifyContent: 'center',
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 11,
  },
  later: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 16,
    color: V2Colors.textTertiary,
  },
});
