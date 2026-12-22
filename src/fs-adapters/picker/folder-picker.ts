import { Result } from "neverthrow";

export const PickerRequestErrorCode = {
  SECURITY_ERROR: "SECURITY_ERROR",
};

export type PickerRequestError = {
  type: typeof PickerRequestErrorCode.SECURITY_ERROR;
};

export const FolderAvailableErrorCode = {
  NOT_ALLOWED_ERROR: "NOT_ALLOWED_ERROR",
};

export type FolderAvailableError = {
  type: typeof FolderAvailableErrorCode.NOT_ALLOWED_ERROR;
};

export interface FolderPicker {
  requestFolder(): Promise<Result<boolean, PickerRequestError>>;
  folderAvailable(): Promise<Result<boolean, FolderAvailableError>>;
}
