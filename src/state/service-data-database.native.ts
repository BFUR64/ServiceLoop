import type { ServiceData } from "@/models/service-data";

export async function saveToDb(serviceData: ServiceData): Promise<void> {}

export async function loadFromDb(): Promise<ServiceData | undefined> {
  return undefined;
}

export async function deleteFromDb(): Promise<void> {}
