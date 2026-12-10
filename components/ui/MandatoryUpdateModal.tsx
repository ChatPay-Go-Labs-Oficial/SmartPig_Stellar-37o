import { Linking, Modal } from "react-native";
import { useTranslation } from "react-i18next";
import { EntryBlockScreen } from "@/components/entry/EntryBlockScreen";

interface MandatoryUpdateModalProps {
  storeUrl: string;
}

/** Atualização obrigatória (Figma 12c): bloqueia o app até atualizar. */
export function MandatoryUpdateModal({ storeUrl }: MandatoryUpdateModalProps) {
  const { t } = useTranslation("common");
  return (
    <Modal
      visible
      animationType="none"
      transparent={false}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      <EntryBlockScreen
        icon="download"
        title={t("update.title")}
        text={t("update.text")}
        primary={{ label: t("update.now"), onPress: () => Linking.openURL(storeUrl) }}
      />
    </Modal>
  );
}
