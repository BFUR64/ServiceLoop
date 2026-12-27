import type { DialogState } from "@/models/states";

export class FolderState {
  private dialogState: DialogState = "NONE";
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  getDialogState = () => {
    return this.dialogState;
  };

  setDialogState = (state: DialogState) => {
    if (this.dialogState === state) return;

    this.dialogState = state;

    this.listeners.forEach((listener) => listener());
  };
}
