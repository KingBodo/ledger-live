import React from "react";
import { Text, View } from "react-native";
import { ScreenName } from "~/const";
import { SendFundsNavigatorStackParamList } from "~/components/RootNavigator/types/SendFundsNavigator";
import { StackNavigatorProps } from "~/components/RootNavigator/types/helpers";

type Props = StackNavigatorProps<SendFundsNavigatorStackParamList, ScreenName.NewSendRecipient>;

export default function SendWorkflow(_props: Props) {
  return (
    <View style={{ margin: "auto" }}>
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <Text>New Send flow</Text>
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <Text>Still under construction</Text>
    </View>
  );
}
