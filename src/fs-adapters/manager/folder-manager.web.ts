import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import { WebFolderPersistence } from "../persistence/folder-persistence.web";
import type { FolderPicker } from "../picker/folder-picker.interface";
import { WebFolderPicker } from "../picker/folder-picker.web";
import type { FileProvider } from "../provider/file-provider.interface";
import { WebFileProvider } from "../provider/file-provider.web";
import type { IFolderManager } from "./folder-manager.interface";

export class FolderManager implements IFolderManager {
  persistence: FolderPersistence;
  picker: FolderPicker;
  provider: FileProvider;

  public constructor(
    persistence: FolderPersistence,
    picker: FolderPicker,
    provider: FileProvider,
  ) {
    this.persistence = persistence;
    this.picker = picker;
    this.provider = provider;
  }
}

export class FolderManagerFactory {
  static async create(): Promise<IFolderManager> {
    const persistence = new WebFolderPersistence();
    const picker = new WebFolderPicker(persistence);
    const provider = new WebFileProvider(persistence, picker);

    await persistence.initHandle();

    return new FolderManager(persistence, picker, provider);
  }
}
