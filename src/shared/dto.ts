export function requireString(dtoName: string, fieldName: string, value: unknown, options?: { allowEmpty?: boolean }) {
  if (typeof value !== "string" || (!options?.allowEmpty && value.length === 0)) {
    throw new Error(`${dtoName}.${fieldName} must be a${options?.allowEmpty ? "" : " non-empty"} string`);
  }
  return value;
}

export function requireNumber(dtoName: string, fieldName: string, value: unknown) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new Error(`${dtoName}.${fieldName} must be a number`);
  }
  return value;
}
