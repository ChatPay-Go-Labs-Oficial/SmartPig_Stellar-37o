import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import type { KycCountry } from '@/lib/kyc/country';
import { isAddressProofType, isFundsSource, isPurpose } from '@/lib/kyc/proofs';
import type { RfiField, RfiOption, RfiRequest, RfiSection } from '@/lib/kyc/rfi';

/**
 * Textos do pedido de informação (Figma 43g, 43h e 43i). O comprovante de
 * endereço e a profissão com o texto do Figma; o resto como a BlindPay
 * escreve, em inglês (decisão do Matheus, 07/12/2026).
 */
export function useRfiTexts(country: KycCountry) {
  const { t } = useKycTranslation(country);

  const sectionTitle = useCallback(
    (section: RfiSection) =>
      section.known ? t(`rfi.sections.${section.known}.title` as const) : section.title,
    [t],
  );
  /** O resumo da lista da Sua verificação (43g). */
  const sectionSummary = useCallback(
    (section: RfiSection) =>
      section.known ? t(`rfi.sections.${section.known}.summary` as const) : section.description,
    [t],
  );
  const sectionDescription = useCallback(
    (section: RfiSection) =>
      section.known
        ? t(`rfi.sections.${section.known}.description` as const)
        : section.description,
    [t],
  );
  const fieldLabel = useCallback(
    (field: RfiField) => (field.known ? t(`rfi.fields.${field.known}` as const) : field.label),
    [t],
  );
  const optionLabel = useCallback(
    (option: RfiOption) => {
      const { value } = option;
      // Fora do campo que o app conhece, como a BlindPay manda.
      if (!option.known) return option.label;
      if (value === 'UTILITY_BILL') return t('rfi.addressTypes.UTILITY_BILL');
      if (isAddressProofType(value)) return t(`proofs.addressTypes.${value}` as const);
      if (isFundsSource(value)) return t(`proofs.fundsSources.${value}` as const);
      if (isPurpose(value)) return t(`proofs.purposes.${value}` as const);
      return option.label;
    },
    [t],
  );

  return { sectionTitle, sectionSummary, sectionDescription, fieldLabel, optionLabel };
}

/**
 * "Informações solicitadas" na Sua verificação: com depósitos e saques
 * suspensos, cada item com o ponto e o resumo (43g); com eles ativos, só os
 * títulos (43i).
 */
export function RfiRequestList({
  request,
  detailed,
  country,
}: {
  request: RfiRequest;
  detailed: boolean;
  country: KycCountry;
}) {
  const { t } = useKycTranslation(country);
  const texts = useRfiTexts(country);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{t('status.info.requested')}</Text>
      {request.sections.map((section, index) => {
        const title = texts.sectionTitle(section);
        const summary = detailed ? texts.sectionSummary(section) : '';
        return (
          <View key={`${index}-${title}`} style={styles.item}>
            {detailed ? <View style={styles.dot} /> : null}
            <View style={styles.texts}>
              <Text style={styles.title}>{title}</Text>
              {summary ? <Text style={styles.summary}>{summary}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  cardTitle: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  // 43g: ponto amarelo de 8, a 10 do texto, no meio do item.
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: V2Colors.warning,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  summary: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 17,
    color: V2Colors.textSecondary,
  },
});
