import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import { RequestFolderAccessErrorCode } from "@/filesystem/adapters/persistence/folder-persistence.interface";
import { folderManager } from "@/initialization/bootstrap";
import type { DialogState, ErrorState } from "@/models/states";
import { saveToDb } from "@/state/service-data-database.web";
import { loadData } from "@/state/service-data-mutation";
import { assertNever } from "@/utils/assertion";
import type { FolderManager } from "./adapters/manager/folder-manager.web";
import { handleLoadFileError } from "./folder-file-error-handler";
import { FolderFileHandler } from "./folder-file-handler";
import { FolderState } from "./folder-state";

type WarningSnackHandler = (
  message: string,
  duration?: number,
  action?: WarningSnackAction,
) => void;

export class FolderController {
  readonly folderState = new FolderState();
  private folderFileHandler = new FolderFileHandler();

  private showWarningSnack?: WarningSnackHandler;

  setWarningHandler = (handler: WarningSnackHandler) => {
    this.showWarningSnack = handler;
  };

  selectFolder = async () => {
    if (folderManager == null) return;

    const selectFolderResult = await folderManager.picker.selectFolder();

    if (selectFolderResult.isErr()) {
      throw new Error(
        `Unexpected folder picker error: ${selectFolderResult.error}`,
      );
    }

    if (!selectFolderResult.value) return;

    await this.reconcileFolderState();
  };

  requestFolderAccess = async () => {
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
          throw new Error(
            `Unexpected folder access error: ${RequestFolderAccessErrorCode.WEB_FSA_ERROR}`,
          );

        default:
          assertNever(requestFolderAccessResult.error);
      }
    }

    await this.reconcileFolderState();
  };

  reconcileFolderState = async (errorState: ErrorState = "NONE") => {
    if (folderManager == null) return;

    if (errorState !== "NONE") {
      this.folderState.setDialogState(errorState);
      return;
    }

    const dialog = await this.checkFolderReadiness(folderManager);

    if (dialog !== "NONE") {
      this.folderState.setDialogState(dialog);
      return;
    }

    await this.loadFileAndSynchronizeData(folderManager);
  };

  private checkFolderReadiness = async (
    folderManager: FolderManager,
  ): Promise<DialogState> => {
    const hasFolderAccessResult =
      await folderManager.persistence.hasFolderAccess();

    if (hasFolderAccessResult.isErr()) {
      switch (hasFolderAccessResult.error.type) {
        case "INVALID_STATE_ERROR":
          return "SELECT_FOLDER";

        case "WEB_FSA_ERROR":
          // TODO Web mode will use upload/download actions signaled via
          // TODO document events instead of a folder-access dialog
          // TODO Honestly we could just show a snack warning since the rest of the code will work regardless (with a few caveats)
          return "NONE";

        default:
          assertNever(hasFolderAccessResult.error);
      }
    }

    if (!hasFolderAccessResult.value) {
      return "REQUEST_FOLDER_ACCESS";
    }

    const folderAvailabilityResult =
      await folderManager.picker.checkFolderAvailability();

    if (folderAvailabilityResult.isErr()) {
      switch (folderAvailabilityResult.error.type) {
        case "NOT_ALLOWED_ERROR":
          return "SELECT_FOLDER";

        default:
          assertNever(folderAvailabilityResult.error.type);
      }
    }

    if (!folderAvailabilityResult.value) {
      return "SELECT_FOLDER";
    }

    return "NONE";
  };

  private loadFileAndSynchronizeData = async (folderManager: FolderManager) => {
    const loadFileResult = await folderManager.provider.loadFile();

    if (loadFileResult.isErr()) {
      const result = await handleLoadFileError(
        loadFileResult.error,
        folderManager,
        this.folderFileHandler.saveServiceData,
      );

      switch (result.type) {
        case "SET_DIALOG":
          this.folderState.setDialogState(result.dialog);
          return;

        case "SHOW_WARNING":
          this.showWarningSnack?.(result.message);
          return;

        case "SHOW_WARNING_WITH_RETRY":
          this.showWarningSnack?.(result.message, result.duration, {
            label: "Retry",
            onPress: async () => this.saveFile(folderManager),
          });
          return;

        default:
          assertNever(result);
      }
    }

    await saveToDb(loadFileResult.value);
    await loadData();
    this.folderState.setDialogState("NONE");
  };

  private saveFile = async (folderManager: FolderManager) => {
    const result = await this.folderFileHandler.saveServiceData(folderManager);

    if (result.type !== "SET_DIALOG" || result.dialog !== "NONE") {
      this.showWarningSnack?.(
        "Failed to save. Reload the browser whenever possible",
      );
    }
  };
}
