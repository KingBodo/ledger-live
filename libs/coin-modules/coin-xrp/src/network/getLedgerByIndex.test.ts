import network from "@ledgerhq/live-network";
import coinConfig, { type XrpCoinConfig } from "../config";
import { getLedgerByIndex } from ".";

jest.mock("@ledgerhq/live-network");

describe("getLedgerByIndex", () => {
  beforeAll(() => {
    coinConfig.setCoinConfig(
      () =>
        ({
          node: "",
        }) as XrpCoinConfig,
    );
  });

  it("returns a ledger with transactions for a valid index (block example)", async () => {
    // Given - mock with correct XrplOperation structure (tx_json and meta nesting)
    const blockIndex = 101665314;
    const mockLedgerHash = "ABC123DEF456";
    const mockTxHash = "TXHASH1";
    (network as jest.Mock).mockResolvedValue({
      data: {
        result: {
          status: "success",
          ledger_index: blockIndex,
          ledger: {
            ledger_hash: mockLedgerHash,
            close_time_iso: "2024-06-01T12:34:56Z",
            transactions: [
              {
                ledger_hash: mockLedgerHash,
                hash: mockTxHash,
                close_time_iso: "2024-06-01T12:34:56Z",
                meta: {
                  TransactionIndex: 0,
                  TransactionResult: "tesSUCCESS",
                  AffectedNodes: [],
                },
                tx_json: {
                  TransactionType: "Payment",
                  Account: "rEXAMPLE1",
                  Destination: "rEXAMPLE2",
                  Amount: "1000",
                  Fee: "12",
                  Flags: 0,
                  Sequence: 1,
                  SigningPubKey: "ED000000",
                  date: 739459200,
                  ledger_index: blockIndex,
                },
                validated: true,
              },
            ],
          },
        },
      },
    });

    // When
    const result = await getLedgerByIndex(blockIndex);

    // Then
    expect(result.ledger_index).toBe(blockIndex);
    expect(result.ledger.ledger_hash).toBe(mockLedgerHash);
    expect(Array.isArray(result.ledger.transactions)).toBe(true);
    expect(result.ledger.transactions.length).toBe(1);
    expect(result.ledger.transactions[0]).toMatchObject({
      hash: mockTxHash,
      tx_json: {
        TransactionType: "Payment",
        Account: "rEXAMPLE1",
        Destination: "rEXAMPLE2",
        Amount: "1000",
      },
      meta: {
        TransactionResult: "tesSUCCESS",
      },
    });
  });
});
