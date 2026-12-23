import { emptyServiceData } from "@/models/empty-data";
import type { ServiceData } from "@/models/service-data";

let serviceData: ServiceData = emptyServiceData;

const listeners: Set<() => void> = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getServiceData() {
  return serviceData;
}

export function setServiceData(newServiceData: ServiceData) {
  serviceData = newServiceData;
}

export function notify() {
  for (const listener of listeners) {
    listener();
  }
}
