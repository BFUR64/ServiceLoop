export const SUPPORTS_FSA =
  typeof window !== "undefined" &&
  "showDirectoryPicker" in window &&
  "showOpenFilePicker" in window &&
  "showSaveFilePicker" in window;

export const FILE_NAME = "service-loop.json";
