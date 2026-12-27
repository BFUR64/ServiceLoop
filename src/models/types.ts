export type ErrorState = "NONE" | "FILE_TYPE_MISMATCH" | "FILE_CORRUPT";

export type DialogState =
  | "NONE"
  | "SELECT_FOLDER"
  | "REQUEST_FOLDER_ACCESS"
  | "FILE_TYPE_MISMATCH"
  | "FILE_CORRUPT"
  | "WEB_FSA_MODE";

export type FileRecoveryAction =
  | { type: "SET_DIALOG"; dialog: DialogState }
  | { type: "SHOW_WARNING"; message: string }
  | {
      type: "SHOW_WARNING_WITH_RETRY";
      message: string;
      duration: number;
    };
