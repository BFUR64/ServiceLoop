import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import { handleLoadFileError } from "@/errors/handle-load-file-error";
import { handleSaveFileError } from "@/errors/handle-save-file-error";
import { RequestFolderAccessErrorCode } from "@/filesystem/adapters/persistence/folder-persistence.interface";
import { folderManager } from "@/initialization/bootstrap";
import type {
  DialogState,
  ErrorState,
  FileRecoveryAction,
} from "@/models/states";
import { saveToDb } from "@/state/service-data-database.web";
import { loadData } from "@/state/service-data-mutation";
import { getServiceData } from "@/state/service-data-store";
import { assertNever } from "@/utils/assertion";
import type { FolderManager } from "./adapters/manager/folder-manager.web";

type WarningSnackHandler = (
  message: string,
  duration?: number,
  action?: WarningSnackAction,
) => void;

export class FolderController {
  private showWarningSnack?: WarningSnackHandler;
  private dialogState: DialogState = "NONE";
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  getDialogState = () => {
    return this.dialogState;
  };

  private setDialogState = (state: DialogState) => {
    if (this.dialogState === state) return;

    this.dialogState = state;

    this.listeners.forEach((listener) => listener());
  };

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
          // Handled earlier by reconcileDialogState(); this branch is
          // unreachable in practice for unsupported browsers. No recovery
          // action to take here.
          return;

        default:
          assertNever(requestFolderAccessResult.error);
      }
    }

    await this.reconcileFolderState();
  };

  reconcileFolderState = async (errorState: ErrorState = "NONE") => {
    if (folderManager == null) return;

    switch (errorState) {
      case "NONE":
        break;

      case "FILE_TYPE_MISMATCH":
        this.setDialogState("FILE_TYPE_MISMATCH");
        return;

      case "FILE_CORRUPT":
        this.setDialogState("FILE_CORRUPT");
        return;

      default:
        assertNever(errorState);
    }

    const hasFolderAccessResult =
      await folderManager.persistence.hasFolderAccess();

    if (hasFolderAccessResult.isErr()) {
      switch (hasFolderAccessResult.error.type) {
        case "INVALID_STATE_ERROR":
          this.setDialogState("SELECT_FOLDER");
          return;

        case "WEB_FSA_ERROR":
          // TODO Web mode will use upload/download actions signaled via
          // TODO document events instead of a folder-access dialog
          // TODO Honestly we could just show a snack warning since the rest of the code will work regardless (with a few caveats)
          return;

        default:
          assertNever(hasFolderAccessResult.error);
      }
    }

    if (!hasFolderAccessResult.value) {
      this.setDialogState("REQUEST_FOLDER_ACCESS");
      return;
    }

    const folderAvailabilityResult =
      await folderManager.picker.checkFolderAvailability();

    if (folderAvailabilityResult.isErr()) {
      switch (folderAvailabilityResult.error.type) {
        case "NOT_ALLOWED_ERROR":
          this.setDialogState("SELECT_FOLDER");
          return;

        default:
          assertNever(folderAvailabilityResult.error.type);
      }
    }

    if (!folderAvailabilityResult.value) {
      this.setDialogState("SELECT_FOLDER");
      return;
    }

    const loadFileResult = await folderManager.provider.loadFile();

    if (loadFileResult.isErr()) {
      const result = await handleLoadFileError(
        loadFileResult.error,
        folderManager,
        this.persistServiceData,
      );

      switch (result.type) {
        case "SET_DIALOG":
          this.setDialogState(result.dialog);
          return;

        case "SHOW_WARNING":
          this.showWarningSnack?.(result.message);
          return;

        case "SHOW_WARNING_WITH_RETRY":
          this.showWarningSnack?.(result.message, result.duration, {
            label: "Retry",
            onPress: this.saveFile,
          });
          return;

        default:
          assertNever(result);
      }
    }

    await saveToDb(loadFileResult.value);
    await loadData();
    this.setDialogState("NONE");
  };

  saveFile = async () => {
    if (folderManager == null) return;

    const result = await this.persistServiceData(folderManager);

    if (
      result.type != "SET_DIALOG" ||
      (result.type == "SET_DIALOG" && result.dialog != "NONE")
    ) {
      this.showWarningSnack?.(
        "Failed to save. Reload the browser whenever possible",
      );
    }
  };

  persistServiceData = async (
    folderManager: FolderManager,
  ): Promise<FileRecoveryAction> => {
    const result = await folderManager.provider.saveFile(getServiceData());

    if (result.isErr()) {
      return handleSaveFileError(result.error);
    }

    return { type: "SET_DIALOG", dialog: "NONE" };
  };
}
