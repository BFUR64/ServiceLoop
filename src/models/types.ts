import type { ServiceData } from "./service-data";

export type ErrorState = "NONE" | "FILE_TYPE_MISMATCH" | "FILE_CORRUPT";

export type DialogState =
  | "NONE"
  | "SELECT_FOLDER"
  | "REQUEST_FOLDER_ACCESS"
  | "FILE_TYPE_MISMATCH"
  | "FILE_CORRUPT"
  | "WEB_FSA_MODE";

export type FileRecoveryResult =
  | { type: "RECOVERED"; data: ServiceData }
  | { type: "ABORTED"; action: FileRecoveryAction };

export type FileRecoveryAction =
  | { type: "SET_DIALOG"; dialog: DialogState }
  | { type: "SHOW_WARNING"; message: string }
  | {
      type: "SHOW_WARNING_WITH_RETRY";
      message: string;
      duration: number;
    };

export type WarningSnackHandler = (
  message: string,
  duration?: number,
  action?: WarningSnackAction,
) => void;

export type ComparisonType = "FILE_NEWER" | "DB_NEWER" | "SYNCHRONIZED";

export type WarningSnackAction = {
  label: string;
  onPress: () => void | Promise<void>;
};

export type WarningSnackContextType = {
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void;
};
