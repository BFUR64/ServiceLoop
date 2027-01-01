import { useFolderController } from "@/hooks/use-folder-controller";
import { folderManager } from "@/initialization/bootstrap";
import { SUPPORTS_FSA } from "@/models/constants";
import { deleteFromDb } from "@/state/service-data-database";
import { loadData } from "@/state/service-data-mutation";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import {
  Button,
  HelperText,
  Surface,
  TextInput,
  useTheme,
} from "react-native-paper";
import ConfirmationDialog from "./modals/ConfirmationDialog";

interface DialogState {
  title: string;
  message: string;
  confirmFunction: () => void;
}

export default function Settings() {
  const [fileName, setFileName] = useState<string | null>(
    folderManager?.provider.getFileName() ?? null,
  );

  const [dialogState, setDialogState] = useState<DialogState>({
    title: "",
    message: "",
    confirmFunction: () => {},
  });

  const [visible, setVisible] = useState(false);

  const { folderController } = useFolderController();

  async function changeFolder() {
    setDialogState({
      title: "Change Folder",
      message:
        "Are you sure you want to change directories? If the selected directory contains a service data file, its contents will replace the data in your current session.",
      confirmFunction: async () => {
        setVisible(false);
        await folderController.selectFolder();
      },
    });

    setVisible(true);
  }

  async function deleteData() {
    setDialogState({
      title: "Delete Data",
      message:
        "This will delete ALL of the data you have. Make sure to download your data first. This CANNOT be undone.",
      confirmFunction: async () => {
        if (folderManager == null) return;

        if (noFsaAndWeb) {
          await deleteFromDb();
          await loadData();
          return;
        }

        setVisible(false);
        await deleteFromDb();
        await loadData();
        await folderController.saveFile(folderManager);
      },
    });

    setVisible(true);
  }

  useEffect(() => {
    setFileName(folderManager?.provider.getFileName() ?? null);
  }, []);

  const theme = useTheme();

  const noFsaAndWeb = !SUPPORTS_FSA && Platform.OS === "web";

  return (
    <Surface style={{ flex: 1, gap: 16, padding: 16 }}>
      <View>
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          <TextInput
            style={{ flex: 1, minWidth: 0 }}
            mode="outlined"
            disabled={noFsaAndWeb}
            value={`📁 ${fileName ?? "No File Selected"}`}
          />
          <Button
            mode="contained"
            disabled={noFsaAndWeb}
            onPress={changeFolder}
          >
            Change Folder
          </Button>
        </View>
        <HelperText type="info" visible={noFsaAndWeb}>
          Unsupported browser. Folder selection is unavailable. Only manual file
          downloads and uploads are supported.
        </HelperText>
      </View>

      <View style={{ flexDirection: "row" }}>
        <Button
          mode="contained"
          style={{ backgroundColor: `${theme.colors.error}` }}
          onPress={deleteData}
        >
          Clear App Data
        </Button>
      </View>

      <ConfirmationDialog
        title={dialogState.title}
        message={dialogState.message}
        visible={visible}
        onConfirm={dialogState.confirmFunction}
        onDismiss={() => setVisible(false)}
      />
    </Surface>
  );
}
