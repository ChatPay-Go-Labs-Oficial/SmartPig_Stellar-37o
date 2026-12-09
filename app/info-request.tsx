import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { KycFileField } from '@/components/kyc/KycFileField';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { useRfiTexts } from '@/components/kyc/KycRfiParts';
import { KycScreen, revealBlock } from '@/components/kyc/KycScreen';
import { kycLayout } from '@/components/kyc/KycScreenParts';
import {
  Button3D,
  StepHeader,
  V2Dialog,
  V2SelectField,
  V2Sheet,
  V2Spinner,
  V2TextField,
} from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { KeyboardHeightProvider } from '@/hooks/use-keyboard-height';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useKycSituation } from '@/hooks/use-kyc-situation';
import { submitRfi } from '@/lib/api/blindpay';
import type { KycCountry } from '@/lib/kyc/country';
import {
  parseRfi,
  rfiComplete,
  rfiFields,
  rfiFormatErrors,
  rfiResponses,
  RFI_MAX_FILES,
  type RfiAnswers,
  type RfiField,
  type RfiRequest,
} from '@/lib/kyc/rfi';
import { formatKycDay } from '@/lib/kyc/situation';
import { blindpayKeys, useKycRfi } from '@/lib/queries/blindpay.queries';
import { kycNoticeKey, useKycNoticeStore } from '@/lib/stores/kyc-notice.store';

type FieldError = 'format' | 'invalid';

/** Fecha a resposta: de volta para onde a pessoa estava, ou às abas. */
function leave() {
  if (router.canGoBack()) router.back();
  else router.dismissTo('/(tabs)');
}

/**
 * Responder ao pedido de informação (Figma 43h): as seções que a BlindPay
 * pediu, cada uma com os campos dela (lista, texto, foto ou PDF), e o envio
 * de tudo de uma vez. Aberta pela Sua verificação ("Responder") e pelo
 * Depositar e Sacar ("Enviar informações").
 *
 * O pedido é lido de novo ao abrir (o da situação pode ter ficado para trás).
 * Enviado, a Sua verificação mostra as respostas em análise (43u).
 *
 * Fora do Figma: a lista de opções num sheet, o aviso de resposta fora do
 * formato, a falha no envio e o pedido que fechou no meio.
 */
export default function InfoRequestScreen() {
  return (
    <KeyboardHeightProvider>
      <InfoRequestContent />
    </KeyboardHeightProvider>
  );
}

function InfoRequestContent() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { situation, country, accountId } = useKycSituation();
  const { t } = useKycTranslation(country);
  const texts = useRfiTexts(country);
  const fresh = useKycRfi(accountId, country);

  // O pedido lido agora; até ele chegar (ou se a leitura falhar), o da
  // situação. Fica guardado na tela: o que a pessoa preencheu não some se a
  // situação mudar no meio.
  const situationRequest = situation.kind === 'info' ? situation.request : null;
  const freshRequest =
    fresh.data === undefined ? undefined : (fresh.data && parseRfi(fresh.data)) || null;
  const current =
    freshRequest !== undefined
      ? freshRequest?.status === 'pending'
        ? freshRequest
        : null
      : situationRequest;
  const [request, setRequest] = useState<RfiRequest | null>(null);
  const [answers, setAnswers] = useState<RfiAnswers>({});
  useEffect(() => {
    if (!current || request) return;
    setRequest(current);
    // O tipo do comprovante já vem marcado, como no Figma (43h, e o 42m da
    // Colômbia). As listas que o app não conhece ficam sem escolha: a
    // resposta ao compliance é da pessoa.
    const initial: RfiAnswers = {};
    for (const field of rfiFields(current)) {
      if (field.known !== 'addressProofType' || field.options.length === 0) continue;
      const bill = field.options.find((option) => option.value === 'UTILITY_BILL');
      initial[field.key] = (bill ?? field.options[0]).value;
    }
    setAnswers((answered) => ({ ...initial, ...answered }));
  }, [current, request]);
  // Nenhum pedido aberto (já respondido, encerrado ou aberto por um link velho).
  const settled = freshRequest !== undefined || fresh.isError || situation.kind === 'error';
  const missing = !request && !current && settled;

  const [fileNames, setFileNames] = useState<Record<string, string[]>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [picking, setPicking] = useState<RfiField | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [closed, setClosed] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Depois do envio, a tela leva a pessoa ao primeiro campo com aviso, que
  // pode estar acima, fora da vista (ela está no fim, junto do botão).
  const scrollRef = useRef<ScrollView>(null);
  const fieldRefs = useRef<Record<string, View | null>>({});
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    },
    [],
  );

  function showErrors(next: Record<string, FieldError>) {
    setErrors(next);
    const first = request ? rfiFields(request).find((field) => next[field.key]) : undefined;
    if (!first) return;
    if (revealTimer.current) clearTimeout(revealTimer.current);
    // Espera o aviso aparecer: a altura do campo muda com ele.
    revealTimer.current = setTimeout(() => {
      revealTimer.current = null;
      revealBlock(scrollRef.current, fieldRefs.current[first.key] ?? null);
    }, 120);
  }

  const busy = submitting || Object.values(uploading).some(Boolean);
  useHoldBack(busy);

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function answer(key: string, value: string | string[]) {
    setAnswers((current) => ({ ...current, [key]: value }));
    clearError(key);
  }

  function attach(field: RfiField, index: number, url: string, name: string) {
    if (!field.multiple) {
      answer(field.key, url);
      setFileNames((current) => ({ ...current, [field.key]: [name] }));
      return;
    }
    // Pelo estado mais novo: dois envios do mesmo campo podem terminar juntos.
    setAnswers((current) => {
      const previous = current[field.key];
      const urls = Array.isArray(previous) ? [...previous] : [];
      urls[index] = url;
      return { ...current, [field.key]: urls };
    });
    clearError(field.key);
    setFileNames((current) => {
      const names = [...(current[field.key] ?? [])];
      names[index] = name;
      return { ...current, [field.key]: names };
    });
  }

  async function send() {
    if (!request || busy || !accountId) return;
    Keyboard.dismiss();
    const wrong = rfiFormatErrors(request, answers);
    if (wrong.length > 0) {
      showErrors(Object.fromEntries(wrong.map((key) => [key, 'format' as const])));
      return;
    }
    setSubmitting(true);
    try {
      await submitRfi({ userId: accountId, country, responses: rfiResponses(request, answers) });
      useKycNoticeStore
        .getState()
        .markAnswered(kycNoticeKey(accountId, country), new Date().toISOString());
      void queryClient.invalidateQueries({ queryKey: blindpayKeys.kycStatus(accountId) });
      if (!mounted.current) return;
      // As respostas em análise (43u), na Sua verificação.
      router.dismissTo('/verification');
    } catch (err: any) {
      if (!mounted.current) return;
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (data?.code === 'RFI_INVALID' && data.fields && typeof data.fields === 'object') {
        const keys = Object.keys(data.fields);
        showErrors(Object.fromEntries(keys.map((key) => [key, 'invalid' as const])));
        if (keys.length === 0) setFailed(true);
      } else if (data?.code === 'RFI_NOT_PENDING' || data?.code === 'RFI_NOT_FOUND' || status === 404) {
        void queryClient.invalidateQueries({ queryKey: blindpayKeys.kycStatus(accountId) });
        setClosed(true);
      } else {
        setFailed(true);
      }
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  }

  function seeSituation() {
    setClosed(false);
    router.dismissTo('/verification');
  }

  const date = request?.expiresAt ? formatKycDay(request.expiresAt) : null;
  const header = (
    <View style={[kycLayout.column, { paddingTop: insets.top + 4 }]}>
      {/* 43h: só o voltar, sem a barra. */}
      <StepHeader
        label={date ? t('rfi.header', { date }) : t('rfi.headerNoDate')}
        hideTrack
        onBack={() => {
          Keyboard.dismiss();
          if (!busy) leave();
        }}
      />
    </View>
  );

  if (!request) {
    return (
      <View style={kycLayout.screen}>
        {header}
        <View style={styles.loading}>{missing ? null : <V2Spinner size={28} />}</View>
        <ClosedDialog
          visible={missing}
          country={country}
          onSee={seeSituation}
          onClose={leave}
        />
      </View>
    );
  }

  const complete = rfiComplete(request, answers);

  return (
    <KycScreen
      header={header}
      scrollRef={scrollRef}
      title={t('rfi.title')}
      subtitle={t('rfi.subtitle')}
      footer={
        <Button3D
          label={t('rfi.submit')}
          onPress={() => void send()}
          disabled={!complete || Object.values(uploading).some(Boolean)}
          loading={submitting}
          loadingLabel={t('rfi.sending')}
        />
      }
    >
      {request.sections.map((section, sectionIndex) => {
        const description = texts.sectionDescription(section);
        return (
          <View key={`${sectionIndex}-${section.title}`} style={styles.section}>
            <View style={styles.sectionTexts}>
              <Text style={styles.sectionTitle}>{texts.sectionTitle(section)}</Text>
              {description ? <Text style={styles.sectionDescription}>{description}</Text> : null}
            </View>
            {section.fields.map((field) => {
              const label = texts.fieldLabel(field);
              const error = errors[field.key]
                ? errors[field.key] === 'format'
                  ? t('rfi.format')
                  : t('rfi.invalid')
                : null;
              let input: ReactNode;
              if (field.kind === 'select') {
                const chosen = field.options.find((option) => option.value === answers[field.key]);
                input = (
                  <V2SelectField
                    accessibilityLabel={label}
                    value={chosen ? texts.optionLabel(chosen) : ''}
                    placeholder={t('rfi.choose')}
                    icon="chevron-down"
                    onPress={() => {
                      Keyboard.dismiss();
                      setPicking(field);
                    }}
                  />
                );
              } else if (field.kind === 'file') {
                const names = fileNames[field.key] ?? [];
                const files = field.multiple ? names : names.slice(0, 1);
                input = (
                  <View style={styles.files}>
                    {files.map((name, index) => (
                      <KycFileField
                        key={`${field.key}#${index}`}
                        proof="info"
                        fileName={name}
                        onUploaded={(url, fileName) => attach(field, index, url, fileName)}
                        onSendingChange={(value) =>
                          setUploading((current) => ({ ...current, [`${field.key}#${index}`]: value }))
                        }
                      />
                    ))}
                    {/* A caixa de envio: a primeira, ou mais uma num campo de vários. */}
                    {files.length === 0 || (field.multiple && files.length < RFI_MAX_FILES) ? (
                      <KycFileField
                        key={`${field.key}#add`}
                        proof="info"
                        fileName=""
                        uploadLabel={files.length > 0 ? t('rfi.addFile') : undefined}
                        onUploaded={(url, fileName) => attach(field, files.length, url, fileName)}
                        onSendingChange={(value) =>
                          setUploading((current) => ({ ...current, [`${field.key}#add`]: value }))
                        }
                      />
                    ) : null}
                  </View>
                );
              } else {
                const value = answers[field.key];
                input = (
                  <V2TextField
                    accessibilityLabel={label}
                    value={typeof value === 'string' ? value : ''}
                    onChangeText={(text) => answer(field.key, text)}
                    placeholder={
                      field.known === 'occupation' ? t('rfi.fields.occupationPlaceholder') : undefined
                    }
                    autoCapitalize="sentences"
                    returnKeyType="done"
                    error={error}
                  />
                );
              }
              return (
                <View
                  key={field.key}
                  ref={(node) => {
                    fieldRefs.current[field.key] = node;
                  }}
                  style={styles.field}
                >
                  <Text style={styles.fieldLabel}>{label}</Text>
                  {input}
                  {/* O campo de texto mostra o erro nele mesmo. */}
                  {error && field.kind !== 'text' ? (
                    <Text style={styles.error}>{error}</Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      })}

      <OptionsSheet
        field={picking}
        country={country}
        selected={picking ? answers[picking.key] : undefined}
        onSelect={(value) => {
          if (picking) answer(picking.key, value);
          setPicking(null);
        }}
        onClose={() => setPicking(null)}
      />

      <V2Dialog
        visible={failed}
        onClose={() => setFailed(false)}
        title={t('rfi.errorTitle')}
        message={t('rfi.errorMessage')}
      >
        <Button3D
          label={t('rfi.retry')}
          onPress={() => {
            setFailed(false);
            void send();
          }}
        />
        <CloseButton onPress={() => setFailed(false)} />
      </V2Dialog>

      <ClosedDialog
        visible={closed}
        country={country}
        onSee={seeSituation}
        onClose={() => setClosed(false)}
      />
    </KycScreen>
  );
}

/** As opções de um campo de lista, num sheet (fora do Figma): tocar já escolhe. */
function OptionsSheet({
  field,
  country,
  selected,
  onSelect,
  onClose,
}: {
  field: RfiField | null;
  country: KycCountry;
  selected: string | string[] | undefined;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const texts = useRfiTexts(country);
  const { height } = useWindowDimensions();
  // O sheet fecha com o último campo ainda desenhado.
  const [shown, setShown] = useState<RfiField | null>(field);
  useEffect(() => {
    if (field) setShown(field);
  }, [field]);

  return (
    <V2Sheet
      visible={!!field}
      onClose={onClose}
      title={shown ? texts.fieldLabel(shown) : undefined}
      icon="file-text"
    >
      {shown ? (
        <ScrollView style={{ maxHeight: height * 0.55 }} showsVerticalScrollIndicator={false}>
          <KycRadioList
            options={shown.options.map((option) => ({
              key: option.value,
              label: texts.optionLabel(option),
            }))}
            selected={typeof selected === 'string' ? selected : ''}
            onSelect={onSelect}
          />
        </ScrollView>
      ) : null}
    </V2Sheet>
  );
}

/** O pedido não está mais aberto: respondido em outro lugar, encerrado ou vencido. */
function ClosedDialog({
  visible,
  country,
  onSee,
  onClose,
}: {
  visible: boolean;
  country: KycCountry;
  onSee: () => void;
  onClose: () => void;
}) {
  const { t } = useKycTranslation(country);
  return (
    <V2Dialog
      visible={visible}
      onClose={onClose}
      title={t('rfi.closedTitle')}
      message={t('rfi.closedMessage')}
    >
      <Button3D label={t('rfi.closedAction')} onPress={onSee} />
    </V2Dialog>
  );
}

function CloseButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return <Button3D label={t('actions.close')} variant="glass" onPress={onPress} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 43h: cartão por seção, raio 18, 14 em cima e 16 nos lados e embaixo.
  section: {
    gap: 12,
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  sectionTexts: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  sectionDescription: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 16,
    color: V2Colors.textSecondary,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.text,
  },
  files: {
    gap: 8,
  },
  error: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.error,
  },
});
