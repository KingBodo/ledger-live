import { useCallback, useMemo } from "react";
import { useNavigation } from "@react-navigation/native";
import { ScreenName } from "~/const";
import { useSendFlowData, useSendFlowActions } from "../../context/SendFlowContext";

export function useConfirmationViewModel() {
  const data = useSendFlowData();
  const actions = useSendFlowActions();
  const navigation = useNavigation();

  const state = useMemo(() => {
    const transaction = data.state.transaction.transaction;
    const currency = data.state.account.currency;
    const status = data.state.transaction.status;

    return {
      recipientAddress: transaction?.recipient ?? null,
      amount: transaction?.amount ?? null,
      formattedAmount: transaction?.amount?.toString() ?? null,
      formattedFees: status?.estimatedFees?.toString() ?? null,
      accountName: currency?.name ?? null,
      currencyId: currency?.id ?? null,
      isReady: Boolean(transaction?.recipient && transaction?.amount?.gt(0)),
      hasErrors: Object.keys(status?.errors ?? {}).length > 0,
      errors: status?.errors,
      warnings: status?.warnings,
      isLoading: data.state.isLoading,
    };
  }, [data.state]);

  const editRecipient = useCallback(() => {
    navigation.navigate(ScreenName.SendFlowRecipient as never);
  }, [navigation]);

  const editAmount = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleConfirm = useCallback(() => {
    if (state.isReady && !state.hasErrors) {
      navigation.navigate(ScreenName.SendFlowSignature as never);
    }
  }, [state.isReady, state.hasErrors, navigation]);

  return {
    state,
    actions: {
      editRecipient,
      editAmount,
      handleConfirm,
      close: actions.close,
    },
  };
}
