import { get, set } from "idb-keyval";

import { err, ok, Result } from "neverthrow";
import {
  FolderRequestErrorCode,
  type FolderPersistence,
  type FolderRequestError,
} from "./folder-persistence.interface";

export const HandleErrorCode = {
  NOT_FOUND: "NOT_FOUND",
};

type HandleError = { type: typeof HandleErrorCode.NOT_FOUND };

export const SUPPORTS_FSA =
  typeof window !== "undefined" &&
  "showDirectoryPicker" in window &&
  "showOpenFilePicker" in window &&
  "showSaveFilePicker" in window;

const DB_KEY = "service-data-handler";

let handle: FileSystemDirectoryHandle | undefined = undefined;

export class WebFolderPersistence implements FolderPersistence {
  async initHandle(): Promise<void> {
    handle = await get(DB_KEY);
  }

  getHandle(): Result<FileSystemDirectoryHandle, HandleError> {
    if (handle == undefined) {
      return err({ type: HandleErrorCode.NOT_FOUND });
    }

    return ok(handle);
  }

  async setHandle(newHandle: FileSystemDirectoryHandle): Promise<void> {
    await set(DB_KEY, newHandle);
    handle = newHandle;
  }

  async requestPermission(): Promise<Result<boolean, FolderRequestError>> {
    const handle = this.getHandle();

    if (handle.isErr() || !SUPPORTS_FSA) {
      return ok(false);
    }

    try {
      const result = await handle.value.requestPermission({
        mode: "readwrite",
      });
      return ok(result === "granted");
    } catch {
      return err({ type: FolderRequestErrorCode.SECURITY_ERROR });
    }
  }

  async hasPermission(): Promise<boolean> {
    const result = this.getHandle();

    if (result.isErr() || !SUPPORTS_FSA) {
      return false;
    }

    const permission = await result.value.queryPermission({
      mode: "readwrite",
    });

    return permission === "granted";
  }
}
