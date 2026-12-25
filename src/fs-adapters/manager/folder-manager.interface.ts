import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import type { FolderPicker } from "../picker/folder-picker.interface";
import type { FolderProvider } from "../provider/folder-provider.interface";

export interface IFolderManager {
  readonly picker: FolderPicker;
  readonly provider: FolderProvider;
  readonly persistence: FolderPersistence;

  create(): Promise<IFolderManager>;
}
