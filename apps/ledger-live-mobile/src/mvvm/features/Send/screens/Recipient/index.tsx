import React from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "@ledgerhq/lumen-ui-rnative";
import { SendFlowLayout } from "../../components/SendFlowLayout";
import { useRecipientViewModel } from "./useRecipientViewModel";
import { useTranslation } from "~/context/Locale";

export function RecipientScreen() {
  const { state } = useRecipientViewModel();
  const { t } = useTranslation();

  return (
    <SendFlowLayout title="Recipient">
      <View style={styles.container}>
        <Text typography="heading2">{t("sendFlow.recipient.title")}</Text>
        <Text typography="body2">{t("sendFlow.recipient.description")}</Text>

        <View style={styles.debugInfo}>
          <Text typography="body3">
            {t("sendFlow.recipient.account")}: {state.accountName ?? "Not selected"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.recipient.currency")}: {state.currencyId ?? "N/A"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.recipient.domainResolution")}:{" "}
            {state.supportsDomainResolution ? "Supported" : "Not supported"}
          </Text>
        </View>
      </View>
    </SendFlowLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  debugInfo: {
    marginTop: 24,
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 8,
  },
});
