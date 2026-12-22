import type { FolderPersistence } from "../persistence/folder-persistence";
import type { FolderPicker } from "../picker/folder-picker";
import type { FolderProvider } from "../provider/folder-provider";

export interface FolderManager {
  readonly picker: FolderPicker;
  readonly provider: FolderProvider;
  readonly persistence: FolderPersistence;
}
