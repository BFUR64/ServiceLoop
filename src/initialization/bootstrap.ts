import { FolderManager } from "@/fs-adapters/manager/folder-manager";

export let folderManager: undefined | FolderManager = undefined;

export async function bootstrap() {
  folderManager = await FolderManager.create();
}
