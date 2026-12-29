import { FILE_NAME } from "@/models/constants";
import type { ServiceData } from "@/models/service-data";
import { err, ok, type Result } from "neverthrow";
import { type WebFolderPersistence } from "../persistence/folder-persistence.web";
import type { WebFolderPicker } from "../picker/folder-picker.web";
import {
  LoadFileErrorCode,
  SaveFileErrorCode,
  type FileProvider,
  type LoadFileError,
  type SaveFileError,
} from "./file-provider.interface";

export class WebFileProvider implements FileProvider {
  fileName: string | null;

  persistence: WebFolderPersistence;
  picker: WebFolderPicker;

  constructor(persistence: WebFolderPersistence, picker: WebFolderPicker) {
    this.fileName = null;

    this.persistence = persistence;
    this.picker = picker;
  }

  async loadFile(): Promise<Result<ServiceData, LoadFileError>> {
    const handleResult = this.persistence.getHandle();
    const permissionResult = await this.persistence.hasFolderAccess();
    const folderAvailable = await this.picker.checkFolderAvailability();

    if (
      handleResult.isErr() ||
      permissionResult.isErr() ||
      !permissionResult.value ||
      folderAvailable.isErr() ||
      !folderAvailable.value
    ) {
      return err({ type: LoadFileErrorCode.INVALID_STATE_ERROR });
    }

    try {
      const handle = handleResult.value;

      const fileHandle = await handle.getFileHandle(FILE_NAME);
      const file = await fileHandle.getFile();
      const text = await file.text();
      const parsedText = JSON.parse(text) as ServiceData;
      this.fileName = file.name;

      return ok(parsedText);
    } catch (error) {
      if (error instanceof SyntaxError) {
        return err({ type: LoadFileErrorCode.FILE_CORRUPT_ERROR });
      }

      if (error instanceof DOMException) {
        switch (error.name) {
          case "NotFoundError":
            return err({ type: LoadFileErrorCode.NOT_FOUND_ERROR });

          case "TypeMismatchError":
            return err({ type: LoadFileErrorCode.TYPE_MISMATCH_ERROR });

          case "NotAllowedError": // TOCTOU: permission revoked after the check
            return err({ type: LoadFileErrorCode.INVALID_STATE_ERROR });
        }
      }

      throw new Error(
        `folder-provider.web: unexpected failure in loadFile (${FILE_NAME})`,
        {
          cause: error,
        },
      );
    }
  }

  async saveFile(data: ServiceData): Promise<Result<void, SaveFileError>> {
    const json = JSON.stringify(data, null, 2); // throws on circular refs / BigInt

    const handleResult = this.persistence.getHandle();
    const permissionResult = await this.persistence.hasFolderAccess();
    const folderAvailable = await this.picker.checkFolderAvailability();

    if (
      handleResult.isErr() ||
      permissionResult.isErr() ||
      !permissionResult.value ||
      folderAvailable.isErr() ||
      !folderAvailable.value
    ) {
      return err({ type: SaveFileErrorCode.INVALID_STATE_ERROR });
    }

    let writable: FileSystemWritableFileStream | undefined;
    try {
      const fileHandle = await handleResult.value.getFileHandle(FILE_NAME, {
        create: true,
      });

      writable = await fileHandle.createWritable();

      await writable.write(json);
      await writable.close();

      return ok();
    } catch (error) {
      // Cleanup failure must not mask the original error
      await writable?.abort().catch((error) => {
        console.debug("(folder-provider.web) Abort error:", error);
      });

      if (error instanceof DOMException) {
        switch (error.name) {
          case "TypeMismatchError":
            return err({ type: SaveFileErrorCode.TYPE_MISMATCH_ERROR });

          case "NoModificationAllowedError":
            return err({
              type: SaveFileErrorCode.NO_MODIFICATION_ALLOWED_ERROR,
            });

          case "AbortError":
            return err({ type: SaveFileErrorCode.ABORT_ERROR });

          case "QuotaExceededError":
            return err({ type: SaveFileErrorCode.QUOTA_EXCEED_ERROR });

          case "NotAllowedError": // TOCTOU: permission revoked after the check
            return err({ type: SaveFileErrorCode.INVALID_STATE_ERROR });
        }
      }

      throw new Error(
        `folder-provider.web: unexpected failure in saveFile (${FILE_NAME})`,
        {
          cause: error,
        },
      );
    }
  }

  getFileName(): string | null {
    return this.fileName;
  }
}
