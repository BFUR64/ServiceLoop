import { getServiceData, subscribe } from "@/state/service-data-store";
import { useSyncExternalStore } from "react";

export function useServiceData() {
  return useSyncExternalStore(subscribe, getServiceData, getServiceData);
}
