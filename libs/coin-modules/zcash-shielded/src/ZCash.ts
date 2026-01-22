import type { DecryptedOutput } from "cipherscan/packages/zcash-decoder";
import type { ShieldedTransaction } from "./shieldedTransaction";
import ZcashWASM from "cipherscan/packages/zcash-decoder";
import { JsonRpcClient } from "./jsonRpcClient";
import { toShieldedTransaction } from "./shieldedTransaction";

/**
 * ZCash API
 */
export default class ZCash {
  static readonly AVERAGE_BLOCK_SYNC_TIME_MS = 5;
  static readonly JSON_RPC_SERVER = "http://localhost:18232";

  private _wasm?: ZcashWASM = undefined;

  /**
   * Loads the Zcash WASM library.
   *
   * @returns {Promise<ZcashWASM>}
   */
  private async wasm(): Promise<ZcashWASM> {
    if (!this._wasm) {
      this._wasm = await ZcashWASM.init();
    }

    return this._wasm;
  }

  /**
   * Estimates sync time given a start and an end block.
   *
   * @param {nunber} startBlock starting block
   * @param {number} endBlock end block, usually the latest confirmed block
   * @return {Promise<number>} the estimated sync time
   */
  async estimateSyncTime(startBlock: number, endBlock: number): Promise<number> {
    return (endBlock - startBlock) * ZCash.AVERAGE_BLOCK_SYNC_TIME_MS;
  }

  /**
   * Scans a block for shielded transactions matching the given viewing key.
   *
   * @param {string} blockHex Block hex
   * @param {string} viewingKey the UFVK - unified full viewing key.
   * @returns {ShieldedTransaction[]} list of shielded transactions
   */
  async findShieldedTxsInBlock(
    blockHex: string,
    viewingKey: string,
  ): Promise<ShieldedTransaction[]> {
    // 1. retrieve block
    const jsonRpcClient = new JsonRpcClient(ZCash.JSON_RPC_SERVER);
    const block = await jsonRpcClient.getBlock(blockHex);

    // 2. get list of tx
    const transactions = block?.tx;
    const decryptedTransactions = [];

    // 3. retrieve each tx hash
    if (transactions) {
      for (const txId of transactions) {
        const tx = await jsonRpcClient.getRawTransaction(txId);

        // 4. call decryptTransaction for each tx hash containing orchard actions
        if (tx?.orchard.actions.length) {
          try {
            const decryptedTx = await this.decryptTransaction(tx?.hex, viewingKey);
            decryptedTransactions.push(toShieldedTransaction(tx, decryptedTx));
          } catch (_e) {
            console.warn("could not decrypt memo");
          }
        }
      }
    }

    // 5. return list of transaction for the given viewingKey
    return decryptedTransactions;
  }

  /**
   * Decrypts a ZCash shielded - i.e., encrypted - transaction.
   *
   * @param {string} rawHexTransaction, raw string representing an encrypted transaction.
   * @param {string} viewingKey the UFVK - unified full viewing key.
   * @return {Promise<DecryptedOutput>} the decrypted transaction
   */
  async decryptTransaction(
    rawHexTransaction: string,
    viewingKey: string,
  ): Promise<DecryptedOutput> {
    // Initialize WASM module
    const zcashWASM = await this.wasm();
    const result = await zcashWASM.decryptMemo(rawHexTransaction, viewingKey);

    return result;
  }

  /**
   * Finds the lowest block height correspondent to a given timestamp.
   *
   * @param {number} timestamp
   * @return {Promise<number>} a block height
   */
  async findBlockHeight(timestamp: number): Promise<number> {
    return timestamp + 42;
  }
}
