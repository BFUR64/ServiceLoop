import { FolderManager } from "@/fs-adapters/manager/folder-manager";

export let folderManager: undefined | FolderManager = undefined;

export function bootstrap() {
  folderManager = new FolderManager();
}
