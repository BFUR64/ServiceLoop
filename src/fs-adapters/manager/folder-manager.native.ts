import { err, ok } from "neverthrow";
import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import type { FolderPicker } from "../picker/folder-picker.interface";
import {
  LoadFileErrorCode,
  type FolderProvider,
} from "../provider/folder-provider.interface";
import type { IFolderManager } from "./folder-manager.interface";

export class FolderManager implements IFolderManager {
  picker: FolderPicker = {
    async requestFolder() {
      return ok(true);
    },

    async folderAvailable() {
      return ok(false);
    },
  };

  provider: FolderProvider = {
    async loadFile() {
      return err({ type: LoadFileErrorCode.NOT_FOUND_ERROR });
    },

    async saveFile() {
      return ok(undefined);
    },

    async fileExists() {
      return ok(false);
    },
  };

  persistence: FolderPersistence = {
    async requestPermission() {
      return ok(true);
    },

    async hasPermission() {
      return false;
    },
  };
}
