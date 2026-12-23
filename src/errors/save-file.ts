import type { WarningSnackAction } from "@/components/snackbars/SnackContext";
import type { FolderManager } from "@/fs-adapters/manager/folder-manager.web";
import type { ErrorState } from "@/models/states";
import { getServiceData } from "@/state/service-data-store";
import { handleSaveFileError } from "./handle-save-file-error";

export async function saveFile(
  folderManager: FolderManager,
  reconcileDialogState: (error?: ErrorState) => Promise<void>,
  showWarningSnack: (
    message: string,
    duration?: number,
    action?: WarningSnackAction,
  ) => void,
): Promise<void> {
  const result = await folderManager.provider.saveFile(getServiceData());

  if (result.isErr()) {
    await handleSaveFileError(
      result.error,
      folderManager,
      reconcileDialogState,
      showWarningSnack,
    );
    return;
  }

  await reconcileDialogState();
}
