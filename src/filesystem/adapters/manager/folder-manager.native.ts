import { err, ok } from "neverthrow";
import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import type { FolderPicker } from "../picker/folder-picker.interface";
import {
  LoadFileErrorCode,
  type FileProvider,
} from "../provider/file-provider.interface";
import type { IFolderManager } from "./folder-manager.interface";

export class FolderManager implements IFolderManager {
  persistence: FolderPersistence = {
    async requestFolderAccess() {
      return ok(true);
    },

    async hasFolderAccess() {
      return ok(true);
    },
  };

  picker: FolderPicker = {
    async selectFolder() {
      return ok(true);
    },

    async checkFolderAvailability() {
      return ok(true);
    },
  };

  provider: FileProvider = {
    async loadFile() {
      return err({ type: LoadFileErrorCode.NOT_FOUND_ERROR });
    },

    async saveFile() {
      return ok(undefined);
    },

    getFileName() {
      return null;
    },
  };
}

export class FolderManagerFactory {
  static async create(): Promise<IFolderManager> {
    return new FolderManager();
  }
}
