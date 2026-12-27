import type { FolderManager } from "@/filesystem/adapters/manager/folder-manager";

let timer: number | undefined;

export async function initFileUpdater(
  folderManager: FolderManager,
  syncData: (folderManager: FolderManager) => Promise<void>,
) {
  clearTimeout(timer);

  timer = setInterval(async () => {
    await syncData(folderManager);
  }, 5000);
}
