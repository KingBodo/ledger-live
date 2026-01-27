import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStyleSheet } from "@ledgerhq/lumen-ui-rnative/styles";
import { SendHeader } from "../../components/SendHeader";
import { RecipientScreenView } from "./RecipientScreenView";
import { useRecipientScreenViewModel } from "./hooks/useRecipientScreenViewModel";

export function RecipientScreen() {
  const viewModel = useRecipientScreenViewModel();
  const styles = useStyleSheet(
    theme => ({
      container: {
        flex: 1,
        backgroundColor: theme.colors.bg.main,
      },
    }),
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <SendHeader />
      <RecipientScreenView {...viewModel} />
    </SafeAreaView>
  );
}
