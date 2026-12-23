import { useDialogState, type DialogState } from "@/hooks/use-dialog-state";
import { useWarningSnack } from "@/hooks/use-warning-snack";
import { assertNever } from "@/utils/assertion";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Button, Dialog, Portal, Text } from "react-native-paper";

interface ViewFSDialogProp {
  bootstrapped: boolean;
}

export default function ViewFsDialog({ bootstrapped }: ViewFSDialogProp) {
  const [firstStart, setFirstStart] = useState(true);

  const { showWarningSnack } = useWarningSnack();

  const fs = useDialogState(bootstrapped, showWarningSnack);

  useEffect(() => {
    async function initialize() {
      await fs.reconcileDialogState();
      setFirstStart(false);
    }

    initialize();
  }, [bootstrapped]);

  if (firstStart) return null;

  const isWeb = Platform.OS === "web";

  return (
    <Portal>
      <Dialog
        visible={fs.dialogState !== "NONE"}
        dismissable={false}
        style={[
          isWeb && {
            alignSelf: "center",
            width: "90%",
            maxWidth: 700,
          },
        ]}
      >
        <ReturnDialog
          dialogState={fs.dialogState}
          requestFolder={fs.requestFolder}
          requestPermission={fs.requestPermission}
        />
      </Dialog>
    </Portal>
  );
}

interface returnDialogProp {
  dialogState: DialogState;
  requestFolder: () => Promise<void>;
  requestPermission: () => Promise<void>;
}

function ReturnDialog({
  dialogState,
  requestFolder,
  requestPermission,
}: returnDialogProp) {
  switch (dialogState) {
    case "REQUEST_FOLDER":
      return (
        <>
          <Dialog.Title>Choose a folder</Dialog.Title>

          <Dialog.Content>
            <Text>
              Please choose a folder where your application data will be saved.
              Your data will be stored locally in the selected folder.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={requestFolder}>Request folder</Button>
          </Dialog.Actions>
        </>
      );

    case "REQUEST_PERMISSION":
      return (
        <>
          <Dialog.Title>Folder authorization required</Dialog.Title>

          <Dialog.Content>
            <Text>
              Your folder authorization has expired or been revoked. Please
              reauthorize the folder to continue using the application.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={requestPermission}>Reauthorize folder</Button>
          </Dialog.Actions>
        </>
      );

    case "FILE_TYPE_MISMATCH":
      return (
        <>
          <Dialog.Title>Incompatible File Entry</Dialog.Title>

          <Dialog.Content>
            <Text>
              The application expected to find a data file, but found a folder
              with the same name instead.
              {"\n\n"}
              Please select a different folder or resolve the conflict manually
              before trying again.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={requestFolder}>Choose Another Folder</Button>
          </Dialog.Actions>
        </>
      );

    case "FILE_CORRUPT":
      return (
        <>
          <Dialog.Title>Corrupted File</Dialog.Title>

          <Dialog.Content>
            <Text>
              The selected file is corrupted or cannot be read. Please choose
              another file or contact support for assistance.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={requestFolder}>Choose Another Folder</Button>
          </Dialog.Actions>
        </>
      );

    case "NONE":
      return null;

    default:
      assertNever(dialogState);
  }
}
