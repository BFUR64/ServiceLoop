import type {
    MaintenanceItem,
    TaskItem,
    VehicleData,
} from "@/models/service-data";
import { calculateDue } from "./time-calculator";

export function sortMaintenanceItems(
  vehicle: VehicleData | undefined,
): { item: MaintenanceItem; due: number }[] | undefined {
  return vehicle?.maintenanceItems
    .map((item) => ({
      item,
      due: calculateDue({
        ...item,
        currentOdometer: vehicle.currentOdometer,
      }),
    }))
    .sort((a, b) => {
      const priorityDiff = Number(b.item.priority) - Number(a.item.priority);

      if (priorityDiff !== 0) return priorityDiff;

      const dueDiff = a.due - b.due;

      if (dueDiff !== 0) return dueDiff;

      return a.item.name.localeCompare(b.item.name);
    });
}

export function sortTaskItems(
  vehicle: VehicleData | undefined,
): TaskItem[] | undefined {
  return vehicle?.taskItems
    ? [...vehicle.taskItems].sort(
        (a, b) => Number(b.priority) - Number(a.priority),
      )
    : undefined;
}
