import { Result } from "neverthrow";

export const FolderRequestErrorCode = {
  SECURITY_ERROR: "SECURITY_ERROR",
} as const;

export type FolderRequestError = {
  type: typeof FolderRequestErrorCode.SECURITY_ERROR;
};

export const FolderAvailableErrorCode = {
  NOT_ALLOWED_ERROR: "NOT_ALLOWED_ERROR",
} as const;

export type FolderAvailableError = {
  type: typeof FolderAvailableErrorCode.NOT_ALLOWED_ERROR;
};

export interface FolderPicker {
  requestFolder(): Promise<Result<boolean, FolderRequestError>>;
  folderAvailable(): Promise<Result<boolean, FolderAvailableError>>;
}
