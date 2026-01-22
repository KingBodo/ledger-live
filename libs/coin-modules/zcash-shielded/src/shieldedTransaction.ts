import type { DecryptedOutput } from "cipherscan/packages/zcash-decoder";
import { RawTransaction } from "./jsonRpcClient";

export type ShieldedTransaction = {
  id: string;
  hex: string;
  height: number;
  blockHash: string;
  time: number;
  fee: number; // BigNumber as string
  type: "IN" | "OUT";
  senders: string[];
  recipients: string[];
  encryptedData?: string; // Encrypted transaction data before decryption
  decryptedData?: DecryptedOutput; // Decrypted transaction data
};

export const toShieldedTransaction = (
  tx: RawTransaction,
  decryptedOutput: DecryptedOutput,
): ShieldedTransaction => ({
  id: tx.txid,
  hex: tx.hex,
  height: tx.height,
  blockHash: tx.blockhash,
  time: tx.time,
  fee: tx.orchard.valueBalance,
  type: "IN", // TODO
  senders: [],
  recipients: [],
  decryptedData: {
    amount: decryptedOutput.amount,
    memo: decryptedOutput.memo,
  },
});
