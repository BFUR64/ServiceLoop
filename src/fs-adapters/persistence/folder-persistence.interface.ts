import type { Result } from "neverthrow";

export const RequestFolderAccessErrorCode = {
  INVALID_STATE_ERROR: "INVALID_STATE_ERROR",
  SECURITY_ERROR: "SECURITY_ERROR",
  WEB_FSA_ERROR: "WEB_FSA_ERROR",
} as const;

export type RequestFolderAccessError =
  | { type: typeof RequestFolderAccessErrorCode.INVALID_STATE_ERROR }
  | {
      type: typeof RequestFolderAccessErrorCode.SECURITY_ERROR;
    }
  | { type: typeof RequestFolderAccessErrorCode.WEB_FSA_ERROR };

export const HasFolderAccessErrorCode = {
  INVALID_STATE_ERROR: "INVALID_STATE_ERROR",
  WEB_FSA_ERROR: "WEB_FSA_ERROR",
} as const;

export type HasFolderAccessError =
  | { type: typeof HasFolderAccessErrorCode.INVALID_STATE_ERROR }
  | {
      type: typeof HasFolderAccessErrorCode.WEB_FSA_ERROR;
    };

export interface FolderPersistence {
  requestFolderAccess(): Promise<Result<boolean, RequestFolderAccessError>>;
  hasFolderAccess(): Promise<Result<boolean, HasFolderAccessError>>;
}
