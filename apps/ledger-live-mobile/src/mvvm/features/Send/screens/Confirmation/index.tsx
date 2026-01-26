import React from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "@ledgerhq/lumen-ui-rnative";
import { SendFlowLayout } from "../../components/SendFlowLayout";
import { useConfirmationViewModel } from "./useConfirmationViewModel";
import { useTranslation } from "~/context/Locale";

export function ConfirmationScreen() {
  const { state } = useConfirmationViewModel();
  const { t } = useTranslation();

  return (
    <SendFlowLayout title="Confirmation">
      <View style={styles.container}>
        <Text typography="heading2">{t("sendFlow.confirmation.title")}</Text>
        <Text typography="body2">{t("sendFlow.confirmation.description")}</Text>

        <View style={styles.debugInfo}>
          <Text typography="body3">
            {t("sendFlow.confirmation.recipientAddress")}: {state.recipientAddress ?? "Not set"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.confirmation.amount")}: {state.formattedAmount ?? "Not set"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.confirmation.fees")}: {state.formattedFees ?? "Calculating..."}
          </Text>
          <Text typography="body3">
            {t("sendFlow.confirmation.ready")}: {state.isReady ? "Yes" : "No"}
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
