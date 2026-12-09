import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useIsFocused } from "@react-navigation/native";
import { Button3D, ListCard, SheetLink, V2Icon, V2Sheet } from "@/components/v2";
import { ProfileHeader, type ProfileStat } from "@/components/profile/ProfileHeader";
import { ProfileGroupTitle, ProfileRow } from "@/components/profile/ProfileRows";
import { UsernameSheet } from "@/components/profile/UsernameSheet";
import { V2Colors, V2Font } from "@/constants/theme-v2";
import { levelProgress } from "@/constants/pig-levels";
import { useScreenInsets } from "@/hooks/use-screen-insets";
import { useTerms } from "@/hooks/use-terms";
import { useSignOut } from "@/hooks/use-sign-out";
import { useSound } from "@/hooks/use-sound";
import { useInvestedTotal } from "@/hooks/use-invested-total";
import { useWalletTotal } from "@/hooks/use-wallet-total";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useFirstName } from "@/hooks/use-first-name";
import { useKycTranslation } from "@/hooks/use-kyc-country";
import { useKycSituation } from "@/hooks/use-kyc-situation";
import type { KycSituation } from "@/lib/kyc/situation";
import { useExperienceProfile } from "@/lib/queries/experience.queries";
import { useCurrentUser } from "@/lib/queries/users.queries";
import { useAccent } from "@/hooks/use-accent";
import { formatMonthYear, formatUsdV2 } from "@/lib/utils/format";

/**
 * Status da linha Verificação de identidade (Figma 46a a 46f), na cor da
 * situação. Carregando ou sem resposta, só o título. A recusa sem reenvio é
 * "Não aprovada" (46f).
 */
function kycRowStatus(
  situation: KycSituation,
  accentLight: string,
):
  | { key: Exclude<KycSituation["kind"], "loading" | "error"> | "final"; color: string }
  | undefined {
  switch (situation.kind) {
    case "none":
      return { key: "none", color: V2Colors.textSecondary };
    case "incomplete":
      return { key: "incomplete", color: accentLight };
    case "review":
      return { key: "review", color: V2Colors.warning };
    case "approved":
      return { key: "approved", color: V2Colors.success };
    case "rejected":
      return {
        key: situation.rejection.type === "final" ? "final" : "rejected",
        color: V2Colors.error,
      };
    case "info":
      return { key: "info", color: V2Colors.warning };
    default:
      return undefined;
  }
}

/** Valor em dólar da faixa de números; "≈" quando há moeda cotada. */
function statValue(value: number | null, estimated: boolean): string | null {
  if (value == null) return null;
  return `${estimated ? "≈ " : ""}${formatUsdV2(value)}`;
}

/**
 * Perfil V2 (Figma "Perfil · Tela e modo Lite/Pro", 26a/26b/26d): cabeçalho
 * com o porquinho e os números, a verificação de identidade, as preferências,
 * gerenciar conta e sair.
 *
 * O Nível de Usuário (XP) e o nome de usuário entraram com o PigFi Experience
 * (38i). A Chama e o calendário de Atividade do Figma ficam de fora do Meridian.
 */
export default function ProfileScreen() {
  const screenInsets = useScreenInsets();
  const firstName = useFirstName();
  const { isPro } = useTerms();
  const { t } = useTranslation("profile");
  const { playClick } = useSound();
  const signOut = useSignOut();

  const walletAddress = useAuthStore((s) => s.walletAddress);
  const accountCreatedAt = useAuthStore((s) => s.accountCreatedAt);

  // Só consulta com a aba à vista: fora dela o cache basta.
  const kyc = useKycSituation(useIsFocused());
  const { t: tKyc } = useKycTranslation(kyc.country);
  const invested = useInvestedTotal();
  const wallet = useWalletTotal(walletAddress);
  // Mesmo total e mesmo porquinho da Home e da Evolução do porquinho.
  const level = levelProgress(invested.totalUsd);
  const experience = useExperienceProfile();
  const accent = useAccent();
  const kycRow = kycRowStatus(kyc.situation, accent.light);
  const username = useCurrentUser().data?.username ?? null;
  const [showUsernameSheet, setShowUsernameSheet] = useState(false);

  const verified =
    kyc.situation.kind === "approved" || (kyc.situation.kind === "info" && !kyc.situation.paused);
  const stats: ProfileStat[] = [
    {
      value: invested.valuationUnavailable
        ? null
        : statValue(invested.totalUsd, invested.usesMarketPricing),
      label: t("screen.statSaved"),
      icon: "piggy",
    },
    { value: statValue(wallet.totalUsd, wallet.estimated), label: t("screen.statWallet"), icon: "wallet" },
  ];

  const [showLogoutSheet, setShowLogoutSheet] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // O sheet fica aberto, carregando, até a saída terminar; o AppGate leva ao
  // login quando a sessão acaba (ver useSignOut). Fechado antes, o Perfil
  // ficava à mostra enquanto o Privy saía.
  async function handleConfirmLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
      setShowLogoutSheet(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: screenInsets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHeader
          paddingTop={screenInsets.top + screenInsets.topGap}
          name={firstName ?? t("screen.fallbackName")}
          username={username}
          verified={verified}
          level={level}
          since={formatMonthYear(accountCreatedAt)}
          experience={experience.data}
          // O Seu nível mora na aba Trilha (Figma 36a): a aba muda e o voltar
          // leva à Trilha, que o withAnchor põe por baixo (ver a Home).
          onOpenLevel={() => router.navigate("/learn/level", { withAnchor: true })}
          stats={stats}
        />

        <View style={styles.content}>
          <ProfileGroupTitle title={t("screen.groupAccount")} />
          <ListCard style={styles.group}>
            {/* Figma 38i: com o @ criado, ele aparece na cor do app. */}
            <ProfileRow
              icon="at"
              title={t("screen.username")}
              status={username ? { label: `@${username}`, color: accent.light } : undefined}
              value={username ? undefined : t("screen.usernameCreate")}
              onPress={() => setShowUsernameSheet(true)}
            />
            {/* Sempre à vista (46a a 46f): sem cadastro, ou com ele pela
                metade, leva ao cadastro; senão, à Sua verificação. */}
            <ProfileRow
              icon="shield"
              title={tKyc("status.profile.title")}
              status={
                kycRow ? { label: tKyc(`status.profile.${kycRow.key}`), color: kycRow.color } : undefined
              }
              onPress={() =>
                router.push(
                  kyc.situation.kind === "none" || kyc.situation.kind === "incomplete"
                    ? "/kyc"
                    : "/verification",
                )
              }
            />
          </ListCard>

          <ProfileGroupTitle title={t("screen.groupApp")} />
          <ListCard style={styles.group}>
            <ProfileRow
              icon="settings"
              title={t("screen.preferences")}
              value={isPro ? "Pro" : "Lite"}
              onPress={() => router.push("/profile/preferences")}
            />
          </ListCard>
          <ListCard style={styles.group}>
            <ProfileRow icon="user" title={t("screen.manageAccount")} onPress={() => router.push("/profile/account")} />
          </ListCard>

          <Pressable
            onPress={() => {
              playClick();
              setShowLogoutSheet(true);
            }}
            style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}
            accessibilityRole="button"
          >
            <V2Icon name="logout" size={18} color={V2Colors.textSecondary} />
            <Text style={styles.logoutText}>{t("screen.signOut")}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <UsernameSheet
        visible={showUsernameSheet}
        onClose={() => setShowUsernameSheet(false)}
        current={username}
      />

      {/* Figma 28a. Durante a saída nada fecha o sheet (closable). */}
      <V2Sheet
        visible={showLogoutSheet}
        onClose={() => setShowLogoutSheet(false)}
        title={t("screen.signOutTitle")}
        icon="logout"
        closable={!signingOut}
      >
        <View style={styles.logoutBody}>
          <Text style={styles.logoutDescription}>{t("screen.signOutText")}</Text>
          <Button3D
            label={t("screen.signOut")}
            onPress={handleConfirmLogout}
            loading={signingOut}
            loadingLabel={t("screen.signingOut")}
          />
          <SheetLink
            label={t("screen.cancel")}
            onPress={() => setShowLogoutSheet(false)}
            disabled={signingOut}
          />
        </View>
      </V2Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  // Figma "conteúdo": 18 de margem e 18 entre os blocos (o título do grupo
  // traz mais 8 embaixo).
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 18,
  },
  group: {
    borderColor: V2Colors.surfaceBorderStrong,
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
  },
  logoutPressed: {
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  logoutText: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.textSecondary,
  },
  logoutBody: {
    gap: 14,
  },
  logoutDescription: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 21,
    color: V2Colors.textSecondary,
  },
});
