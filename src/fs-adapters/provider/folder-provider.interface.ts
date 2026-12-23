import type { ServiceData } from "@/models/service-data";
import type { Result } from "neverthrow";

export const LoadFileErrorCode = {
  INVALID_STATE_ERROR: "INVALID_STATE_ERROR",
  NOT_FOUND_ERROR: "NOT_FOUND_ERROR",
  FILE_CORRUPT_ERROR: "FILE_CORRUPT_ERROR",
  TYPE_MISMATCH_ERROR: "TYPE_MISMATCH_ERROR",
} as const;

export type LoadFileError =
  | { type: typeof LoadFileErrorCode.INVALID_STATE_ERROR }
  | { type: typeof LoadFileErrorCode.NOT_FOUND_ERROR }
  | { type: typeof LoadFileErrorCode.FILE_CORRUPT_ERROR }
  | { type: typeof SaveFileErrorCode.TYPE_MISMATCH_ERROR };

export const SaveFileErrorCode = {
  INVALID_STATE_ERROR: "INVALID_STATE_ERROR",
  TYPE_MISMATCH_ERROR: "TYPE_MISMATCH_ERROR",
  NO_MODIFICATION_ALLOWED_ERROR: "NO_MODIFICATION_ALLOWED_ERROR",
  QUOTA_EXCEED_ERROR: "QUOTA_EXCEED_ERROR",
  ABORT_ERROR: "ABORT_ERROR",
} as const;

export type SaveFileError =
  | {
      type: typeof SaveFileErrorCode.INVALID_STATE_ERROR;
    }
  | { type: typeof SaveFileErrorCode.TYPE_MISMATCH_ERROR }
  | { type: typeof SaveFileErrorCode.NO_MODIFICATION_ALLOWED_ERROR }
  | { type: typeof SaveFileErrorCode.QUOTA_EXCEED_ERROR }
  | { type: typeof SaveFileErrorCode.ABORT_ERROR };

export const FileExistsErrorCode = {
  INVALID_STATE_ERROR: "INVALID_STATE_ERROR",
} as const;

export type FileExistsError = {
  type: typeof FileExistsErrorCode.INVALID_STATE_ERROR;
};

export interface FolderProvider {
  loadFile(): Promise<Result<ServiceData, LoadFileError>>;
  saveFile(data: ServiceData): Promise<Result<void, SaveFileError>>;

  //! DEPRECATED: Remove in the future (Just load directly and then handle it there. Removes TOCTCOU)
  fileExists(): Promise<Result<boolean, FileExistsError>>;
}
