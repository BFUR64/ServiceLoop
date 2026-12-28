import { RequestFolderAccessErrorCode } from "@/filesystem/adapters/persistence/folder-persistence.interface";
import { folderManager } from "@/initialization/bootstrap";
import type { ServiceData } from "@/models/service-data";
import type {
  ComparisonType,
  DialogState,
  ErrorState,
  FileRecoveryResult,
  WarningSnackHandler,
} from "@/models/types";
import { initFileUpdater } from "@/services/FileUpdater";
import { loadFromDb, saveToDb } from "@/state/service-data-database";
import { loadData } from "@/state/service-data-mutation";
import { assertNever } from "@/utils/assertion";
import type { FolderManager } from "./adapters/manager/folder-manager";
import { handleLoadFileError } from "./folder-file-error-handler";
import { FolderFileHandler } from "./folder-file-handler";
import { FolderState } from "./folder-state";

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

    if (dialog === "WEB_FSA_MODE") return;

    if (dialog !== "NONE") {
      this.folderState.setDialogState(dialog);
      return;
    }

    await this.initializeFolderData(folderManager);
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
          // Web mode will use upload/download actions
          this.showWarningSnack?.(
            "You are using an unsupported browser. For the best experience, use a Chromium-based browser. Currently, only the Download and Upload features are available.",
            10000,
          );
          return "WEB_FSA_MODE";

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

  private initializeFolderData = async (folderManager: FolderManager) => {
    const loadFileResult = await folderManager.provider.loadFile();

    let serviceData: ServiceData;

    if (loadFileResult.isErr()) {
      const recoveryResult = await handleLoadFileError(
        loadFileResult.error,
        folderManager,
        this.folderFileHandler.saveServiceData,
      );

      const recoveredData = await this.handleLoadFileErrorReturn(
        recoveryResult,
        folderManager,
      );

      if (recoveredData == null) return;

      serviceData = recoveredData;
    } else {
      serviceData = loadFileResult.value;
    }

    await saveToDb(serviceData);
    await loadData();
    this.folderState.setDialogState("NONE");

    await initFileUpdater(folderManager, this.synchronizeFolderData);
  };

  private handleLoadFileErrorReturn = async (
    result: FileRecoveryResult,
    folderManager: FolderManager,
  ): Promise<null | ServiceData> => {
    switch (result.type) {
      case "ABORTED":
        switch (result.action.type) {
          case "SET_DIALOG":
            this.folderState.setDialogState(result.action.dialog);
            return null;

          case "SHOW_WARNING":
            this.showWarningSnack?.(result.action.message);
            return null;

          case "SHOW_WARNING_WITH_RETRY":
            this.showWarningSnack?.(
              result.action.message,
              result.action.duration,
              {
                label: "Retry",
                onPress: async () => this.saveFile(folderManager),
              },
            );
            return null;

          default:
            assertNever(result.action);
        }

      case "RECOVERED":
        return result.data;

      default:
        assertNever(result);
    }
  };

  private saveFile = async (folderManager: FolderManager) => {
    const result = await this.folderFileHandler.saveServiceData(folderManager);

    if (result.type === "RECOVERED") return;

    const action = result.action;

    if (action.type === "SET_DIALOG" && action.dialog === "NONE") {
      return;
    }

    this.showWarningSnack?.(
      "Unable to save your data. Avoid refreshing or closing the browser until the issue is resolved. We recommen downloading it directly.",
    );
  };

  private synchronizeFolderData = async (folderManager: FolderManager) => {
    const loadFileResult = await folderManager.provider.loadFile();

    if (loadFileResult.isErr()) {
      await this.handleLoadFileErrorReturn(
        await handleLoadFileError(
          loadFileResult.error,
          folderManager,
          this.folderFileHandler.saveServiceData,
        ),
        folderManager,
      );
      return;
    }

    const comparison = await this.compareFileWithDatabase(loadFileResult.value);

    switch (comparison) {
      case "FILE_NEWER":
        await saveToDb(loadFileResult.value);
        await loadData();
        break;

      case "DB_NEWER":
        await this.saveFile(folderManager);
        break;

      case "SYNCHRONIZED":
        break;

      default:
        assertNever(comparison);
    }

    this.folderState.setDialogState("NONE");
  };

  private compareFileWithDatabase = async (
    serviceData: ServiceData,
  ): Promise<ComparisonType> => {
    const dbFile = await loadFromDb();

    if (dbFile == null) {
      return "FILE_NEWER";
    }

    if (serviceData.revision > dbFile.revision) {
      return "FILE_NEWER";
    } else if (dbFile.revision > serviceData.revision) {
      return "DB_NEWER";
    } else {
      return "SYNCHRONIZED";
    }
  };
}
