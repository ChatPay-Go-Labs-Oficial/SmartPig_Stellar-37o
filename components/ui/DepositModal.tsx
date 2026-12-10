import { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ActivityIndicator,
  Keyboard,
  Animated,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useQueryClient } from "@tanstack/react-query";
import {
  Colors,
  Accent,
  Font,
  FontSize,
  Gradients,
  Radius,
  Spacing,
  scaleFont,
} from '@/constants/theme';
import {
  useCreateDeposit,
  useSubmitDeposit,
} from "@/lib/queries/deposits.queries";
import { vaultKeys } from "@/lib/queries/vaults.queries";
import { portfolioKeys } from "@/lib/queries/portfolio.queries";
import { signXdr } from "@/lib/stellar/kit";
import { useSound } from "@/hooks/use-sound";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useWalletBalance, walletKeys } from "@/lib/queries/wallets.queries";
import { findUsdcBalance } from "@/lib/api/wallets";
import { truncateDecimalString } from "@/lib/utils/format";
import { formatPercent } from "@/lib/i18n/format";
import { useTerms } from "@/hooks/use-terms";
import { useTranslation } from "react-i18next";
import i18next from "@/lib/i18n";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const QUICK_VALUES = [10, 50, 100];

function modalText(key: string): string {
  return (i18next.t as (key: string, options: object) => string)(key, { ns: "modals" });
}

function friendlyError(raw: string): string {
  const s = raw.toLowerCase();
  if (
    s.includes("insufficient") ||
    s.includes("balance") ||
    s.includes("saldo") ||
    s.includes("funds")
  )
    return modalText("deposit.errorBalance");
  if (
    s.includes("network") ||
    s.includes("timeout") ||
    s.includes("econnrefused") ||
    s.includes("fetch")
  )
    return modalText("errors.network");
  if (
    s.includes("unauthorized") ||
    s.includes("401") ||
    s.includes("forbidden")
  )
    return modalText("errors.session");
  if (s.includes("minimum") || s.includes("minimo") || s.includes("min amount"))
    return modalText("deposit.errorMinimum");
  return modalText("deposit.errorGeneric");
}

interface DepositModalProps {
  visible: boolean;
  vaultId: string;
  assetSymbol: string;
  apyValue?: number;
  /** Pre-fills the amount when the modal opens (e.g. chained from a gift claim). */
  initialAmount?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

type Step = "input" | "processing" | "signing" | "submitting" | "success";

export function DepositModal({
  visible,
  vaultId,
  assetSymbol,
  apyValue = 0,
  initialAmount,
  onClose,
  onSuccess,
}: DepositModalProps) {
  const { t, isPro } = useTerms();
  const { t: tm } = useTranslation("modals");
  const [amount, setAmount] = useState("");
  const [isMaxSelected, setIsMaxSelected] = useState(false);
  const [step, setStep] = useState<Step>("input");
  const [errorMsg, setError] = useState("");
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const createDeposit = useCreateDeposit();
  const submitDeposit = useSubmitDeposit();
  const qc = useQueryClient();
  const { data: walletBalances } = useWalletBalance(walletAddress);
  const usdcBalance = walletBalances ? findUsdcBalance(walletBalances) : "0";
  const parsedUsdcBalance = parseFloat(usdcBalance || "0");

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { playClick, playInvestirConfirmacao, playInvestirCoin } = useSound();

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const floatLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (visible && initialAmount) setAmount(initialAmount);
  }, [visible, initialAmount]);

  useEffect(() => {
    const onShow = (e: any) => setKeyboardHeight(e.endCoordinates.height);
    const onHide = () => setKeyboardHeight(0);
    const subs = [
      Keyboard.addListener("keyboardWillShow", onShow),
      Keyboard.addListener("keyboardWillHide", onHide),
      Keyboard.addListener("keyboardDidShow", onShow),
      Keyboard.addListener("keyboardDidHide", onHide),
    ];
    return () => subs.forEach((s) => s.remove());
  }, []);

  useEffect(() => {
    if (step === "success") {
      scaleAnim.setValue(0);
      floatAnim.setValue(0);

      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        damping: 7,
        mass: 0.7,
        stiffness: 130,
      }).start();

      floatLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: -12,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 1400,
            useNativeDriver: true,
          }),
        ]),
      );
      floatLoop.current.start();

      playInvestirConfirmacao();
      setTimeout(() => playInvestirCoin(), 350);
      setTimeout(() => playInvestirCoin(), 800);
      setTimeout(() => playInvestirCoin(), 1200);
    } else {
      floatLoop.current?.stop();
    }
  }, [step]);

  const amountNum = parseFloat(amount || "0");

  // Mesmo padrão do WithdrawModal: no chip "Tudo" a exibição já é truncada
  // pra baixo (nunca passa do saldo real), então só precisa checar se há
  // saldo. Fora do "Tudo", compara o valor digitado contra o saldo real.
  const isWithinBalance = isMaxSelected
    ? parsedUsdcBalance > 0
    : amountNum <= parsedUsdcBalance + 1e-6;

  const handleConfirm = async () => {
    const value = isMaxSelected ? parseFloat(usdcBalance) : amountNum;
    if (!value || value <= 0 || !vaultId || !isWithinBalance) return;
    setError("");
    setStep("processing");
    try {
      const result = await createDeposit.mutateAsync({
        vaultId,
        amount: value,
        assetSymbol,
      });

      if (!result.unsignedXdr) {
        setError("Falha ao gerar transação. Tente novamente.");
        setStep("input");
        return;
      }

      setStep("signing");
      const signedXdr = await signXdr(result.unsignedXdr);

      setStep("submitting");
      await submitDeposit.mutateAsync({ depositId: result.id, signedXdr });

      setStep("success");
      qc.invalidateQueries({ queryKey: vaultKeys.all, exact: true });
      qc.invalidateQueries({ queryKey: portfolioKeys.all });
      if (walletAddress) {
        qc.invalidateQueries({
          queryKey: vaultKeys.balance(vaultId, walletAddress),
        });
        qc.invalidateQueries({ queryKey: walletKeys.balance(walletAddress) });
      }
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Erro ao processar depósito",
      );
      setStep("input");
    }
  };

  const handleAmountChange = (text: string) => {
    setAmount(text);
    setIsMaxSelected(false);
  };

  const handleClose = () => {
    setStep("input");
    setAmount("");
    setIsMaxSelected(false);
    setError("");
    onClose();
    onSuccess?.();
  };

  const annualYield = amountNum * (apyValue / 100);
  const isConfirmEnabled = !!amount && amountNum > 0 && isWithinBalance;
  const isBlocked =
    step === "processing" || step === "signing" || step === "submitting";
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={isBlocked ? undefined : handleClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={isBlocked ? undefined : handleClose}
      >
        <View style={{ paddingBottom: keyboardHeight }}>
          <Pressable
            style={[styles.sheet, { paddingBottom: Spacing[8] + insets.bottom }]}
            onPress={() => {}}
          >
            <View style={styles.handle} />

            {/* ── Header ── */}
            <View style={styles.headerRow}>
              <View style={styles.headerIcon}>
                <MaterialIcons
                  name="arrow-downward"
                  size={20}
                  color={Accent.primary}
                />
              </View>
              <View style={styles.headerTextBlock}>
                <Text style={styles.headerTitle}>{tm("deposit.title")}</Text>
                {apyValue > 0 && (
                  <Text style={styles.headerSub}>
                    {tm("vaultSubtitle", { apy: formatPercent(apyValue.toFixed(2)) })}
                  </Text>
                )}
              </View>
              {!isBlocked && (
                <Pressable
                  onPress={handleClose}
                  hitSlop={12}
                  style={styles.closeBtn}
                >
                  <MaterialIcons
                    name="close"
                    size={16}
                    color={Colors.mutedForeground}
                  />
                </Pressable>
              )}
            </View>

            {/* ── Input step ── */}
            {step === "input" && (
              <View style={styles.body}>
                <Text style={styles.availableLabel}>
                  {tm("deposit.available")}{" "}
                  <Text style={styles.availableValue}>
                    ${truncateDecimalString(usdcBalance)}
                  </Text>
                </Text>

                {/* Big amount */}
                <View style={styles.amountRow}>
                  <Text style={styles.amountDollar}>$</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0,00"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={amount}
                    onChangeText={handleAmountChange}
                    keyboardType="decimal-pad"
                    autoFocus
                    cursorColor={Accent.primary}
                    // O campo é centralizado e sempre focado, então o caret
                    // fica piscando sozinho no meio do valor sem indicar nada
                    // útil — o teclado já sinaliza que o campo está ativo.
                    caretHidden
                  />
                </View>

                {/* Quick chips */}
                <View style={styles.quickRow}>
                  {QUICK_VALUES.map((v) => {
                    const isActive = amount === String(v);
                    return (
                      <Pressable
                        key={v}
                        onPress={() => {
                          playClick();
                          setIsMaxSelected(false);
                          setAmount(String(v));
                        }}
                        style={{ flex: 1 }}
                      >
                        {isActive ? (
                          <LinearGradient
                            colors={Gradients.primary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={[styles.quickBtn, styles.quickBtnActive]}
                          >
                            <Text
                              style={[styles.quickText, styles.quickTextActive]}
                            >
                              ${v}
                            </Text>
                          </LinearGradient>
                        ) : (
                          <View style={styles.quickBtn}>
                            <Text style={styles.quickText}>${v}</Text>
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                  {/* Tudo */}
                  <Pressable
                    onPress={() => {
                      playClick();
                      setIsMaxSelected(true);
                      setAmount(truncateDecimalString(usdcBalance));
                    }}
                    style={{ flex: 1 }}
                  >
                    {isMaxSelected ? (
                      <LinearGradient
                        colors={Gradients.primary}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[styles.quickBtn, styles.quickBtnActive]}
                      >
                        <Text
                          style={[styles.quickText, styles.quickTextActive]}
                        >
                          {tm("all")}
                        </Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.quickBtn}>
                        <Text style={styles.quickText}>{tm("all")}</Text>
                      </View>
                    )}
                  </Pressable>
                </View>

                {/* Yield estimate */}
                <Text style={styles.yieldLabel}>
                  {tm("deposit.yieldBefore")}{" "}
                  <Text style={styles.yieldValue}>
                    ${annualYield.toFixed(2)}
                  </Text>{" "}
                  {tm("deposit.yieldAfter")}
                </Text>

                {errorMsg ? (
                  <View style={styles.errorCard}>
                    <MaterialIcons
                      name="error-outline"
                      size={18}
                      color={Accent.destructive}
                    />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.errorCardTitle}>
                        {tm("errorTitle")}
                      </Text>
                      <Text style={styles.errorCardMsg}>
                        {friendlyError(errorMsg)}
                      </Text>
                    </View>
                  </View>
                ) : null}

                {/* Confirm */}
                <Pressable
                  onPress={() => {
                    playClick();
                    handleConfirm();
                  }}
                  disabled={!isConfirmEnabled}
                  style={{ alignSelf: "stretch" }}
                >
                  <LinearGradient
                    colors={Gradients.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.confirmBtn,
                      !isConfirmEnabled && styles.btnDisabled,
                    ]}
                  >
                    <Text style={styles.confirmBtnText}>
                      {tm("deposit.confirm")}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            {/* ── Processing / signing / submitting ── */}
            {isBlocked && (
              <View style={styles.centerBody}>
                <ActivityIndicator color={Accent.primary} size="large" />
                <Text style={styles.statusTitle}>
                  {step === "processing" &&
                    (isPro ? tm("preparingPro") : tm("preparing"))}
                  {step === "signing" && tm("signing")}
                  {step === "submitting" && t("network.confirming")}
                </Text>
                <Text style={styles.statusSub}>
                  {step === "processing" &&
                    (isPro
                      ? tm("deposit.preparingTextPro")
                      : tm("deposit.preparingText"))}
                  {step === "signing" && tm("signingText")}
                  {step === "submitting" && tm("deposit.fast")}
                </Text>
              </View>
            )}

            {/* ── Success ── */}
            {step === "success" && (
              <View style={styles.centerBody}>
                <Animated.View
                  style={{
                    transform: [
                      { scale: scaleAnim },
                      { translateY: floatAnim },
                    ],
                  }}
                >
                  <Image
                    source={require("@/assets/images/pigfi_investir_porquinho.png")}
                    style={styles.successPig}
                    resizeMode="contain"
                  />
                </Animated.View>
                <Text style={styles.successTitle}>{tm("deposit.successTitle")}</Text>
                <Text style={styles.statusSub}>
                  {tm("deposit.successText", { amount })}
                </Text>
                <Pressable
                  onPress={() => {
                    handleClose();
                    router.navigate("/(tabs)");
                  }}
                  style={{ alignSelf: "stretch" }}
                >
                  <LinearGradient
                    colors={Gradients.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.confirmBtn}
                  >
                    <Text style={styles.confirmBtnText}>{tm("goHome")}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[8],
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.muted,
    alignSelf: "center",
    marginBottom: Spacing[4],
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: Spacing[6],
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(244,52,180,0.15)",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  headerTextBlock: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    fontSize: FontSize.body,
    fontFamily: Font.black,
    color: Colors.foreground,
  },
  headerSub: {
    fontSize: FontSize.label,
    fontFamily: Font.semiBold,
    color: Colors.mutedForeground,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.muted,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  body: {
    gap: Spacing[4],
  },
  availableLabel: {
    fontSize: FontSize.bodySmall,
    fontFamily: Font.semiBold,
    color: Colors.mutedForeground,
    textAlign: "center",
  },
  availableValue: {
    fontFamily: Font.bold,
    color: Colors.foreground,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: Spacing[2],
  },
  amountDollar: {
    fontSize: scaleFont(38),
    fontFamily: Font.black,
    color: Colors.foreground,
    lineHeight: 48,
  },
  amountInput: {
    minWidth: 60,
    maxWidth: 240,
    fontFamily: Font.black,
    fontSize: scaleFont(48),
    color: Colors.foreground,
    padding: 0,
    lineHeight: 56,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickBtn: {
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.muted,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  quickBtnActive: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  quickText: {
    fontSize: FontSize.bodySmall,
    fontFamily: Font.black,
    color: Colors.mutedForeground,
  },
  quickTextActive: {
    color: "#fff",
  },
  yieldLabel: {
    fontSize: FontSize.bodySmall,
    fontFamily: Font.semiBold,
    color: Colors.mutedForeground,
    textAlign: "center",
  },
  yieldValue: {
    fontFamily: Font.black,
    color: Accent.success,
  },
  confirmBtn: {
    height: 54,
    borderRadius: Radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  btnDisabled: {
    opacity: 0.35,
  },
  confirmBtnText: {
    color: "#fff",
    fontSize: FontSize.body,
    fontFamily: Font.black,
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "rgba(220,38,38,0.08)",
    borderRadius: Radius.md,
    padding: Spacing[3],
    borderWidth: 1,
    borderColor: "rgba(220,38,38,0.2)",
  },
  errorCardTitle: {
    fontSize: FontSize.bodySmall,
    fontFamily: Font.black,
    color: Accent.destructive,
  },
  errorCardMsg: {
    fontSize: FontSize.label,
    fontFamily: Font.semiBold,
    color: Colors.mutedForeground,
    lineHeight: 18,
  },
  centerBody: {
    alignItems: "center",
    gap: 14,
    paddingVertical: Spacing[8],
  },
  statusTitle: {
    fontSize: FontSize.subheading,
    fontFamily: Font.black,
    color: Colors.foreground,
    textAlign: "center",
  },
  successTitle: {
    fontSize: FontSize.heading,
    fontFamily: Font.black,
    color: Colors.foreground,
    textAlign: "center",
  },
  statusSub: {
    fontSize: FontSize.bodySmall,
    fontFamily: Font.semiBold,
    color: Colors.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },
  successPig: {
    width: 200,
    height: 200,
  },
});
