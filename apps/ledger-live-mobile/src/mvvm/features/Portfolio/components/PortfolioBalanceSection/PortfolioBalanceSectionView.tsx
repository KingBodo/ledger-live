import React, { useCallback } from "react";
import { InfiniteLoader } from "@ledgerhq/native-ui";
import { AmountDisplay, Box, Text } from "@ledgerhq/lumen-ui-rnative";
import type { FormattedValue } from "@ledgerhq/lumen-ui-rnative";
import { LumenViewStyle } from "@ledgerhq/lumen-ui-rnative/styles";
import { formatCurrencyUnitFragment } from "@ledgerhq/live-common/currencies/index";
import { BigNumber } from "bignumber.js";
import { useSelector } from "~/context/hooks";
import { useTranslation, useLocale } from "~/context/Locale";
import { discreetModeSelector } from "~/reducers/settings";
import Delta from "~/components/Delta";
import { PortfolioBalanceSectionViewProps } from "./types";

const containerStyle: LumenViewStyle = {
  alignItems: "center",
  justifyContent: "center",
  paddingTop: "s56",
};

const rowStyle: LumenViewStyle = {
  flexDirection: "row",
  alignItems: "center",
  marginTop: "s8",
};

export const PortfolioBalanceSectionView = ({
  state,
  balance,
  countervalueChange,
  unit,
  isBalanceAvailable,
}: PortfolioBalanceSectionViewProps) => {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const discreet = useSelector(discreetModeSelector);

  const formatter = useCallback(
    (value: number): FormattedValue =>
      formatCurrencyUnitFragment(unit, new BigNumber(value), {
        locale,
        showCode: true,
      }),
    [unit, locale],
  );

  if (state === "noSigner") {
    return (
      <Box lx={containerStyle} testID="portfolio-balance-no-signer">
        <Text
          typography="heading1SemiBold"
          lx={{ color: "base", textAlign: "center" }}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {t("portfolio.balance.noSigner")}
        </Text>
      </Box>
    );
  }

  if (state === "noFund") {
    return (
      <Box lx={containerStyle} testID="portfolio-balance-no-fund">
        <Text
          typography="heading1SemiBold"
          lx={{ color: "base", textAlign: "center" }}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {t("portfolio.balance.noFund")}
        </Text>
      </Box>
    );
  }

  if (!isBalanceAvailable) {
    return (
      <Box lx={{ ...containerStyle, paddingBottom: "s64" }} testID="portfolio-balance-loading">
        <AmountDisplay
          key={unit.code}
          value={0}
          formatter={formatter}
          hidden
          testID="portfolio-balance-amount"
        />
        <Box lx={{ ...rowStyle, minHeight: "s24" }}>
          <InfiniteLoader size={20} />
        </Box>
      </Box>
    );
  }

  return (
    <Box lx={{ ...containerStyle, paddingBottom: "s64" }} testID="portfolio-balance-normal">
      <AmountDisplay
        key={unit.code}
        value={balance}
        formatter={formatter}
        hidden={discreet}
        testID="portfolio-balance-amount"
      />
      <Box lx={rowStyle}>
        <Delta
          percent
          show0Delta
          valueChange={countervalueChange}
          testID="portfolio-balance-delta"
        />
      </Box>
    </Box>
  );
};
