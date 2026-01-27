import type { CredentialDeploymentTransaction as WebSDKCredentialDeploymentTransaction } from "@ledgerhq/concordium-sdk-adapter";
import { AccountOnboardStatus } from "@ledgerhq/types-live";
import { ConcordiumAccount } from "./bridge";

export { AccountOnboardStatus };

export type ConcordiumOnboardProgress = {
  status: AccountOnboardStatus;
};

export type ConcordiumOnboardResult = {
  account: ConcordiumAccount;
};

export enum ConcordiumPairingStatus {
  INIT = "INIT",
  PREPARE = "PREPARE",
  SUCCESS = "SUCCESS",
  ERROR = "ERROR",
}

export type ConcordiumPairingProgress = {
  sessionTopic?: string | null;
  status: ConcordiumPairingStatus;
  walletConnectUri?: string | null;
};

/**
 * Credential deployment transaction (re-exported from SDK).
 */
export type CredentialDeploymentTransaction = WebSDKCredentialDeploymentTransaction;
