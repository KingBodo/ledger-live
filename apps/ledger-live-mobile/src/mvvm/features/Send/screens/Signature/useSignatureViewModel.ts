import { useCallback, useMemo, useState } from "react";
import type { Operation } from "@ledgerhq/types-live";
import { useSendFlowData, useSendFlowActions } from "../../context/SendFlowContext";

type SigningStatus = "idle" | "connecting" | "signing" | "broadcasting" | "success" | "error";

export function useSignatureViewModel() {
  const data = useSendFlowData();
  const actions = useSendFlowActions();
  const [signingStatus, setSigningStatus] = useState<SigningStatus>("idle");
  const [isDeviceConnected, _setIsDeviceConnected] = useState(false);

  const state = useMemo(
    () => ({
      signingStatus,
      isDeviceConnected,
      transaction: data.state.transaction.transaction,
      account: data.state.account.account,
      parentAccount: data.state.account.parentAccount,
      operationState: data.state.operation,
      currency: data.state.account.currency,
      isLoading: data.state.isLoading,
    }),
    [signingStatus, isDeviceConnected, data.state],
  );

  const connectDevice = useCallback(() => {
    setSigningStatus("connecting");
  }, []);

  const startSigning = useCallback(() => {
    setSigningStatus("signing");
  }, []);

  const broadcastTransaction = useCallback(() => {
    setSigningStatus("broadcasting");
  }, []);

  const handleSuccess = useCallback(
    (operation: Operation) => {
      setSigningStatus("success");
      actions.operation.onOperationBroadcasted(operation);
      actions.status.setSuccess();
    },
    [actions],
  );

  const handleError = useCallback(
    (error: Error) => {
      setSigningStatus("error");
      actions.operation.onTransactionError(error);
      actions.status.setError();
    },
    [actions],
  );

  const handleSigned = useCallback(() => {
    actions.operation.onSigned();
    setSigningStatus("broadcasting");
  }, [actions]);

  const retry = useCallback(() => {
    setSigningStatus("idle");
    actions.operation.onRetry();
    actions.status.resetStatus();
  }, [actions]);

  return {
    state,
    actions: {
      connectDevice,
      startSigning,
      broadcastTransaction,
      handleSuccess,
      handleError,
      handleSigned,
      retry,
      close: actions.close,
    },
  };
}
