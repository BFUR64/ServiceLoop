import { WarningSnackContext } from "@/components/snackbars/SnackContext";
import { useContext } from "react";

export function useWarningSnack() {
  const context = useContext(WarningSnackContext);

  if (context === null) {
    throw new Error("useWarningSnack must be used within WarningSnackProvider");
  }

  return context;
}
