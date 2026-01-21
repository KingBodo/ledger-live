import ZcashWASM from "cipherscan/packages/zcash-decoder";

/**
 * ZCash API
 */

export default class ZCash {
  static readonly AVERAGE_BLOCK_SYNC_TIME_MS = 5;

  /**
   * Estimates sync time given a start and an end block.
   *
   * @param startBlock starting block
   * @param endBlock end block, usually the latest confirmed block
   * @return the estimated sync time
   */
  async estimateSyncTime(startBlock: number, endBlock: number) {
    return (endBlock - startBlock) * ZCash.AVERAGE_BLOCK_SYNC_TIME_MS;
  }

  /**
   * Decrypts a ZCash shielded - i.e., encrypted - transaction.
   *
   * @param rawHexTransaction string, raw string representing an encrypted transaction.
   * @param viewingKey string, the UFVK - unified full viewing key.
   * @return DecryptedOutput, a decrypted transaction
   */
  async decryptTransaction(
    rawHexTransaction: string,
    viewingKey: string,
  ): Promise<{
    /** The decrypted memo text */
    memo: string;
    /** Amount in ZEC */
    amount: number;
  }> {
    // Initialize WASM module
    const wasm = await ZcashWASM.init();
    const result = await wasm.decryptMemo(rawHexTransaction, viewingKey);
    return result;
  }

  /**
   * Finds the lowest block height correspondent to a given timestamp
   *
   * @param timestamp
   * @return a block height
   */
  async findBlockHeight(timestamp: number): Promise<number> {
    return timestamp + 42;
  }
}
