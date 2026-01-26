import React from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "@ledgerhq/lumen-ui-rnative";
import { SendFlowLayout } from "../../components/SendFlowLayout";
import { useAmountViewModel } from "./useAmountViewModel";
import { useTranslation } from "~/context/Locale";

export function AmountScreen() {
  const { state } = useAmountViewModel();
  const { t } = useTranslation();

  return (
    <SendFlowLayout title={t("sendFlow.amount.title")}>
      <View style={styles.container}>
        <Text typography="heading2">{t("sendFlow.amount.title")}</Text>
        <Text typography="body2">{t("sendFlow.amount.description")}</Text>

        <View style={styles.debugInfo}>
          <Text typography="body3">
            {t("sendFlow.amount.recipient")}: {state.recipient ?? "Not set"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.amount.feePresets")}:{" "}
            {state.supportsFeeOptions ? "Supported" : "Not supported"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.amount.customFees")}:{" "}
            {state.supportsCustomFees ? "Supported" : "Not supported"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.amount.memo")}: {state.supportsMemo ? "Supported" : "Not supported"}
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
