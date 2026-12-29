import type { FolderPersistence } from "../persistence/folder-persistence.interface";
import type { FolderPicker } from "../picker/folder-picker.interface";
import type { FileProvider } from "../provider/file-provider.interface";

export interface IFolderManager {
  readonly picker: FolderPicker;
  readonly provider: FileProvider;
  readonly persistence: FolderPersistence;
}
