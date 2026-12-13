/**
 * Name: credit.ts
 * Author: Owen Sharpe
 * Description: Types for content/credit/latest.json from the markets job, and the loader that reads it at build time.
 */

import fs from "fs";
import path from "path";

/** shape owned by the python models in pipeline/src/sharper_pipeline/markets.
 *  `_pct` is percent, `_bp` basis points; arrays align with `tenors` / `dates`; null is a missing print */

export interface CurveComparison {
  key: string;
  label: string;
  date: string;
  yields: (number | null)[];
}

export interface Curve {
  tenors: string[];
  years: number[];
  date: string;
  yields: (number | null)[];
  comparisons: CurveComparison[];
}

export interface Replay {
  dates: string[];
  yields: (number | null)[][];
}

export interface Slope {
  key: string;
  label: string;
  current_bp: number;
  changes_bp: Record<string, number | null>;
  dates: string[];
  values_bp: number[];
}

export interface Rates {
  as_of: string;
  nominal: Curve;
  real: Curve | null;
  replay: Replay;
  slopes: Slope[];
}

export interface CreditBucket {
  key: string;
  label: string;
  group: "IG" | "HY";
  is_index: boolean;
  oas_bp: number | null;
  oas_changes_bp: Record<string, number | null>;
  oas_percentile: number | null;
  oas_min_bp: number | null;
  oas_max_bp: number | null;
  oas_history_bp: (number | null)[];
  yield_pct: number | null;
  yield_changes_bp: Record<string, number | null>;
  returns_pct: Record<string, number | null>;
  // weekly snapshot, schema 2+. prior week is last week's close; ranges trail 52 weeks
  oas_prior_week_bp?: number | null;
  oas_52w_low_bp?: number | null;
  oas_52w_high_bp?: number | null;
  ytw_pct?: number | null;
  ytw_prior_week_pct?: number | null;
  ytw_52w_low_pct?: number | null;
  ytw_52w_high_pct?: number | null;
  /** one per `Credit.weeks`, newest first */
  weekly_returns_pct?: (number | null)[];
}

export interface MaturityBucket {
  key: string;
  label: string;
  oas_bp: number | null;
  comparisons_bp: Record<string, number | null>;
}

/** an ICE BofA index outside the US, one value per `Credit.dates` */
export interface GlobalSpread {
  key: string;
  label: string;
  oas_bp: number | null;
  oas_changes_bp: Record<string, number | null>;
  oas_history_bp: (number | null)[];
}

export interface WeekEnd {
  date: string;
  /** week isn't over yet, so its return is week-to-date */
  partial: boolean;
}

export interface Credit {
  as_of: string;
  history_start: string;
  dates: string[];
  buckets: CreditBucket[];
  maturity: MaturityBucket[];
  global_spreads?: GlobalSpread[];
  weeks?: WeekEnd[];
  prior_week_end?: string | null;
}

export interface PolicyMove {
  /** first day the range applied */
  date: string;
  lower_pct: number;
  upper_pct: number;
}

/** fed target range and overnight rates; `moves` opens with the range in force when `dates` begin */
export interface Policy {
  as_of: string;
  target_lower_pct: number;
  target_upper_pct: number;
  moves: PolicyMove[];
  dates: string[];
  effr_pct: (number | null)[];
  /** null before sofr began in april 2018 */
  sofr_pct: (number | null)[];
}

/** one headline figure, e.g. cpi y/y; `dates` start each period (week end for weekly) */
export interface MacroIndicator {
  key: string;
  label: string;
  group: "Inflation" | "Labor" | "Growth";
  /** how it's quoted, e.g. "y/y"; empty for a plain level */
  measure: string;
  transform: "yoy" | "mom" | "diff" | "level";
  /** "pct" is percent, "k" thousands */
  unit: "pct" | "k";
  frequency: "weekly" | "monthly" | "quarterly";
  source: string;
  series_id: string;
  period: string | null;
  latest: number | null;
  /** the previous period, null when it wasn't published */
  prior: number | null;
  year_ago: number | null;
  dates: string[];
  values: number[];
}

export interface Macro {
  /** newest period across indicators */
  as_of: string;
  indicators: MacroIndicator[];
}

export interface Source {
  name: string;
  url: string;
  note: string;
}

export interface MarketsSnapshot {
  schema_version: number;
  generated_at: string;
  rates: Rates | null;
  credit: Credit | null;
  // schema 4+
  macro?: Macro | null;
  policy?: Policy | null;
  sources: Source[];
}

const snapshotFile = path.join(process.cwd(), "content/credit/latest.json");

/** latest snapshot, or null before the markets job has ever run */
export function getMarketsSnapshot(): MarketsSnapshot | null {
  try {
    return JSON.parse(fs.readFileSync(snapshotFile, "utf8")) as MarketsSnapshot;
  } catch {
    return null;
  }
}
