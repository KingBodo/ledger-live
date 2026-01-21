import { getBlock } from "./getBlock";

const mockGetLedgerByIndex = jest.fn();
jest.mock("../network", () => ({
  getLedgerByIndex: (index: number) => mockGetLedgerByIndex(index),
}));

describe("getBlock", () => {
  afterEach(() => {
    mockGetLedgerByIndex.mockClear();
  });

  it("returns block info with correct height, hash, and time", async () => {
    // Given
    const blockIndex = 12345;
    const mockLedgerHash = "ABC123DEF456";
    const mockCloseTimeIso = "2024-06-01T12:34:56Z";
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: blockIndex,
      ledger: {
        ledger_hash: mockLedgerHash,
        close_time_iso: mockCloseTimeIso,
        transactions: [],
      },
    });

    // When
    const result = await getBlock(blockIndex);

    // Then
    expect(mockGetLedgerByIndex).toHaveBeenCalledWith(blockIndex);
    expect(result.info).toEqual({
      height: blockIndex,
      hash: mockLedgerHash,
      time: new Date(mockCloseTimeIso),
    });
    expect(result.transactions).toEqual([]);
  });

  it("returns early with empty transactions for index <= 0", async () => {
    // When
    const resultZero = await getBlock(0);
    const resultNegative = await getBlock(-1);

    // Then
    expect(mockGetLedgerByIndex).not.toHaveBeenCalled();
    expect(resultZero).toEqual({ info: { height: 0 }, transactions: [] });
    expect(resultNegative).toEqual({ info: { height: -1 }, transactions: [] });
  });

  it("maps transactions with XRP balance changes correctly (fee excluded from sender)", async () => {
    // Given
    const blockIndex = 12345;
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: blockIndex,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_HASH_1",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "12",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  ModifiedNode: {
                    LedgerEntryType: "AccountRoot",
                    FinalFields: {
                      Account: "rRecipient456",
                      Balance: "1000000000", // received 1 XRP
                    },
                    PreviousFields: {
                      Balance: "0",
                    },
                  },
                },
                {
                  ModifiedNode: {
                    LedgerEntryType: "AccountRoot",
                    FinalFields: {
                      Account: "rSender123",
                      Balance: "8999999988", // sent 1 XRP (1000000) + 12 drops fee = -1000000012
                    },
                    PreviousFields: {
                      Balance: "10000000000",
                    },
                  },
                },
              ],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(blockIndex);

    // Then
    const tx = result.transactions[0];
    expect(tx.hash).toBe("TX_HASH_1");
    expect(tx.failed).toBe(false);
    expect(tx.fees).toBe(BigInt(12));
    expect(tx.feesPayer).toBe("rSender123");
    expect(tx.operations).toHaveLength(2);

    expect(tx.operations[0]).toEqual({
      type: "transfer",
      address: "rRecipient456",
      asset: {
        type: "native",
        name: "XRP",
      },
      amount: BigInt(1000000000),
    });

    expect(tx.operations[1]).toEqual({
      type: "transfer",
      address: "rSender123",
      asset: {
        type: "native",
        name: "XRP",
      },
      amount: BigInt(-1000000000),
    });
  });

  it("marks transaction as failed when TransactionResult is not tesSUCCESS", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "FAILED_TX",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "12",
            },
            meta: {
              TransactionResult: "tecINSUFFICIENT_RESERVE",
              AffectedNodes: [],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].failed).toBe(true);
    expect(result.transactions[0].operations).toEqual([]);
  });

  it("handles transactions with empty AffectedNodes gracefully", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_EMPTY_NODES",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].hash).toBe("TX_EMPTY_NODES");
    expect(result.transactions[0].failed).toBe(false);
    expect(result.transactions[0].operations).toEqual([]);
  });

  it("creates 'other' operations for non-AccountRoot ledger entry types", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_OTHER_TYPES",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  ModifiedNode: {
                    LedgerEntryType: "RippleState",
                    FinalFields: { Balance: "100" },
                    PreviousFields: { Balance: "0" },
                  },
                },
                {
                  ModifiedNode: {
                    LedgerEntryType: "DirectoryNode",
                    FinalFields: {},
                    PreviousFields: {},
                  },
                },
              ],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].operations).toHaveLength(2);
    expect(result.transactions[0].operations[0].type).toBe("other");
    expect(result.transactions[0].operations[1].type).toBe("other");
  });

  it("ignores DeletedNode entries for AccountRoot (no transfer created)", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_DELETED",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  DeletedNode: {
                    LedgerEntryType: "AccountRoot",
                    FinalFields: {
                      Account: "rDeleted",
                      Balance: "0",
                    },
                  },
                },
              ],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].operations).toEqual([]);
  });

  it("ignores zero balance changes", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_NO_CHANGE",
            tx_json: {
              TransactionType: "Payment",
              Account: "rSender123",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  ModifiedNode: {
                    LedgerEntryType: "AccountRoot",
                    FinalFields: {
                      Account: "rAccount",
                      Balance: "1000000",
                    },
                    PreviousFields: {
                      Balance: "1000000",
                    },
                  },
                },
              ],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].operations).toEqual([]);
  });

  it("handles CreatedNode for new accounts", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_NEW_ACCOUNT",
            tx_json: {
              TransactionType: "Payment",
              Account: "rFunder",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  CreatedNode: {
                    LedgerEntryType: "AccountRoot",
                    NewFields: {
                      Account: "rNewAccount",
                      Balance: "20000000",
                    },
                  },
                },
              ],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions[0].operations).toHaveLength(1);
    expect(result.transactions[0].operations[0]).toEqual({
      type: "transfer",
      address: "rNewAccount",
      asset: {
        type: "native",
        name: "XRP",
      },
      amount: BigInt(20000000),
    });
  });

  it("includes non-Payment transaction types (AccountSet, TrustSet, OfferCreate)", async () => {
    // Given
    mockGetLedgerByIndex.mockResolvedValue({
      ledger_index: 12345,
      ledger: {
        ledger_hash: "HASH",
        close_time_iso: "2024-06-01T12:34:56Z",
        transactions: [
          {
            hash: "TX_ACCOUNT_SET",
            tx_json: {
              TransactionType: "AccountSet",
              Account: "rAccountOwner",
              Fee: "15",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [],
            },
            validated: true,
          },
          {
            hash: "TX_TRUST_SET",
            tx_json: {
              TransactionType: "TrustSet",
              Account: "rTrustLineOwner",
              Fee: "12",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [
                {
                  ModifiedNode: {
                    LedgerEntryType: "RippleState",
                    FinalFields: { Balance: "1000" },
                    PreviousFields: { Balance: "0" },
                  },
                },
              ],
            },
            validated: true,
          },
          {
            hash: "TX_OFFER_CREATE",
            tx_json: {
              TransactionType: "OfferCreate",
              Account: "rTrader",
              Fee: "10",
            },
            meta: {
              TransactionResult: "tesSUCCESS",
              AffectedNodes: [],
            },
            validated: true,
          },
        ],
      },
    });

    // When
    const result = await getBlock(12345);

    // Then
    expect(result.transactions).toHaveLength(3);

    expect(result.transactions[0].hash).toBe("TX_ACCOUNT_SET");
    expect(result.transactions[0].fees).toBe(15n);
    expect(result.transactions[0].feesPayer).toBe("rAccountOwner");
    expect(result.transactions[0].operations).toEqual([]);

    expect(result.transactions[1].hash).toBe("TX_TRUST_SET");
    expect(result.transactions[1].fees).toBe(12n);
    expect(result.transactions[1].feesPayer).toBe("rTrustLineOwner");
    expect(result.transactions[1].operations).toHaveLength(1);
    expect(result.transactions[1].operations[0].type).toBe("other");

    expect(result.transactions[2].hash).toBe("TX_OFFER_CREATE");
    expect(result.transactions[2].fees).toBe(10n);
    expect(result.transactions[2].feesPayer).toBe("rTrader");
    expect(result.transactions[2].operations).toEqual([]);
  });
});
