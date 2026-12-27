import type { ServiceData } from "@/models/service-data";

export async function saveToDb(serviceData: ServiceData): Promise<void> {
  console.log("To get rid of the TS error: ", serviceData);
}

export async function loadFromDb(): Promise<ServiceData | undefined> {
  return undefined;
}

export async function deleteFromDb(): Promise<void> {}
