import { useCallback, useMemo } from "react";
import { useNavigation } from "@react-navigation/native";
import { ScreenName } from "~/const";
import { useSendFlowData, useSendFlowActions } from "../../context/SendFlowContext";

export function useRecipientViewModel() {
  const data = useSendFlowData();
  const actions = useSendFlowActions();
  const navigation = useNavigation();

  const state = useMemo(
    () => ({
      searchValue: data.recipientSearch.value,
      accountName: data.state.account.account?.name ?? null,
      currencyId: data.state.account.currency?.id ?? null,
      supportsDomainResolution: data.uiConfig.recipientSupportsDomain,
      supportsMemo: data.uiConfig.hasMemo,
      isLoading: data.state.isLoading,
    }),
    [data],
  );

  const setSearchValue = useCallback(
    (value: string) => {
      data.recipientSearch.setValue(value);
    },
    [data.recipientSearch],
  );

  const clearSearch = useCallback(() => {
    data.recipientSearch.clear();
  }, [data.recipientSearch]);

  const selectRecipient = useCallback(
    (address: string, ensName?: string) => {
      actions.transaction.setRecipient({ address, ensName });
      navigation.navigate(ScreenName.SendFlowAmount as never);
    },
    [actions.transaction, navigation],
  );

  const handleContinue = useCallback(() => {
    const address = data.recipientSearch.value.trim();
    if (address) {
      selectRecipient(address);
    }
  }, [data.recipientSearch.value, selectRecipient]);

  return {
    state,
    actions: {
      setSearchValue,
      clearSearch,
      selectRecipient,
      handleContinue,
      close: actions.close,
    },
  };
}
