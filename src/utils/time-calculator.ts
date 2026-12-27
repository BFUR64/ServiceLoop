import type { IntervalTime } from "@/models/service-data";
import { assertNever } from "./assertion";

export function convertToDay(
  unit: IntervalTime["unit"],
  value: number,
): number {
  switch (unit) {
    case "day":
      return value * 1;
    case "week":
      return value * 7;
    case "month":
      return value * 30;
    case "year":
      return value * 360;

    default:
      assertNever(unit);
  }
}

export function convertMsToDay(value: number) {
  return value / (1000 * 60 * 60 * 24);
}

export function convertToMs(unit: IntervalTime["unit"], value: number) {
  return convertToDay(unit, value) * 24 * 60 * 60 * 1000;
}

interface CalculateDueProp {
  dateServiced: string;
  mileageServiced: number;
  intervalKm: number | null;
  intervalTime: IntervalTime;
  currentOdometer: number;
}

export function calculateDue({
  dateServiced,
  mileageServiced,
  intervalKm,
  intervalTime,
  currentOdometer,
}: CalculateDueProp) {
  const ratios: number[] = [];

  // Distance-based progress
  if (intervalKm !== null && intervalKm > 0) {
    const kmSince = currentOdometer - mileageServiced;
    ratios.push(kmSince / intervalKm);
  }

  // Time-based progress
  if (intervalTime.value !== null && intervalTime.value > 0) {
    const intervalDays = convertToDay(intervalTime.unit, intervalTime.value);
    const daysSince = convertMsToDay(
      Date.now() - new Date(dateServiced).getTime(),
    );
    ratios.push(daysSince / intervalDays);
  }

  // No maintenance interval configured
  if (ratios.length === 0) return 100;

  // Worst-case = whichever is furthest along
  const worst = Math.max(...ratios);

  // Flip to countdown: 1 = healthy, 0 = due, no minimum clamp for sorting
  return Math.min(1, 1 - worst);
}
