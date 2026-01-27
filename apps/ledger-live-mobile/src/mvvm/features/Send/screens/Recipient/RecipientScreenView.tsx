import React from "react";
import { View, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useStyleSheet } from "@ledgerhq/lumen-ui-rnative/styles";
import { RecipientAddressInput } from "./components/RecipientAddressInput";
import { PasteCard } from "./components/PasteCard";
import { RecentAddressesSection } from "./components/RecentAddressesSection";
import { MyAccountsSection } from "./components/MyAccountsSection";
import { AddressMatchedSection } from "./components/AddressMatchedSection";
import { ErrorState } from "./components/ErrorState";
import { EmptyState } from "./components/EmptyState";
import { LoadingState } from "./components/LoadingState";
import { ValidationBanner } from "./components/ValidationBanner";
import type { RecipientScreenViewProps } from "./types";

export function RecipientScreenView({
  searchValue,
  isLoading,
  result,
  recentAddresses,
  mainAccount,
  currency,
  clipboardAddress,
  showInitialState,
  showInitialEmptyState,
  showMatchedAddress,
  showAddressValidationError,
  showEmptyState,
  showBridgeSenderError,
  showSanctionedBanner,
  showBridgeRecipientError,
  showBridgeRecipientWarning,
  isSanctioned,
  isAddressComplete,
  addressValidationErrorType,
  bridgeRecipientError,
  bridgeRecipientWarning,
  bridgeSenderError,
  onSearchValueChange,
  onClearSearch,
  onPasteFromClipboard,
  onRecentAddressSelect,
  onAccountSelect,
  onAddressSelect,
  onRemoveAddress,
  onQrCodeScan,
}: RecipientScreenViewProps) {
  const styles = useStyleSheet(
    theme => ({
      keyboardAvoid: {
        flex: 1,
      },
      container: {
        flex: 1,
        gap: theme.spacings.s24,
      },
      inputSection: {
        paddingHorizontal: theme.spacings.s8,
        gap: theme.spacings.s16,
      },
      scrollView: {
        flex: 1,
      },
      scrollContent: {
        flexGrow: 1,
        gap: theme.spacings.s8,
      },
      bannerContainer: {
        marginTop: theme.spacings.s24,
        gap: theme.spacings.s16,
        paddingHorizontal: theme.spacings.s8,
      },
    }),
    [],
  );

  const shouldShowErrorBanner =
    !isLoading &&
    (showBridgeSenderError ||
      showSanctionedBanner ||
      showBridgeRecipientError ||
      showBridgeRecipientWarning);

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <View style={styles.container}>
        {/* Input Section */}
        <View style={styles.inputSection}>
          <RecipientAddressInput
            value={searchValue}
            onChangeText={onSearchValueChange}
            onClear={onClearSearch}
            onQrCodeScan={onQrCodeScan}
          />
          {clipboardAddress && !searchValue && (
            <PasteCard clipboardAddress={clipboardAddress} onPaste={onPasteFromClipboard} />
          )}
        </View>

        {/* Content Section */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoading && <LoadingState />}

          {showInitialState && !isLoading && (
            <>
              <RecentAddressesSection
                recentAddresses={recentAddresses}
                onSelect={onRecentAddressSelect}
                onRemove={onRemoveAddress}
              />
              <MyAccountsSection
                currency={currency}
                currentAccountId={mainAccount.id}
                onSelect={onAccountSelect}
              />
            </>
          )}

          {showMatchedAddress && !isLoading && (
            <AddressMatchedSection
              searchResult={result}
              searchValue={searchValue}
              onSelect={onAddressSelect}
              isSanctioned={isSanctioned}
              isAddressComplete={isAddressComplete}
              hasBridgeError={showBridgeRecipientError || showBridgeRecipientWarning}
            />
          )}

          {showAddressValidationError && !isLoading && (
            <ErrorState errorType={addressValidationErrorType} />
          )}

          {(showEmptyState || showInitialEmptyState) && !isLoading && <EmptyState />}

          {shouldShowErrorBanner && (
            <View style={styles.bannerContainer}>
              {showBridgeSenderError && (
                <ValidationBanner type="error" error={bridgeSenderError} variant="sender" />
              )}
              {showSanctionedBanner && <ValidationBanner type="sanctioned" />}
              {showBridgeRecipientError && (
                <ValidationBanner
                  type="error"
                  error={bridgeRecipientError}
                  variant="recipient"
                  excludeRecipientRequired
                />
              )}
              {showBridgeRecipientWarning && (
                <ValidationBanner
                  type="warning"
                  warning={bridgeRecipientWarning}
                  variant="recipient"
                />
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
