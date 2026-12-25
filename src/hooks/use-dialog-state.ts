import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import { handleLoadFileError } from "@/errors/handle-load-file-error";
import { RequestFolderAccessErrorCode } from "@/fs-adapters/persistence/folder-persistence.interface";
import { folderManager } from "@/initialization/bootstrap";
import type { ErrorState } from "@/models/states";
import { saveToDb } from "@/state/service-data-database";
import { loadData } from "@/state/service-data-mutation";
import { assertNever } from "@/utils/assertion";
import { useState } from "react";

export type DialogState =
  | "NONE"
  | "SELECT_FOLDER"
  | "REQUEST_FOLDER_ACCESS"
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

    const hasFolderAccessResult =
      await folderManager.persistence.hasFolderAccess();

    if (hasFolderAccessResult.isErr()) {
      switch (hasFolderAccessResult.error.type) {
        case "WEB_FSA_ERROR":
          // TODO Web mode will use upload/download actions signaled via
          // TODO document events instead of a folder-access dialog.
          return;

        default:
          assertNever(hasFolderAccessResult.error.type);
      }
    }

    if (!hasFolderAccessResult.value) {
      setDialogState("REQUEST_FOLDER_ACCESS");
      return;
    }

    const folderAvailabilityResult =
      await folderManager.picker.checkFolderAvailability();

    if (folderAvailabilityResult.isErr()) {
      switch (folderAvailabilityResult.error.type) {
        case "NOT_ALLOWED_ERROR":
          setDialogState("SELECT_FOLDER");
          return;

        default:
          assertNever(folderAvailabilityResult.error.type);
      }
    }

    if (!folderAvailabilityResult.value) {
      setDialogState("SELECT_FOLDER");
      return;
    }

    await loadData();
    setDialogState("NONE");
  }

  async function selectFolder() {
    if (folderManager == null) return;

    const selectFolderResult = await folderManager.picker.selectFolder();

    if (selectFolderResult.isErr()) {
      console.error(
        "Unexpected folder picker error:",
        selectFolderResult.error,
      );
      return;
    }

    if (!selectFolderResult.value) return;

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
    await reconcileDialogState();
  }

  async function requestFolderAccess() {
    if (folderManager == null) return;

    const requestFolderAccessResult =
      await folderManager.persistence.requestFolderAccess();

    if (requestFolderAccessResult.isErr()) {
      switch (requestFolderAccessResult.error.type) {
        case "INVALID_STATE_ERROR":
          throw new Error(
            `Unexpected folder access error: ${RequestFolderAccessErrorCode.INVALID_STATE_ERROR}`,
          );

        case "SECURITY_ERROR":
          throw new Error(
            `Unexpected folder access error: ${RequestFolderAccessErrorCode.SECURITY_ERROR}`,
          );

        case "WEB_FSA_ERROR":
          // Handled earlier by reconcileDialogState(); this branch is
          // unreachable in practice for unsupported browsers. No recovery
          // action to take here.
          return;

        default:
          assertNever(requestFolderAccessResult.error);
      }
    }

    await reconcileDialogState();
  }

  return {
    dialogState,
    reconcileDialogState,
    selectFolder,
    requestFolderAccess,
  };
}
