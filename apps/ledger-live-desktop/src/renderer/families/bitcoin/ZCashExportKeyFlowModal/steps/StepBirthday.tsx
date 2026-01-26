import React, { useCallback, useState } from "react";
import invariant from "invariant";
import { Trans } from "react-i18next";
import styled from "styled-components";
import { Text, Alert } from "@ledgerhq/react-ui";
import { Checkbox } from "@ledgerhq/lumen-ui-react";
import TrackPage from "~/renderer/analytics/TrackPage";
import Box from "~/renderer/components/Box";
import Label from "~/renderer/components/Label";
import type { StepProps } from "../types";
import { DatePicker } from "../shared/DatePicker";

const ZCASH_ACTIVATION_DATE = new Date("2016-10-28");

const Container = styled(Box).attrs(() => ({
  grow: true,
  color: "neutral.c100",
}))<{
  shouldSpace?: boolean;
}>`
  justify-content: ${p => (p.shouldSpace ? "space-between" : "center")};
  align-items: ${p => p.alignItems || "center"};
`;

function StepBirthday({ t, account }: Readonly<StepProps>) {
  invariant(account, "account required");

  const today = new Date();
  const [birthday, setBirthday] = useState<string>(today.toISOString().split("T")[0]);
  const [invalidBirthday, setInvalidBirthday] = useState<string | undefined>(undefined);
  const [isSyncFromZeroEnabled, setIsSyncFromZeroEnabled] = useState<boolean>(false);
  const [syncFromZero, setSyncFromZero] = useState<boolean>(false);

  const handleBirthdayChange = useCallback((value: string) => {
    setBirthday(value);
    if (isNaN(new Date(value).getDate()) || new Date(value) < ZCASH_ACTIVATION_DATE) {
      setInvalidBirthday(t("zcash.shielded.flows.export.steps.birthday.error"));
      return;
    }
    setInvalidBirthday(undefined);
  }, []);

  const handleSyncFromZero = useCallback(() => {
    setIsSyncFromZeroEnabled(!isSyncFromZeroEnabled);
    setSyncFromZero(!syncFromZero);
  }, [syncFromZero]);

  return (
    <Container alignItems="flex-start">
      <TrackPage
        category="Export ZCash key"
        name="Step birthday"
        flow="exportUfvk"
        currency="zcash"
      />
      <Alert
        type={"info"}
        containerProps={{ p: 12, borderRadius: 8 }}
        renderContent={() => (
          <Text
            variant="paragraphLineHeight"
            fontWeight="semiBold"
            color="neutral.c100"
            fontSize={13}
          >
            <Trans i18nKey="zcash.shielded.flows.export.steps.birthday.text" />
            <b>
              {" "}
              <Trans i18nKey="zcash.shielded.flows.export.steps.birthday.cta" />
            </b>
          </Text>
        )}
      />
      <Box flow={1} py={12}>
        <Label>{t("zcash.shielded.flows.export.steps.birthday.label")}</Label>
        <DatePicker
          value={birthday}
          disabled={isSyncFromZeroEnabled}
          error={!!invalidBirthday}
          errorMessage={t("zcash.shielded.flows.export.steps.birthday.error")}
          onChange={handleBirthdayChange}
        />
      </Box>
      <Box horizontal fontSize={14}>
        <Checkbox
          name="zcash-birthday-checkbox"
          checked={syncFromZero}
          onCheckedChange={handleSyncFromZero}
          style={{ marginRight: 10 }}
        />
        <Trans
          i18nKey="zcash.shielded.flows.export.steps.birthday.syncFromZero"
          style={{ fontSize: 12 }}
        />
      </Box>
    </Container>
  );
}

export default StepBirthday;
