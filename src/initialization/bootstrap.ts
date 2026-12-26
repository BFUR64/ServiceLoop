import { FolderManagerFactory } from "@/fs-adapters/manager/folder-manager";
import type { IFolderManager } from "@/fs-adapters/manager/folder-manager.interface";

export let folderManager: undefined | IFolderManager = undefined;

export async function bootstrap() {
  folderManager = await FolderManagerFactory.create();
}
