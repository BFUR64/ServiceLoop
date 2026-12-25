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

  private constructor(
    persistence: FolderPersistence,
    picker: FolderPicker,
    provider: FolderProvider,
  ) {
    this.persistence = persistence;
    this.picker = picker;
    this.provider = provider;
  }
  create(): Promise<IFolderManager> {
    throw new Error("Method not implemented.");
  }

  static async create(): Promise<IFolderManager> {
    const persistence = new WebFolderPersistence();
    const picker = new WebFolderPicker(persistence);
    const provider = new WebFolderProvider(persistence, picker);

    await persistence.initHandle();

    return new FolderManager(persistence, picker, provider);
  }
}
