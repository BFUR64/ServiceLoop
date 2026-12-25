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
    async selectFolder() {
      return ok(true);
    },

    async checkFolderAvailability() {
      return ok(true);
    },
  };

  provider: FolderProvider = {
    async loadFile() {
      return err({ type: LoadFileErrorCode.NOT_FOUND_ERROR });
    },

    async saveFile() {
      return ok(undefined);
    },
  };

  persistence: FolderPersistence = {
    async requestFolderAccess() {
      return ok(true);
    },

    async hasFolderAccess() {
      return ok(true);
    },
  };
}
