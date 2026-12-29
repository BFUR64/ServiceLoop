import { get, set } from "idb-keyval";

import { SUPPORTS_FSA } from "@/models/constants";
import { err, ok, Result } from "neverthrow";
import {
  HasFolderAccessErrorCode,
  RequestFolderAccessErrorCode,
  type FolderPersistence,
  type HasFolderAccessError,
  type RequestFolderAccessError,
} from "./folder-persistence.interface";

export const HandleErrorCode = {
  NOT_FOUND: "NOT_FOUND",
};

type HandleError = { type: typeof HandleErrorCode.NOT_FOUND };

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

  async requestFolderAccess(): Promise<
    Result<boolean, RequestFolderAccessError>
  > {
    if (!SUPPORTS_FSA) {
      return err({ type: RequestFolderAccessErrorCode.WEB_FSA_ERROR });
    }

    const handle = this.getHandle();

    if (handle.isErr()) {
      return err({ type: RequestFolderAccessErrorCode.INVALID_STATE_ERROR });
    }

    try {
      const result = await handle.value.requestPermission({
        mode: "readwrite",
      });
      return ok(result === "granted");
    } catch {
      return err({ type: RequestFolderAccessErrorCode.SECURITY_ERROR });
    }
  }

  async hasFolderAccess(): Promise<Result<boolean, HasFolderAccessError>> {
    if (!SUPPORTS_FSA) {
      return err({ type: HasFolderAccessErrorCode.WEB_FSA_ERROR });
    }

    const handle = this.getHandle();

    if (handle.isErr()) {
      return err({ type: HasFolderAccessErrorCode.NO_FOLDER_ERROR });
    }

    const permission = await handle.value.queryPermission({
      mode: "readwrite",
    });

    return ok(permission === "granted");
  }
}
