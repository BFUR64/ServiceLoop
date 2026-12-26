import { useEffect, useSyncExternalStore } from "react";
import { FolderController } from "../controllers/folder-controller";
import { useWarningSnack } from "./use-warning-snack";

export const folderController = new FolderController();

export function useFolderController() {
  const dialogState = useSyncExternalStore(
    folderController.subscribe,
    folderController.getDialogState,
    folderController.getDialogState,
  );

  const { showWarningSnack } = useWarningSnack();

  useEffect(() => {
    folderController.setWarningHandler(showWarningSnack);
  }, [showWarningSnack]);

  return { dialogState, folderController };
}
