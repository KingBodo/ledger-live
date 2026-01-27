import React from "react";
import { useTranslation } from "~/context/Locale";
import { AddressInput } from "@ledgerhq/lumen-ui-rnative";

type RecipientAddressInputProps = Readonly<{
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
  onQrCodeScan?: () => void;
}>;

export function RecipientAddressInput({
  value,
  onChangeText,
  onClear,
  placeholder,
  onQrCodeScan,
}: RecipientAddressInputProps) {
  const { t } = useTranslation();

  return (
    <AddressInput
      value={value}
      onChangeText={onChangeText}
      onClear={onClear}
      prefix={t("newSendFlow.to")}
      placeholder={placeholder ?? t("newSendFlow.enterAddressOrENS")}
      onQrCodeClick={onQrCodeScan}
    />
  );
}
