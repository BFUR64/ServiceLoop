import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import { WebFolderPersistence } from "../persistence/folder-persistence.web";
import type { FolderPicker } from "../picker/folder-picker.interface";
import { WebFolderPicker } from "../picker/folder-picker.web";
import type { FolderProvider } from "../provider/folder-provider.interface";
import { WebFolderProvider } from "../provider/folder-provider.web";
import type { IFolderManager } from "./folder-manager.interface";

export class FolderManager implements IFolderManager {
  persistence: FolderPersistence;
  picker: FolderPicker;
  provider: FolderProvider;

  constructor() {
    const localPersistence = new WebFolderPersistence();
    const localPicker = new WebFolderPicker(localPersistence);
    const localProvider = new WebFolderProvider(localPersistence, localPicker);

    this.persistence = localPersistence;
    this.picker = localPicker;
    this.provider = localProvider;

    localPersistence.initHandle();
  }
}
