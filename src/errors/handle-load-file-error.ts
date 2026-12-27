import type { FolderManager } from "@/filesystem/adapters/manager/folder-manager.web";
import {
  LoadFileErrorCode,
  type LoadFileError,
} from "@/filesystem/adapters/provider/file-provider.interface";
import type { FileRecoveryAction } from "@/models/states";
import { assertNever } from "@/utils/assertion";

export async function handleLoadFileError(
  loadFileError: LoadFileError,
  folderManager: FolderManager,
  persistServiceData: (
    folderManager: FolderManager,
  ) => Promise<FileRecoveryAction>,
): Promise<FileRecoveryAction> {
  switch (loadFileError.type) {
    case "INVALID_STATE_ERROR":
      throw new Error(
        `Unexpected load file error: ${LoadFileErrorCode.INVALID_STATE_ERROR}`,
      );

    case "NOT_FOUND_ERROR":
      return await persistServiceData(folderManager);

    case "FILE_CORRUPT_ERROR":
      return { type: "SET_DIALOG", dialog: "FILE_CORRUPT" };

    case "TYPE_MISMATCH_ERROR":
      return { type: "SET_DIALOG", dialog: "FILE_TYPE_MISMATCH" };

    default:
      assertNever(loadFileError);
  }
}
