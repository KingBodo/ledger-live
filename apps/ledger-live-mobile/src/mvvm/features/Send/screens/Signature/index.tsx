import React from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "@ledgerhq/lumen-ui-rnative";
import { SendFlowLayout } from "../../components/SendFlowLayout";
import { useSignatureViewModel } from "./useSignatureViewModel";
import { useTranslation } from "~/context/Locale";

export function SignatureScreen() {
  const { state } = useSignatureViewModel();
  const { t } = useTranslation();

  return (
    <SendFlowLayout title="Sign transaction">
      <View style={styles.container}>
        <Text typography="heading2">{t("sendFlow.signature.title")}</Text>
        <Text typography="body2">{t("sendFlow.signature.description")}</Text>

        <View style={styles.debugInfo}>
          <Text typography="body3">
            {t("sendFlow.signature.status")}: {state.signingStatus}
          </Text>
          <Text typography="body3">
            {t("sendFlow.signature.device")}:{" "}
            {state.isDeviceConnected ? "Connected" : "Not connected"}
          </Text>
          <Text typography="body3">
            {t("sendFlow.signature.account")}: {state.currency?.name ?? "N/A"}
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
