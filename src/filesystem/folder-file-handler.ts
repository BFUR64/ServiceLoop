import type { FileRecoveryResult } from "@/models/types";
import { getServiceData } from "@/state/service-data-store";
import type { FolderManager } from "./adapters/manager/folder-manager";
import { handleSaveFileError } from "./folder-file-error-handler";

export class FolderFileHandler {
  saveServiceData = async (
    folderManager: FolderManager,
  ): Promise<FileRecoveryResult> => {
    const serviceData = getServiceData();

    const result = await folderManager.provider.saveFile(serviceData);

    if (result.isErr()) {
      return handleSaveFileError(result.error);
    }

    return { type: "RECOVERED", data: serviceData };
  };
}
