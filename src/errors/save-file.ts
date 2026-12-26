import type { FolderManager } from "@/filesystem/adapters/manager/folder-manager.web";
import type { FileRecoveryAction } from "@/models/states";
import { getServiceData } from "@/state/service-data-store";
import { handleSaveFileError } from "./handle-save-file-error";

export async function saveFile(
  folderManager: FolderManager,
): Promise<FileRecoveryAction> {
  const result = await folderManager.provider.saveFile(getServiceData());

  if (result.isErr()) {
    return handleSaveFileError(result.error);
  }

  return { type: "SET_DIALOG", dialog: "NONE" };
}
