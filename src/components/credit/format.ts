/**
 * Name: format.ts
 * Author: Owen Sharpe
 * Description: Number and date formatting shared by the Markets charts and tables. Kept free of fs so client and server code can both use it.
 */

const MINUS = "−";

export function pct(value: number | null | undefined, digits = 2): string {
  return value == null ? "–" : `${value < 0 ? MINUS : ""}${Math.abs(value).toFixed(digits)}%`;
}

export function bp(value: number | null | undefined): string {
  return value == null ? "–" : `${value < 0 ? MINUS : ""}${Math.abs(Math.round(value))}`;
}

/** signed, for changes: +12, −3, 0 */
export function signedBp(value: number | null | undefined): string {
  if (value == null) return "–";
  const rounded = Math.round(value);
  if (rounded === 0) return "0";
  return `${rounded > 0 ? "+" : MINUS}${Math.abs(rounded)}`;
}

export function signedPct(value: number | null | undefined, digits = 2): string {
  if (value == null) return "–";
  const fixed = Math.abs(value).toFixed(digits);
  if (Number(fixed) === 0) return fixed;
  return `${value > 0 ? "+" : MINUS}${fixed}`;
}

/** macro figure in its unit: percent to one decimal, or thousands */
export function macroValue(v: number | null | undefined, unit: "pct" | "k", signed = false): string {
  if (v == null) return "–";
  const abs = unit === "pct" ? Math.abs(v).toFixed(1) : Math.round(Math.abs(v)).toLocaleString("en-US");
  // no sign on a figure that rounds to zero
  const zero = Number(abs.replace(/,/g, "")) === 0;
  const sign = zero ? "" : v < 0 ? MINUS : signed ? "+" : "";
  return `${sign}${abs}${unit === "pct" ? "%" : "k"}`;
}

/** a release period: "Nov 2026", "Q3 2026", or "Week to Dec 5" */
export function periodLabel(day: string, frequency: "weekly" | "monthly" | "quarterly", long = false): string {
  const d = new Date(dayToMs(day));
  if (frequency === "weekly") return `Week to ${formatDay(day, long ? "long" : "short")}`;
  if (frequency === "quarterly") return `Q${Math.floor(d.getUTCMonth() / 3) + 1} ${d.getUTCFullYear()}`;
  return d.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", year: "numeric" });
}

/** "yyyy-mm-dd" as a utc timestamp, so nothing shifts a day in the browser */
export function dayToMs(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatDay(day: string | number, style: "short" | "long" = "short"): string {
  const ms = typeof day === "number" ? day : dayToMs(day);
  return new Date(ms).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: style === "long" || typeof day === "number" ? "numeric" : undefined,
  });
}
