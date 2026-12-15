/**
 * Name: policy-panel.tsx
 * Author: Owen Sharpe
 * Description: The Fed funds target range as a shaded corridor, with the effective fed funds rate and SOFR drawn through it. Includes range presets, drag to zoom or measure, and the latest move.
 */

"use client";

import { useState } from "react";

import type { Policy, PolicyMove } from "@/lib/credit";
import { ChartPanel, ChartTabs, DotLegend, HeroFigure, RangeControls, useRange } from "./chart-chrome";
import { SOURCES } from "./chart-export";
import { dayToMs, formatDay, pct, signedBp } from "./format";
import { LineChart, type ChartSeries } from "./line-chart";
import { INK, SLOTS } from "./palette";

const RANGE_COLOR = "var(--viz-3)";

/** the range in force on each day; `moves` and `dates` both ascend */
function rangeOn(moves: PolicyMove[], dates: string[]) {
  const lower: (number | null)[] = [];
  const upper: (number | null)[] = [];
  let k = -1;
  for (const d of dates) {
    while (k + 1 < moves.length && moves[k + 1].date <= d) k++;
    lower.push(k >= 0 ? moves[k].lower_pct : null);
    upper.push(k >= 0 ? moves[k].upper_pct : null);
  }
  return { lower, upper };
}

const corridor = (lo: number, hi: number) => `${lo.toFixed(2)}–${hi.toFixed(2)}%`;

/** last value and its day, for the legend */
function latest(dates: string[], values: (number | null)[]) {
  for (let i = values.length - 1; i >= 0; i--) {
    const v = values[i];
    if (v != null) return { value: v, date: dates[i] };
  }
  return null;
}

export function PolicyPanel({ policy }: { policy: Policy }) {
  const min = dayToMs(policy.dates[0]);
  const max = dayToMs(policy.dates[policy.dates.length - 1]);
  const range = useRange(min, max, "3Y");
  const [dragMode, setDragMode] = useState<"zoom" | "measure">("zoom");

  const keep = policy.dates.map((d, i) => i).filter((i) => {
    const ms = dayToMs(policy.dates[i]);
    return ms >= range.from && ms <= range.to;
  });
  const dates = keep.map((i) => policy.dates[i]);
  const effr = keep.map((i) => policy.effr_pct[i]);
  const sofr = keep.map((i) => policy.sofr_pct[i]);
  const bounds = rangeOn(policy.moves, dates);
  const lastEffr = latest(policy.dates, policy.effr_pct);
  const lastSofr = latest(policy.dates, policy.sofr_pct);
  const reading = (r: ReturnType<typeof latest>) => (r ? `${pct(r.value)}, ${formatDay(r.date)}` : undefined);
  const series: ChartSeries[] = [
    { key: "EFFR", label: "Effective fed funds rate", values: effr, color: INK, width: 1.5, strong: true, latest: reading(lastEffr) },
    ...(sofr.some((v) => v != null)
      ? [{ key: "SOFR", label: "SOFR", values: sofr, color: SLOTS[0], width: 1.5, latest: reading(lastSofr) }]
      : []),
  ];

  const move = policy.moves.length > 1 ? policy.moves[policy.moves.length - 1] : null;
  const before = policy.moves.length > 1 ? policy.moves[policy.moves.length - 2] : null;
  const change = move && before ? (move.upper_pct - before.upper_pct) * 100 : null;
  const hero = {
    value: corridor(policy.target_lower_pct, policy.target_upper_pct),
    unit: "Fed funds target range",
    note: move && change ? `${signedBp(change)} bp, effective ${formatDay(move.date, "long")}` : undefined,
  };
  const first = dates[0];
  const last = dates[dates.length - 1];
  const span = first && last ? `${formatDay(first, "long")} to ${formatDay(last, "long")}` : "";

  return (
    <ChartPanel
      download={{
        filename: `fed-funds-sofr-${first ?? "x"}-to-${last ?? "x"}.csv`,
        rows: [
          ["date", "target_lower_pct", "target_upper_pct", "effr_pct", "sofr_pct"],
          ...dates.map((d, i) => [d, bounds.lower[i], bounds.upper[i], effr[i], sofr[i]]),
        ],
      }}
      image={{
        filename: `fed-funds-sofr-${first ?? "x"}-to-${last ?? "x"}`,
        title: "Fed Funds Target Range, EFFR and SOFR",
        subtitle: span ? `Overnight rates in percent. Daily, ${span}` : "Overnight rates in percent",
        source: SOURCES.policy,
        figure: hero,
      }}
    >
      <div className="pr-22">
        <HeroFigure {...hero} />
      </div>

      <div className="mt-4">
        <DotLegend
          items={[
            ...(lastEffr ? [{ label: "EFFR", color: INK, value: reading(lastEffr) }] : []),
            ...(lastSofr ? [{ label: "SOFR", color: SLOTS[0], value: reading(lastSofr) }] : []),
            { label: "Target range", color: `color-mix(in oklch, ${RANGE_COLOR} 45%, var(--viz-panel))` },
          ]}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <RangeControls range={range} min={min} max={max} days={policy.dates} />
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--viz-muted)" }}>
            Drag to
          </span>
          <ChartTabs
            items={[
              { key: "zoom", label: "Zoom" },
              { key: "measure", label: "Measure" },
            ]}
            value={dragMode}
            onChange={(k) => setDragMode(k as "zoom" | "measure")}
            label="What dragging across the chart does"
          />
        </div>
      </div>

      <div className="mt-3">
        {dates.length > 1 ? (
          <LineChart
            x={dates.map(dayToMs)}
            series={series}
            unit="pct"
            band={{ upper: bounds.upper, lower: bounds.lower, color: RANGE_COLOR, label: "Target range", step: true }}
            difference={series.length > 1 ? { a: "SOFR", b: "EFFR", label: "SOFR minus EFFR" } : undefined}
            height={300}
            yAxis="right"
            onBrush={(a, b) => range.custom(a, b)}
            dragMode={dragMode}
            measure={{ percent: false, goodWhen: "neutral" }}
            ariaLabel={`Fed funds target range, effective fed funds rate and SOFR, ${span}`}
          />
        ) : (
          <p className="py-16 text-center text-sm" style={{ color: "var(--viz-muted)" }}>
            No fixings in that window.
          </p>
        )}
        <p className="mt-2 text-[11px]" style={{ color: "var(--viz-muted)" }}>
          EFFR is the average rate on unsecured overnight loans between banks; SOFR is the rate on overnight loans
          backed by Treasuries. Both are published each morning for the previous business day.
          <span className="hidden sm:inline"> Drag across the chart to {dragMode === "zoom" ? "zoom in" : "measure the change"}.</span>
        </p>
      </div>
    </ChartPanel>
  );
}
