import { CryptoCurrency } from "@ledgerhq/types-cryptoassets";
import { apiClient } from "../network/api";
import { deserializeTransaction } from "./utils";

export async function broadcast({
  currency,
  signedTx,
}: {
  currency: CryptoCurrency;
  signedTx: string;
}): Promise<string> {
  // get authorization and feeAuthorization from signature
  const { authorization, feeAuthorization } = deserializeTransaction(signedTx);

  // FIXME: get/mock jwt
  const jwt = "";

  const res = await apiClient.submitDelegatedProvingRequest({
    currency,
    // @ts-expect-error - temporary FIXME:
    authorization,
    // @ts-expect-error - temporary FIXME:
    feeAuthorization,
    jwt,
    broadcast: true,
  });

  return res.transaction.id;
}
