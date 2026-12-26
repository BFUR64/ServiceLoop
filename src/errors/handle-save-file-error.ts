import {
    SaveFileErrorCode,
    type SaveFileError,
} from "@/filesystem/adapters/provider/file-provider.interface";
import type { FileRecoveryAction } from "@/models/states";
import { assertNever } from "@/utils/assertion";

export function handleSaveFileError(
  saveFileError: SaveFileError,
): FileRecoveryAction {
  switch (saveFileError.type) {
    case "INVALID_STATE_ERROR":
      throw new Error(
        `Unexpected save file error: ${SaveFileErrorCode.INVALID_STATE_ERROR}`,
      );

    case "TYPE_MISMATCH_ERROR":
      return { type: "SET_DIALOG", dialog: "FILE_TYPE_MISMATCH" };

    case "NO_MODIFICATION_ALLOWED_ERROR":
      return {
        type: "SHOW_WARNING",
        message:
          "The selected file cannot be modified. Check its permissions or select another file.",
      };

    case "QUOTA_EXCEED_ERROR":
      return {
        type: "SHOW_WARNING_WITH_RETRY",
        message:
          "There isn't enough available storage to save your changes. Free up some space and try again.",
        duration: 6000,
      };

    case "ABORT_ERROR":
      return {
        type: "SHOW_WARNING_WITH_RETRY",
        message:
          "Saving was interrupted. Your latest changes may not have been saved.",
        duration: 6000,
      };

    default:
      assertNever(saveFileError);
  }
}
