export function normalizeOdometer(stringNum: string): number {
  const number = Number.parseInt(stringNum);

  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }

  return number;
}

export function normalizeOptionalNumber(text: string): number | null {
  if (text.trim() === "") return null;

  const number = Number.parseInt(text, 10);

  if (!Number.isFinite(number) || number < 0) {
    return null;
  }

  return number;
}

export function normalizeInput(text: string): string {
  return text.replace(/\s+/g, " ").replace(/^\s+/, "");
}
