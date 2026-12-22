import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import type { FolderPicker } from "../picker/folder-picker.interface";
import type { FolderProvider } from "../provider/folder-provider.interface";
import type { IFolderManager } from "./folder-manager.interface";

export class FolderManager implements IFolderManager {
  picker: FolderPicker;
  provider: FolderProvider;
  persistence: FolderPersistence;
}
