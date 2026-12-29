import { Result } from "neverthrow";

export const SelectFolderErrorCode = {
  SECURITY_ERROR: "SECURITY_ERROR",
  WEB_FSA_ERROR: "WEB_FSA_ERROR",
} as const;

export type SelectFolderError =
  | { type: typeof SelectFolderErrorCode.SECURITY_ERROR }
  | { type: typeof SelectFolderErrorCode.WEB_FSA_ERROR };

export const FolderAvailabilityErrorCode = {
  NOT_ALLOWED_ERROR: "NOT_ALLOWED_ERROR",
} as const;

export type FolderAvailabilityError = {
  type: typeof FolderAvailabilityErrorCode.NOT_ALLOWED_ERROR;
};

export interface FolderPicker {
  selectFolder(): Promise<Result<boolean, SelectFolderError>>;
  checkFolderAvailability(): Promise<Result<boolean, FolderAvailabilityError>>;
}
