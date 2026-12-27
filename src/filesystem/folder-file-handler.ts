import type { FileRecoveryAction } from "@/models/states";
import { getServiceData } from "@/state/service-data-store";
import type { FolderManager } from "./adapters/manager/folder-manager.web";
import { handleSaveFileError } from "./folder-file-error-handler";

export class FolderFileHandler {
  saveServiceData = async (
    folderManager: FolderManager,
  ): Promise<FileRecoveryAction> => {
    const result = await folderManager.provider.saveFile(getServiceData());

    if (result.isErr()) {
      return handleSaveFileError(result.error);
    }

    return { type: "SET_DIALOG", dialog: "NONE" };
  };
}
