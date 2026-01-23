import React from "react";
import invariant from "invariant";
import { Trans } from "react-i18next";
import styled from "styled-components";
import { Text, Alert } from "@ledgerhq/react-ui";
import TrackPage from "~/renderer/analytics/TrackPage";
import Box from "~/renderer/components/Box";
import Button from "~/renderer/components/Button";
import type { StepProps } from "../types";

const Container = styled(Box).attrs(() => ({
  alignItems: "center",
  grow: true,
  color: "neutral.c100",
}))<{
  shouldSpace?: boolean;
}>`
  justify-content: ${p => (p.shouldSpace ? "space-between" : "center")};
`;

function StepUfvk({ account }: Readonly<StepProps>) {
  invariant(account, "account required");

  return (
    <Container>
      <TrackPage category="Export ZCash key" name="Step UFVK" flow="exportUfvk" currency="zcash" />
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
            <Trans i18nKey="zcash.shielded.flows.export.steps.ufvk.text" />
          </Text>
        )}
      />
    </Container>
  );
}

export default StepUfvk;
