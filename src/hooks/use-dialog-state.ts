import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import { handleLoadFileError } from "@/errors/handle-load-file-error";
import { saveFile } from "@/errors/save-file";
import { RequestFolderAccessErrorCode } from "@/fs-adapters/persistence/folder-persistence.interface";
import { folderManager } from "@/initialization/bootstrap";
import type { DialogState, ErrorState } from "@/models/states";
import { saveToDb } from "@/state/service-data-database";
import { loadData } from "@/state/service-data-mutation";
import { assertNever } from "@/utils/assertion";
import { useState } from "react";

export function useDialogState(
  bootstrapped: boolean,
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void,
) {
  const [dialogState, setDialogState] = useState<DialogState>("NONE");

  async function reconcileFolderState(errorState: ErrorState = "NONE") {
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
        case "INVALID_STATE_ERROR":
          setDialogState("SELECT_FOLDER");
          return;

        case "WEB_FSA_ERROR":
          // TODO Web mode will use upload/download actions signaled via
          // TODO document events instead of a folder-access dialog
          return;

        default:
          assertNever(hasFolderAccessResult.error);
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

    const loadFileResult = await folderManager.provider.loadFile();

    if (loadFileResult.isErr()) {
      const result = await handleLoadFileError(
        loadFileResult.error,
        folderManager,
      );

      switch (result.type) {
        case "SET_DIALOG":
          setDialogState(result.dialog);
          return;

        case "SHOW_WARNING":
          showWarningSnack(result.message);
          return;

        case "SHOW_WARNING_WITH_RETRY":
          showWarningSnack(result.message, result.duration, {
            label: "Retry",
            onPress: executeSaveFile,
          });
          return;

        default:
          assertNever(result);
      }
    }

    await saveToDb(loadFileResult.value);
    await loadData();
    setDialogState("NONE");
  }

  async function executeSaveFile() {
    if (folderManager == null) return;

    const result = await saveFile(folderManager);

    if (
      result.type != "SET_DIALOG" ||
      (result.type == "SET_DIALOG" && result.dialog != "NONE")
    ) {
      showWarningSnack("Failed to save. Reload the browser whenever possible");
    }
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

    await reconcileFolderState();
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

    await reconcileFolderState();
  }

  return {
    dialogState,
    reconcileDialogState: reconcileFolderState,
    selectFolder,
    requestFolderAccess,
  };
}
