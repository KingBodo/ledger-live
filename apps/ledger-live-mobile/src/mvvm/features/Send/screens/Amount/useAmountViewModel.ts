import { useCallback, useMemo } from "react";
import { useNavigation } from "@react-navigation/native";
import { ScreenName } from "~/const";
import { useSendFlowData, useSendFlowActions } from "../../context/SendFlowContext";
import type BigNumber from "bignumber.js";

export function useAmountViewModel() {
  const data = useSendFlowData();
  const actions = useSendFlowActions();
  const navigation = useNavigation();

  const state = useMemo(
    () => ({
      recipient: data.state.transaction.transaction?.recipient ?? null,
      amount: data.state.transaction.transaction?.amount ?? null,
      balance: data.state.account.account?.balance ?? null,
      currencyId: data.state.account.currency?.id ?? null,
      supportsFeeOptions: data.uiConfig.hasFeePresets,
      supportsCustomFees: data.uiConfig.hasCustomFees,
      supportsMemo: data.uiConfig.hasMemo,
      supportsCoinControl: data.uiConfig.hasCoinControl,
      bridgeStatus: data.state.transaction.status,
      bridgeError: data.state.transaction.bridgeError,
      bridgePending: data.state.transaction.bridgePending,
      isLoading: data.state.isLoading,
    }),
    [data],
  );

  const setAmount = useCallback(
    (amount: BigNumber) => {
      actions.transaction.updateTransaction(tx => ({
        ...tx,
        amount,
      }));
    },
    [actions.transaction],
  );

  const setMaxAmount = useCallback(() => {
    // TODO: Calculate max sendable amount from status.estimatedMaxSpendable
  }, []);

  const handleContinue = useCallback(() => {
    const amount = data.state.transaction.transaction?.amount;
    if (amount && amount.gt(0)) {
      navigation.navigate(ScreenName.SendFlowConfirmation as never);
    }
  }, [data.state.transaction.transaction?.amount, navigation]);

  return {
    state,
    actions: {
      setAmount,
      setMaxAmount,
      handleContinue,
      close: actions.close,
    },
  };
}
