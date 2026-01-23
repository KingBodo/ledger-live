import React, { useMemo, useCallback, useEffect, useState } from "react";
import invariant from "invariant";
import { firstValueFrom } from "rxjs";
import { Trans } from "react-i18next";
import { getMainAccount } from "@ledgerhq/live-common/account/helpers";
import { Device } from "@ledgerhq/live-common/hw/actions/types";
import { getAccountBridge } from "@ledgerhq/live-common/bridge/index";
import { DisconnectedDevice } from "@ledgerhq/errors";
import DeviceAction from "~/renderer/components/DeviceAction";
import { HOOKS_TRACKING_LOCATIONS } from "~/renderer/analytics/hooks/variables";
import useConnectAppAction from "~/renderer/hooks/useConnectAppAction";
import useTheme from "~/renderer/hooks/useTheme";
import Box from "~/renderer/components/Box";
import { renderVerifyUnwrapped, Title } from "~/renderer/components/DeviceAction/rendering";
import TrackPage from "~/renderer/analytics/TrackPage";
import type { StepProps } from "../types";

export default function StepDevice(props: StepProps) {
  const { account } = props;
  const [deviceIsReady, setDeviceIsReady] = useState(false);

  const mainAccount = account ? getMainAccount(account) : null;
  const action = useConnectAppAction();

  const request = useMemo(
    () => ({
      account: mainAccount || undefined,
    }),
    [mainAccount],
  );

  return deviceIsReady ? (
    <StepExport {...props} />
  ) : (
    <DeviceAction
      action={action}
      request={request}
      onResult={() => setDeviceIsReady(true)}
      analyticsPropertyFlow="exportUfvk"
      location={HOOKS_TRACKING_LOCATIONS.receiveModal}
    />
  );
}

const StepExport = (props: StepProps) => {
  const { account, device, isUfvkExported, transitionTo, onUfvkExported, onUfvkExportError } =
    props;

  const mainAccount = account ? getMainAccount(account) : null;
  invariant(account && mainAccount, "No account given");

  const requestUfvkFromDevice = useCallback(async () => {
    try {
      if (!device) {
        throw new DisconnectedDevice();
      }

      await firstValueFrom(
        getAccountBridge(mainAccount).receive(mainAccount, {
          deviceId: device.deviceId,
          verify: true,
        }),
      );

      onUfvkExported("ufvk");
      transitionTo("confirmation");
    } catch (error) {
      onUfvkExportError(error as Error);
    }
  }, [device, mainAccount, transitionTo, onUfvkExported, onUfvkExportError]);

  useEffect(() => {
    if (!isUfvkExported) {
      requestUfvkFromDevice();
    }
  }, [isUfvkExported, requestUfvkFromDevice]);

  return (
    <Box px={2}>
      <TrackPage
        category="Export ZCash key"
        name="Step device"
        flow="exportUfvk"
        currency="zcash"
      />
      {
        device ? <ExportUfvkOnDevice device={device} /> : null // should not happen
      }
    </Box>
  );
};

const ExportUfvkOnDevice = ({ device }: { device: Device }) => {
  const type = useTheme().theme;

  return (
    <>
      {renderVerifyUnwrapped({
        modelId: device.modelId,
        type,
      })}
      <Title>
        <Trans i18nKey="zcash.shielded.flows.export.steps.device.text" />
      </Title>
    </>
  );
};
