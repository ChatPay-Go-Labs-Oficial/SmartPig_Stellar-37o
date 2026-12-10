import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View, type TextInputProps } from 'react-native';
import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, ListCard, V2Icon, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useOpenKycReview } from '@/hooks/use-kyc-flow';
import {
  PHONE_LENGTH,
  PIX_KEY_TYPES,
  evpLooksComplete,
  formatPhone,
  isPixKeyType,
  phoneDigits,
  pixKeyForSubmit,
  type PixKeyType,
  type TypedPixKeyType,
} from '@/lib/kyc/pix-key';
import { formatCpf } from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Teclado e preenchimento automático de cada tipo de chave. */
const FIELD_PROPS: Record<TypedPixKeyType, Omit<TextInputProps, 'style'>> = {
  email: {
    keyboardType: 'email-address',
    autoCapitalize: 'none',
    autoCorrect: false,
    autoComplete: 'email',
    textContentType: 'emailAddress',
  },
  // O número que o Android preenche vem com o +55: phoneDigits tira.
  phone: {
    keyboardType: 'phone-pad',
    autoComplete: 'tel',
    textContentType: 'telephoneNumber',
  },
  evp: {
    autoCapitalize: 'none',
    autoCorrect: false,
    autoComplete: 'off',
    spellCheck: false,
  },
};

/**
 * Chave Pix dos saques (42a e 42e). O CPF do cadastro vem marcado, como no
 * Figma; os outros tipos abrem o campo dentro da própria opção.
 */
export default function KycPixScreen() {
  const { t } = useKycTranslation();
  const accent = useAccent();
  const cpf = useKycDraftStore((s) => s.draft.taxId);
  const update = useKycDraftStore((s) => s.update);
  const openReview = useOpenKycReview();

  const [selected, setSelected] = useState<PixKeyType>(() => {
    const { pixKeyType } = useKycDraftStore.getState().draft;
    return isPixKeyType(pixKeyType) ? pixKeyType : 'cpf';
  });
  // Cada tipo guarda o que foi digitado nele: trocar de opção e voltar não apaga.
  const [values, setValues] = useState<Record<TypedPixKeyType, string>>(() => {
    const { pixKeyType, pixKey } = useKycDraftStore.getState().draft;
    return {
      email: pixKeyType === 'email' ? pixKey : '',
      phone: pixKeyType === 'phone' ? pixKey : '',
      evp: pixKeyType === 'evp' ? pixKey : '',
    };
  });
  const [touched, setTouched] = useState<Record<TypedPixKeyType, boolean>>({
    email: false,
    phone: false,
    evp: false,
  });
  // O campo ganha o foco quando a pessoa escolhe a opção, não na chegada à tela.
  const [focusOnShow, setFocusOnShow] = useState(false);

  const input = selected === 'cpf' ? '' : values[selected];
  const key = pixKeyForSubmit(selected, input, cpf);

  function select(type: PixKeyType) {
    if (type === selected) return;
    setSelected(type);
    setFocusOnShow(type !== 'cpf');
    if (type === 'cpf') Keyboard.dismiss();
    update({ pixKeyType: type, pixKey: type === 'cpf' ? '' : values[type] });
  }

  function change(type: TypedPixKeyType, text: string) {
    const value = type === 'phone' ? phoneDigits(text) : text;
    setValues((current) => ({ ...current, [type]: value }));
    update({ pixKeyType: type, pixKey: value });
  }

  // E-mail: depois de sair do campo. Celular e chave aleatória: também quando
  // já têm o tamanho certo, como o CPF (40h).
  function errorFor(type: TypedPixKeyType): string | null {
    const value = values[type];
    if (!value.trim() || pixKeyForSubmit(type, value, cpf)) return null;
    switch (type) {
      case 'email':
        return touched.email ? t('pix.emailInvalid') : null;
      case 'phone':
        return touched.phone || value.length === PHONE_LENGTH ? t('pix.phoneInvalid') : null;
      case 'evp':
        return touched.evp || evpLooksComplete(value) ? t('pix.evpInvalid') : null;
    }
  }

  function next() {
    if (!key) return;
    Keyboard.dismiss();
    update({ pixKeyType: selected, pixKey: input });
    openReview();
  }

  return (
    <KycScreen
      progress={{ stage: 'pix', step: 1 }}
      onBack={() => router.back()}
      title={t('pix.title')}
      subtitle={t('pix.subtitle')}
      footer={<Button3D label={t('common:actions.continue')} onPress={next} disabled={!key} />}
    >
      <View accessibilityRole="radiogroup">
        <ListCard style={styles.card}>
          {PIX_KEY_TYPES.map((type) => {
            const active = type === selected;
            const title = t(`pix.types.${type}` as const);
            const subtitle =
              active && type === 'cpf' ? t('pix.cpfKey', { cpf: formatCpf(cpf) }) : null;
            return (
              <View key={type} style={active ? { backgroundColor: accent.alpha(0.06) } : null}>
                <Pressable
                  onPress={() => select(type)}
                  style={({ pressed }) => [
                    styles.row,
                    active && type !== 'cpf' && styles.rowOpen,
                    pressed && !active && styles.pressed,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
                >
                  <View style={styles.texts}>
                    <Text style={styles.title}>{title}</Text>
                    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
                  </View>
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
                {active && type !== 'cpf' ? (
                  <V2TextField
                    style={styles.field}
                    value={type === 'phone' ? formatPhone(values.phone) : values[type]}
                    onChangeText={(text) => change(type, text)}
                    onBlur={() => setTouched((current) => ({ ...current, [type]: true }))}
                    error={errorFor(type)}
                    hint={t('pix.hint')}
                    placeholder={t(`pix.${type}Placeholder` as const)}
                    accessibilityLabel={title}
                    autoFocus={focusOnShow}
                    returnKeyType="done"
                    submitBehavior="submit"
                    // Chave errada: o OK do teclado mostra o erro, que no
                    // e-mail só viria ao sair do campo.
                    onSubmitEditing={() => {
                      if (key) next();
                      else setTouched((current) => ({ ...current, [type]: true }));
                    }}
                    {...FIELD_PROPS[type]}
                  />
                ) : null}
              </View>
            );
          })}
        </ListCard>
      </View>
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  // Figma 42a: raio de 18 e borda de 10%.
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
  // Aberta (42e): 10 entre a linha, o campo e o texto de baixo.
  rowOpen: {
    paddingBottom: 10,
  },
  pressed: {
    opacity: 0.8,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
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
  field: {
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
});
