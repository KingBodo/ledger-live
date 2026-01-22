import ZCash from "../src/ZCash";
import { testAccount1, blockWithMyTx, txShieldedMine, blockWithoutMyTx, decryptedMemo, blockWithoutAnyTx } from "./testAccounts";
import { server } from "../mocks/node";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("estimateSyncTime", () => {
  test("estimates the sync time", async () => {
    const zcash = new ZCash();
    const estimatedSyncTime = await zcash.estimateSyncTime(5, 10);
    expect(estimatedSyncTime).toEqual(25);
  });
});

describe("findBlockHeight", () => {
  test("finds the lowest block height", async () => {
    const zcash = new ZCash();
    const height = await zcash.findBlockHeight(1234);
    expect(height).toEqual(1276);
  });
});

describe("decryptTransaction", () => {
  test("fails to decrypt memo: UFVK decode failed", async () => {
    const zcash = new ZCash();
    zcash
      .decryptTransaction("transaction", "viewingkey")
      .catch(error =>
        expect(error.message).toMatch("Failed to decrypt memo: UFVK decode failed: NotUnified"),
      );
  });

  test("fails to decrypt memo: hex decode failed", async () => {
    const zcash = new ZCash();
    zcash
      .decryptTransaction("transaction", testAccount1.viewingKey)
      .catch(error =>
        expect(error.message).toMatch("Failed to decrypt memo: Hex decode failed: OddLength"),
      );
  });

  test("decrypts an encrypted transaction memo", async () => {
    const zcash = new ZCash();
    const height = await zcash.decryptTransaction(txShieldedMine.hex, testAccount1.viewingKey);
    expect(height).toEqual(decryptedMemo);
  });
});

describe("findShieldedTxsInBlock", () => {
  test("retrieves a list of transactions for the viewing key", async () => {
    const zcash = new ZCash();
    const transactions = await zcash.findShieldedTxsInBlock(blockWithMyTx.hash, testAccount1.viewingKey);

    expect(transactions).toEqual([{
      id: txShieldedMine.txid,
      hex: txShieldedMine.hex,
      height: blockWithMyTx.height,
      blockHash: txShieldedMine.blockhash,
      time: blockWithMyTx.time,
      fee: txShieldedMine.orchard.valueBalance,
      type: "IN", // TODO
      senders: [], // TODO
      recipients: [], // TODO
      decryptedData: decryptedMemo,
    }]);
  });

  test("retrieves an empty list of transactions when viewing key doesn't match any", async () => {
    const zcash = new ZCash();
    const transactions = await zcash.findShieldedTxsInBlock(blockWithoutMyTx.hash, testAccount1.viewingKey);
    expect(transactions).toEqual([]);
  });

  test("edge case: retrieves an empty list when the block doesn't have tx", async () => {
    const zcash = new ZCash();
    const transactions = await zcash.findShieldedTxsInBlock(blockWithoutAnyTx.hash, testAccount1.viewingKey);
    expect(transactions).toEqual([]);
  });
});
