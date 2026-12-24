export function normalizeOdometer(stringNum: string): number {
  const number = Number.parseInt(stringNum);

  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }

  return number;
}
