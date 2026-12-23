export function assertNever(value: never): never {
  throw new Error(`Unhandled state in switch: ${value}`);
}
