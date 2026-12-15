/**
 * Name: macro-chart.tsx
 * Author: Owen Sharpe
 * Description: A history chart for macro indicators, with range presets and drag to zoom. It shows up to four lines that share a unit, or one indicator at a time when their scales differ.
 */

"use client";

import { useState } from "react";

import type { MacroIndicator } from "@/lib/credit";
import {
  ChartPanel,
  DotLegend,
  HeroFigure,
  RANGE_PRESETS,
  RangeControls,
  ToggleChips,
  useRange,
  useSlots,
} from "./chart-chrome";
import { dayToMs, macroValue, periodLabel } from "./format";
import { LineChart, type ChartSeries } from "./line-chart";
import { INK, MAX_SERIES, SLOTS } from "./palette";

const COLORS = [INK, SLOTS[0], SLOTS[1], SLOTS[2]];
// under a year shows too few monthly points to be a chart
const PRESETS = RANGE_PRESETS.filter((p) => ["1Y", "3Y", "5Y", "MAX"].includes(p.key));
const AGENCIES: Record<string, string> = {
  BLS: "U.S. Bureau of Labor Statistics",
  BEA: "U.S. Bureau of Economic Analysis",
  "Census Bureau": "U.S. Census Bureau",
  "Labor Department": "U.S. Department of Labor",
};
const CADENCE = { weekly: "Weekly", monthly: "Monthly", quarterly: "Quarterly" };

/** png credit line naming each agency once */
function sourceLine(items: MacroIndicator[]): string {
  const names = [...new Set(items.map((i) => AGENCIES[i.source] ?? i.source))];
  return `${names.join(" and ")}, via FRED`;
}

const fullName = (i: MacroIndicator) => (i.measure ? `${i.label}, ${i.measure}` : i.label);

export function MacroChart({
  items,
  defaultKeys,
  multi = false,
  title,
  description,
  filePrefix,
  chipsLabel,
  height = 300,
}: {
  items: MacroIndicator[];
  defaultKeys: string[];
  /** lines can stack only when they share a unit and cadence */
  multi?: boolean;
  // png title and what the lines measure; one-at-a-time panels title by indicator
  title?: string;
  description?: string;
  filePrefix: string;
  chipsLabel: string;
  height?: number;
}) {
  const slots = useSlots(MAX_SERIES, defaultKeys, 1);
  const [single, setSingle] = useState(defaultKeys[0]);
  const lines = (multi ? slots.picked.map((p) => ({ key: p.key, color: COLORS[p.slot] })) : [{ key: single, color: INK }])
    .map(({ key, color }) => ({ item: items.find((i) => i.key === key), color }))
    .filter((l): l is { item: MacroIndicator; color: string } => l.item != null);
  const lead = lines[0]?.item ?? items[0];

  // every period any picked line has, so the window anchors on what's shown
  const own = [...new Set(lines.flatMap((l) => l.item.dates))].sort();
  const min = dayToMs(own[0]);
  const max = dayToMs(own[own.length - 1]);
  const range = useRange(min, max, "5Y");

  const dates = own.filter((d) => dayToMs(d) >= range.from && dayToMs(d) <= range.to);
  const byDate = lines.map((l) => new Map(l.item.dates.map((d, i) => [d, l.item.values[i]])));
  const signed = lead.transform === "diff";
  const fmt = (v: number) => macroValue(v, lead.unit, signed);
  // one line leads with its latest print; several each carry theirs in the legend
  const hero =
    lines.length === 1
      ? {
          value: lead.latest != null ? fmt(lead.latest) : "–",
          unit: `${fullName(lead)}, ${lead.period ? periodLabel(lead.period, lead.frequency) : ""}`,
          note: `prior ${macroValue(lead.prior, lead.unit, signed)} · year ago ${macroValue(lead.year_ago, lead.unit, signed)}`,
        }
      : null;
  const printOf = (it: MacroIndicator) =>
    it.period ? `${macroValue(it.latest, it.unit)}, ${periodLabel(it.period, it.frequency)}` : undefined;
  const legendNote = "Latest print for each.";
  const series: ChartSeries[] = lines.map((l, k) => ({
    key: l.item.key,
    label: fullName(l.item),
    values: dates.map((d) => byDate[k].get(d) ?? null),
    color: l.color,
    width: lines.length === 1 ? 1.5 : 2,
    latest: hero ? undefined : printOf(l.item),
  }));
  const first = dates[0];
  const last = dates[dates.length - 1];
  const span = first && last ? `${periodLabel(first, lead.frequency, true)} to ${periodLabel(last, lead.frequency, true)}` : "";

  const pngTitle = multi ? (title ?? chipsLabel) : fullName(lead);
  const pngDescription = multi
    ? (description ?? "")
    : `${lead.unit === "k" ? "Thousands, seasonally adjusted" : "Seasonally adjusted"}. ${CADENCE[lead.frequency]}`;

  return (
    <ChartPanel
      download={{
        filename: `${filePrefix}-${first ?? "x"}-to-${last ?? "x"}.csv`,
        rows: [["period", ...lines.map((l) => fullName(l.item))], ...dates.map((d, i) => [d, ...series.map((s) => s.values[i])])],
      }}
      image={{
        filename: `${filePrefix}${multi ? "" : `-${lead.key.toLowerCase().replace(/_/g, "-")}`}-${first ?? "x"}-to-${last ?? "x"}`,
        title: pngTitle,
        subtitle: span ? `${pngDescription}, ${span}` : pngDescription,
        source: sourceLine(lines.map((l) => l.item)),
        figure: hero && lead.latest != null ? hero : undefined,
        legendNote: hero ? undefined : legendNote,
      }}
    >
      <div className="pr-22">
        <ToggleChips
          items={items.map((i) => ({ key: i.key, label: i.label }))}
          colors={Object.fromEntries(lines.map((l) => [l.item.key, l.color]))}
          onToggle={multi ? slots.toggle : setSingle}
          full={multi && slots.full}
          label={chipsLabel}
        />
      </div>

      <div className="mt-5">
        {hero ? (
          <HeroFigure {...hero} />
        ) : (
          <>
            <DotLegend items={lines.map((l) => ({ label: l.item.label, color: l.color, value: printOf(l.item) }))} />
            <p className="mt-1 text-xs" style={{ color: "var(--viz-muted)" }}>
              {legendNote}
            </p>
          </>
        )}
      </div>

      <div className="mt-5">
        <RangeControls range={range} min={min} max={max} days={own} presets={PRESETS} />
      </div>

      <div className="mt-3">
        {dates.length > 1 ? (
          <LineChart
            x={dates.map(dayToMs)}
            labels={dates.map((d) => periodLabel(d, lead.frequency, true))}
            series={series}
            unit={lead.unit}
            format={fmt}
            bridgeGaps
            monthTicks
            height={height}
            zero={lines.some((l) => l.item.measure !== "")}
            yAxis="right"
            onBrush={(a, b) => range.custom(a, b)}
            dragMode="zoom"
            ariaLabel={`${lines.map((l) => fullName(l.item)).join("; ")}, ${span}`}
          />
        ) : (
          <p className="py-16 text-center text-sm" style={{ color: "var(--viz-muted)" }}>
            Not enough releases in that window.
          </p>
        )}
        <p className="mt-2 text-[11px]" style={{ color: "var(--viz-muted)" }}>
          Lines join straight across a period with no published figure, such as October 2025 CPI, which was never
          released because of the shutdown.<span className="hidden sm:inline"> Drag across the chart to zoom in.</span>
        </p>
      </div>
    </ChartPanel>
  );
}
