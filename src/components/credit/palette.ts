/**
 * Name: palette.ts
 * Author: Owen Sharpe
 * Description: Chart colors by role, pointing at the viz tokens in globals.css, plus the heatmap cell shading helper.
 */

/** today's series, or a lone series */
export const INK = "var(--viz-ink)";
/** backdrop series when there's only one thing to compare against */
export const COMPARE = "var(--viz-compare)";
/** up to four series beside ink, in order; validated as a set */
export const SLOTS = ["var(--viz-1)", "var(--viz-2)", "var(--viz-3)", "var(--viz-4)"] as const;
/** how many series a chart lets you turn on at once */
export const MAX_SERIES = 4;
/** heatmap gain pole, paired with LOSS */
export const GAIN = "var(--viz-1)";
/** returns use teal-green; a truer green fails the colorblind check vs claret */
export const RETURN_GAIN = "var(--viz-4)";
export const LOSS = "var(--viz-2)";

/** tinted cell background: blue positive, claret negative, scaled to `scale` */
export function heatStyle(v: number | null | undefined, scale: number, max = 32, gain: string = GAIN) {
  if (v == null || v === 0 || !scale) return undefined;
  const strength = Math.round(Math.min(1, Math.abs(v) / scale) * max);
  return { background: `color-mix(in oklch, ${v > 0 ? gain : LOSS} ${strength}%, transparent)` };
}
