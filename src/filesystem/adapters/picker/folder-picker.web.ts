import { SUPPORTS_FSA } from "@/models/constants";
import { err, ok, Result } from "neverthrow";
import { type WebFolderPersistence } from "../persistence/folder-persistence.web";
import {
  FolderAvailabilityErrorCode,
  SelectFolderErrorCode,
  type FolderAvailabilityError,
  type FolderPicker,
  type SelectFolderError,
} from "./folder-picker.interface";

export class WebFolderPicker implements FolderPicker {
  persistence: WebFolderPersistence;

  constructor(persistence: WebFolderPersistence) {
    this.persistence = persistence;
  }

  async selectFolder(): Promise<Result<boolean, SelectFolderError>> {
    if (!SUPPORTS_FSA) {
      return err({ type: SelectFolderErrorCode.WEB_FSA_ERROR });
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
          return err({ type: SelectFolderErrorCode.SECURITY_ERROR });
        }
      }

      throw new Error(
        `folder-picker.web: Unexpected failure in requestFolder`,
        { cause: error },
      );
    }
  }

  async checkFolderAvailability(): Promise<
    Result<boolean, FolderAvailabilityError>
  > {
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
            return err({ type: FolderAvailabilityErrorCode.NOT_ALLOWED_ERROR });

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
