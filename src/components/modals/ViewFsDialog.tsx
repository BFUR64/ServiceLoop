import { useFolderController } from "@/hooks/use-folder-controller";
import type { DialogState } from "@/models/types";
import { assertNever } from "@/utils/assertion";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Button, Dialog, Portal, Text } from "react-native-paper";

interface ViewFSDialogProp {
  bootstrapped: boolean;
}

export default function ViewFsDialog({ bootstrapped }: ViewFSDialogProp) {
  const [firstStart, setFirstStart] = useState(true);

  const { dialogState, folderController } = useFolderController();

  useEffect(() => {
    async function initialize() {
      if (!bootstrapped) return;

      await folderController.reconcileFolderState();
      setFirstStart(false);
    }

    initialize();
  }, [bootstrapped]);

  if (firstStart) return null;

  const isWeb = Platform.OS === "web";

  return (
    <Portal>
      <Dialog
        visible={dialogState !== "NONE"}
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
          dialogState={dialogState}
          selectFolder={folderController.selectFolder}
          requestFolderAccess={folderController.requestFolderAccess}
        />
      </Dialog>
    </Portal>
  );
}

interface returnDialogProp {
  dialogState: DialogState;
  selectFolder: () => Promise<void>;
  requestFolderAccess: () => Promise<void>;
}

function ReturnDialog({
  dialogState,
  selectFolder,
  requestFolderAccess,
}: returnDialogProp) {
  switch (dialogState) {
    case "SELECT_FOLDER":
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
            <Button onPress={selectFolder}>Select folder</Button>
          </Dialog.Actions>
        </>
      );

    case "REQUEST_FOLDER_ACCESS":
      return (
        <>
          <Dialog.Title>Restore folder access</Dialog.Title>

          <Dialog.Content>
            <Text>
              Access to your previously selected folder is no longer available.
              Please grant permission to continue using the application.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={requestFolderAccess}>Grant access</Button>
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
            <Button onPress={selectFolder}>Choose another folder</Button>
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
            <Button onPress={selectFolder}>Choose another Folder</Button>
          </Dialog.Actions>
        </>
      );

    case "WEB_FSA_MODE":
    case "NONE":
      return null;

    default:
      assertNever(dialogState);
  }
}
