import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import type { FolderManager } from "@/fs-adapters/manager/folder-manager";
import {
  LoadFileErrorCode,
  type LoadFileError,
} from "@/fs-adapters/provider/folder-provider.interface";
import type { ErrorState } from "@/models/states";
import { assertNever } from "@/utils/assertion";
import { saveFile } from "./save-file";

export async function handleLoadFileError(
  loadFileError: LoadFileError,
  folderManager: FolderManager,
  reconcileDialogState: (error?: ErrorState) => Promise<void>,
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void,
) {
  switch (loadFileError.type) {
    case "INVALID_STATE_ERROR":
      console.error(
        "Unexpected load file error: " + LoadFileErrorCode.INVALID_STATE_ERROR,
      );
      return;

    case "NOT_FOUND_ERROR":
      saveFile(folderManager, reconcileDialogState, showWarningSnack);
      return;

    case "FILE_CORRUPT_ERROR":
      await reconcileDialogState("FILE_CORRUPT");
      return;

    case "TYPE_MISMATCH_ERROR":
      await reconcileDialogState("FILE_TYPE_MISMATCH");
      return;

    default:
      assertNever(loadFileError);
  }
}
