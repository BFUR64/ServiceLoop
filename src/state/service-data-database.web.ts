import type { ServiceData } from "@/models/service-data";
import { del, get, set } from "idb-keyval";

export const DB_KEY = "service-data";

/**
 * Saves service data to IndexedDB.
 *
 * @param serviceData - The service data to persist.
 * @throws If the IndexedDB operation fails.
 */
export async function saveToDb(serviceData: ServiceData): Promise<void> {
  await set(DB_KEY, serviceData);
}

/**
 * Loads service data from IndexedDB.
 *
 * @returns The stored service data, or `undefined` if no data exists.
 * @throws If the IndexedDB operation fails.
 */
export async function loadFromDb(): Promise<ServiceData | undefined> {
  return (await get(DB_KEY)) as ServiceData | undefined;
}

/**
 * Deletes service data from IndexedDB.
 *
 * @throws If the IndexedDB operation fails.
 */
export async function deleteFromDb(): Promise<void> {
  await del(DB_KEY);
}
