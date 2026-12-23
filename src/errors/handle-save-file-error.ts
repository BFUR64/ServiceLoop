import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import type { FolderManager } from "@/fs-adapters/manager/folder-manager.web";
import {
  SaveFileErrorCode,
  type SaveFileError,
} from "@/fs-adapters/provider/folder-provider.interface";
import type { ErrorState } from "@/models/states";
import { assertNever } from "@/utils/assertion";
import { saveFile } from "./save-file";

export async function handleSaveFileError(
  saveFileError: SaveFileError,
  folderManager: FolderManager,
  reconcileDialogState: (error?: ErrorState) => Promise<void>,
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void,
) {
  switch (saveFileError.type) {
    case "INVALID_STATE_ERROR":
      console.error(
        "Unexpected save file error: " + SaveFileErrorCode.INVALID_STATE_ERROR,
      );
      return;

    case "TYPE_MISMATCH_ERROR":
      await reconcileDialogState("FILE_TYPE_MISMATCH");
      return;

    case "NO_MODIFICATION_ALLOWED_ERROR":
      await reconcileDialogState("NONE");

      showWarningSnack(
        "The selected file cannot be modified. Check its permissions or select another file.",
      );
      return;

    case "QUOTA_EXCEED_ERROR":
      await reconcileDialogState("NONE");

      showWarningSnack(
        "There isn't enough available storage to save your changes. Free up some space and try again.",
        60000,
        {
          label: "Retry",
          onPress: () =>
            saveFile(folderManager, reconcileDialogState, showWarningSnack),
        },
      );
      return;

    case "ABORT_ERROR":
      await reconcileDialogState("NONE");

      showWarningSnack(
        "Saving was interrupted. Your latest changes may not have been saved.",
        6000,
        {
          label: "Retry",
          onPress: () =>
            saveFile(folderManager, reconcileDialogState, showWarningSnack),
        },
      );
      return;

    default:
      assertNever(saveFileError);
  }
}
