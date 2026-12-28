import type { FileRecoveryResult } from "@/models/types";
import { assertNever } from "@/utils/assertion";
import type { FolderManager } from "./adapters/manager/folder-manager";
import {
  LoadFileErrorCode,
  SaveFileErrorCode,
  type LoadFileError,
  type SaveFileError,
} from "./adapters/provider/file-provider.interface";

export async function handleLoadFileError(
  loadFileError: LoadFileError,
  folderManager: FolderManager,
  saveServiceData: (
    folderManager: FolderManager,
  ) => Promise<FileRecoveryResult>,
): Promise<FileRecoveryResult> {
  switch (loadFileError.type) {
    case "INVALID_STATE_ERROR":
      throw new Error(
        `Unexpected load file error: ${LoadFileErrorCode.INVALID_STATE_ERROR}`,
      );

    case "NOT_FOUND_ERROR":
      return await saveServiceData(folderManager);

    case "FILE_CORRUPT_ERROR":
      return {
        type: "ABORTED",
        action: { type: "SET_DIALOG", dialog: "FILE_CORRUPT" },
      };

    case "TYPE_MISMATCH_ERROR":
      return {
        type: "ABORTED",
        action: { type: "SET_DIALOG", dialog: "FILE_TYPE_MISMATCH" },
      };

    default:
      assertNever(loadFileError);
  }
}

export function handleSaveFileError(
  saveFileError: SaveFileError,
): FileRecoveryResult {
  switch (saveFileError.type) {
    case "INVALID_STATE_ERROR":
      throw new Error(
        `Unexpected save file error: ${SaveFileErrorCode.INVALID_STATE_ERROR}`,
      );

    case "TYPE_MISMATCH_ERROR":
      return {
        type: "ABORTED",
        action: { type: "SET_DIALOG", dialog: "FILE_TYPE_MISMATCH" },
      };

    case "NO_MODIFICATION_ALLOWED_ERROR":
      return {
        type: "ABORTED",
        action: {
          type: "SHOW_WARNING",
          message:
            "The selected file cannot be modified. Check its permissions or select another file.",
        },
      };

    case "QUOTA_EXCEED_ERROR":
      return {
        type: "ABORTED",
        action: {
          type: "SHOW_WARNING_WITH_RETRY",
          message:
            "There isn't enough available storage to save your changes. Free up some space and try again.",
          duration: 6000,
        },
      };

    case "ABORT_ERROR":
      return {
        type: "ABORTED",
        action: {
          type: "SHOW_WARNING_WITH_RETRY",
          message:
            "Saving was interrupted. Your latest changes may not have been saved.",
          duration: 6000,
        },
      };

    default:
      assertNever(saveFileError);
  }
}
