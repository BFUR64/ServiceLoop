import type { IFolderManager } from "@/filesystem/adapters/manager/folder-manager.interface";
import { FolderManagerFactory } from "@/filesystem/adapters/manager/folder-manager.web";

export let folderManager: undefined | IFolderManager = undefined;

export async function bootstrap() {
  folderManager = await FolderManagerFactory.create();
}
