import React, { useCallback, useMemo } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { BigNumber } from "bignumber.js";
import { useTranslation } from "~/context/Locale";
import { Text, InteractiveIcon, AddressInput } from "@ledgerhq/lumen-ui-rnative";
import { ArrowLeft } from "@ledgerhq/lumen-ui-rnative/symbols";

import { SEND_FLOW_CONFIG } from "../constants";
import { SEND_FLOW_STEP, type SendFlowStep } from "@ledgerhq/live-common/flows/send/types";
import { useSendFlowData, useSendFlowActions } from "../context/SendFlowContext";

type SendFlowLayoutProps = Readonly<{
  title?: string;
  headerRight?: React.ReactNode;
  headerContent?: React.ReactNode;
  children: React.ReactNode;
}>;

export function SendFlowLayout({
  title = "Send",
  headerRight,
  headerContent,
  children,
}: SendFlowLayoutProps) {
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();
  const { state, uiConfig, recipientSearch } = useSendFlowData();
  const { close, transaction } = useSendFlowActions();

  const [currentStep, currentStepConfig] = useMemo(() => {
    const entry = Object.entries(SEND_FLOW_CONFIG.stepConfigs).find(
      ([, config]) => config.screenName === route.name,
    );
    if (!entry) return [undefined, undefined] as const;
    return [entry[0] as SendFlowStep, entry[1]] as const;
  }, [route.name]);

  const canGoBack = Boolean(currentStepConfig?.canGoBack && navigation.canGoBack());
  const isRecipientStep = currentStep === SEND_FLOW_STEP.RECIPIENT;
  const isAmountStep = currentStep === SEND_FLOW_STEP.AMOUNT;
  const showRecipientInput = Boolean(currentStepConfig?.addressInput);


  const handleBackPress = useCallback(() => {
    if (canGoBack) {
      if (currentStep === SEND_FLOW_STEP.AMOUNT) {
        transaction.updateTransaction(tx => ({
          ...tx,
          amount: new BigNumber(0),
          useAllAmount: false,
          feesStrategy: null,
        }));
      }
      navigation.goBack();
    } else {
      close();
    }
  }, [canGoBack, close, currentStep, navigation, transaction]);

  const addressInputValue = useMemo(() => {
    if (isRecipientStep) return recipientSearch.value;
    if (isAmountStep) return getRecipientDisplayValue(state.recipient);
    return recipientSearch.value;
  }, [isRecipientStep, isAmountStep, recipientSearch.value, state.recipient]);

  const handleRecipientInputPress = useCallback(() => {
    if (!isAmountStep) return;

    const prefillValue = getRecipientSearchPrefillValue(state.recipient);
    if (prefillValue) {
      recipientSearch.setValue(prefillValue);
    }

    handleBackPress();
  }, [handleBackPress, isAmountStep, recipientSearch, state.recipient]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            {canGoBack ? (
              <InteractiveIcon
                iconType="stroked"
                onPress={handleBackPress}
                accessibilityLabel="Back"
              >
                <ArrowLeft size={20} />
              </InteractiveIcon>
            ) : (
              <View style={styles.headerSpacer} />
            )}
          </View>
          <Text typography="heading2">{title}</Text>
          <View style={styles.headerRight}>{headerRight}</View>
        </View>
        {showRecipientInput ? (
          <View style={styles.addressInputContainer}>
            <View>
              <AddressInput
                value={addressInputValue}
                onChangeText={recipientSearch.setValue}
                onClear={recipientSearch.clear}
                placeholder={
                  uiConfig.recipientSupportsDomain
                    ? t("newSendFlow.placeholder")
                    : t("newSendFlow.placeholderNoENS")
                }
                editable={!isAmountStep}
                hideClearButton={isAmountStep}
              />
              {isAmountStep ? (
                <Pressable
                  style={StyleSheet.absoluteFill}
                  accessibilityRole="button"
                  accessibilityLabel="Edit recipient"
                  onPress={handleRecipientInputPress}
                />
              ) : null}
            </View>
          </View>
        ) : null}
        {headerContent ? <View style={styles.headerContent}>{headerContent}</View> : null}
      </View>
      <ScrollView contentContainerStyle={styles.bodyContent}>{children}</ScrollView>
    </View>
  );
}

type RecipientLike = Readonly<{
  address: string;
  ensName?: string;
}>;

function formatAddress(address: string, prefixLength = 5, suffixLength = 5) {
  if (address.length <= prefixLength + suffixLength + 3) return address;
  return `${address.slice(0, prefixLength)}…${address.slice(-suffixLength)}`;
}

function getRecipientDisplayValue(recipient: RecipientLike | null): string {
  if (!recipient) return "";
  const formattedAddress = formatAddress(recipient.address);
  if (recipient.ensName?.trim()) {
    return `${recipient.ensName} (${formattedAddress})`;
  }
  return formattedAddress;
}

function getRecipientSearchPrefillValue(recipient: RecipientLike | null): string {
  if (!recipient) return "";
  return recipient.ensName?.trim() ? recipient.ensName : recipient.address;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    width: 40,
    alignItems: "flex-start",
  },
  headerRight: {
    width: 40,
    alignItems: "flex-end",
  },
  headerSpacer: {
    width: 24,
    height: 24,
  },
  headerContent: {
    marginTop: 12,
  },
  addressInputContainer: {
    marginTop: 12,
  },
  bodyContent: {
    padding: 16,
  },
});
