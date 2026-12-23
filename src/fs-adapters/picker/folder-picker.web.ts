import { err, ok, Result } from "neverthrow";
import {
  SUPPORTS_FSA,
  type WebFolderPersistence,
} from "../persistence/folder-persistence.web";
import {
  FolderAvailableErrorCode,
  FolderRequestErrorCode,
  type FolderAvailableError,
  type FolderPicker,
  type FolderRequestError,
} from "./folder-picker.interface";

export class WebFolderPicker implements FolderPicker {
  persistence: WebFolderPersistence;

  constructor(persistence: WebFolderPersistence) {
    this.persistence = persistence;
  }

  async requestFolder(): Promise<Result<boolean, FolderRequestError>> {
    if (!SUPPORTS_FSA) {
      return ok(false);
    }

    try {
      await this.persistence.setHandle(
        await window.showDirectoryPicker({ mode: "readwrite" }),
      );

      return ok(true);
    } catch (error) {
      if (error instanceof DOMException) {
        if (error.name === "AbortError") {
          return ok(false);
        }

        if (error.name === "SecurityError") {
          return err({ type: FolderRequestErrorCode.SECURITY_ERROR });
        }
      }

      throw new Error(
        `folder-picker.web: Unexpected failure in requestFolder`,
        { cause: error },
      );
    }
  }

  async folderAvailable(): Promise<Result<boolean, FolderAvailableError>> {
    const handle = this.persistence.getHandle();

    if (handle.isErr()) {
      return ok(false);
    }

    try {
      for await (const _ of handle.value.values()) {
        break;
      }

      return ok(true);
    } catch (error) {
      if (error instanceof DOMException) {
        switch (error.name) {
          case "NotAllowedError":
            return err({ type: FolderAvailableErrorCode.NOT_ALLOWED_ERROR });

          case "NotFoundError":
            return ok(false);
        }
      }

      throw new Error(
        `folder-picker.web: Unexpected failure in folderAvailable`,
        { cause: error },
      );
    }
  }
}
