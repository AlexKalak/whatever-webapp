import type { DexAction } from "@/entities/dex";

export function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}

export function formatValue(value: unknown) {
  if (value === undefined || value === null || value === "") return "—";
  return String(value);
}

function toBigIntString(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  return String(value);
}

function toBigInt(value: unknown) {
  const raw = toBigIntString(value);
  if (!raw) return null;

  try {
    return BigInt(raw);
  } catch {
    return null;
  }
}

function isNegative(value: unknown) {
  const amount = toBigInt(value);
  return amount !== null && amount < BigInt(0);
}

export function getDexActionType(_dexType: string | undefined, action: DexAction) {
  const actionType = action.actionType.toLowerCase();

  if (actionType === "swap") {
    if (isNegative(action.amount0)) return "buy";
    return "sell";
  }

  return actionType || "—";
}

export function pickTokenAmount(...values: unknown[]) {
  for (const value of values) {
    const amount = toBigIntString(value);
    if (amount && amount !== "0") return amount;
  }
  return toBigIntString(values[0]);
}

export function formatTokenAmount(value: unknown, decimals = 0, maxFractionDigits = 6) {
  const raw = toBigIntString(value);
  if (!raw) return "—";

  try {
    let amount = BigInt(raw);
    const isNegative = amount < BigInt(0);
    if (isNegative) amount = -amount;

    const fractionDigits = Math.max(0, Math.min(decimals, maxFractionDigits));
    const droppedDigits = decimals - fractionDigits;

    if (droppedDigits > 0) {
      const divisor = BigInt(10) ** BigInt(droppedDigits);
      amount = (amount + divisor / BigInt(2)) / divisor;
    }

    if (fractionDigits <= 0) return `${isNegative ? "-" : ""}${amount.toString()}`;

    const scale = BigInt(10) ** BigInt(fractionDigits);
    const whole = amount / scale;
    const fraction = (amount % scale).toString().padStart(fractionDigits, "0").replace(/0+$/, "");

    return `${isNegative ? "-" : ""}${whole.toString()}${fraction ? `.${fraction}` : ""}`;
  } catch {
    return String(value);
  }
}

export function token0Amount(action: DexAction) {
  return pickTokenAmount(action.amount0);
}

export function token1Amount(action: DexAction) {
  return pickTokenAmount(action.amount1);
}
