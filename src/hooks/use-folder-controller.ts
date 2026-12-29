import { useEffect, useSyncExternalStore } from "react";
import { FolderController } from "../filesystem/folder-controller";
import { useWarningSnack } from "./use-warning-snack";

export const folderController = new FolderController();

export function useFolderController() {
  const dialogState = useSyncExternalStore(
    folderController.folderState.subscribe,
    folderController.folderState.getDialogState,
    folderController.folderState.getDialogState,
  );

  const { showWarningSnack } = useWarningSnack();

  useEffect(() => {
    folderController.setWarningHandler(showWarningSnack);
  }, [showWarningSnack]);

  return { dialogState, folderController };
}
