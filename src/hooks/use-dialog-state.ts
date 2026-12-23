import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import { handleLoadFileError } from "@/errors/handle-load-file-error";
import { folderManager } from "@/initialization/bootstrap";
import type { ErrorState } from "@/models/states";
import { saveToDb } from "@/state/service-data-database";
import { loadData } from "@/state/service-data-mutation";
import { assertNever } from "@/utils/assertion";
import { useState } from "react";

export type DialogState =
  | "NONE"
  | "REQUEST_FOLDER"
  | "REQUEST_PERMISSION"
  | "FILE_TYPE_MISMATCH"
  | "FILE_CORRUPT";

export function useDialogState(
  bootstrapped: boolean,
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void,
) {
  const [dialogState, setDialogState] = useState<DialogState>("NONE");

  async function reconcileDialogState(errorState: ErrorState = "NONE") {
    if (!bootstrapped || folderManager == null) return;

    switch (errorState) {
      case "NONE":
        break;

      case "FILE_TYPE_MISMATCH":
        setDialogState("FILE_TYPE_MISMATCH");
        return;

      case "FILE_CORRUPT":
        setDialogState("FILE_CORRUPT");
        return;

      default:
        assertNever(errorState);
    }

    const hasPermission = await folderManager.persistence.hasPermission();

    if (!hasPermission) {
      setDialogState("REQUEST_FOLDER");
      return;
    }

    const folderAvailableResult = await folderManager.picker.folderAvailable();

    if (folderAvailableResult.isErr()) {
      setDialogState("REQUEST_PERMISSION");
      return;
    }

    const folderAvailable = folderAvailableResult.value;

    setDialogState(folderAvailable ? "NONE" : "REQUEST_FOLDER");
  }

  async function requestFolder() {
    if (folderManager == null) return;

    const requestFolderResult = await folderManager.picker.requestFolder();

    if (requestFolderResult.isErr()) {
      console.error(
        "Unexpected folder picker error:",
        requestFolderResult.error,
      );
      return;
    }

    if (!requestFolderResult.value) return;

    const loadFileResult = await folderManager.provider.loadFile();

    if (loadFileResult.isErr()) {
      await handleLoadFileError(
        loadFileResult.error,
        folderManager,
        reconcileDialogState,
        showWarningSnack,
      );
      return;
    }

    await saveToDb(loadFileResult.value);
    await loadData();
    await reconcileDialogState();
  }

  async function requestPermission() {
    if (folderManager == null) return;
    await folderManager.persistence.requestPermission();
    await reconcileDialogState();
  }

  return {
    dialogState,
    reconcileDialogState,
    requestFolder,
    requestPermission,
  };
}
