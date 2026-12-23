import type { Result } from "neverthrow";

export const FolderRequestErrorCode = {
  SECURITY_ERROR: "SECURITY_ERROR",
} as const;

export type FolderRequestError = {
  type: typeof FolderRequestErrorCode.SECURITY_ERROR;
};

export interface FolderPersistence {
  requestPermission(): Promise<Result<boolean, FolderRequestError>>;
  hasPermission(): Promise<boolean>;
}
