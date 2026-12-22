import { WebFolderPersistence } from "../persistence/folder-persistence.web";
import { WebFolderPicker } from "../picker/folder-picker.web";
import { WebFolderProvider } from "../provider/folder-provider.web";
import type { FolderManager } from "./folder-manager";

export class WebFolderManager implements FolderManager {
  persistence: WebFolderPersistence;
  picker: WebFolderPicker;
  provider: WebFolderProvider;

  constructor() {
    this.persistence = new WebFolderPersistence();
    this.picker = new WebFolderPicker(this.persistence);
    this.provider = new WebFolderProvider(this.persistence, this.picker);
  }
}
