/**
 * Name: history-panel.tsx
 * Author: Owen Sharpe
 * Description: A daily history chart for up to four series, with range presets, drag to zoom or measure, and an indexed view.
 */

"use client";

import { useMemo, useState } from "react";

import {
  ChartPanel,
  ChartTabs,
  DotLegend,
  HeroFigure,
  RangeControls,
  ToggleChips,
  useRange,
  useSlots,
} from "./chart-chrome";
import { dayToMs, formatDay, signedBp } from "./format";
import { LineChart, type ChartSeries } from "./line-chart";
import { INK, MAX_SERIES, SLOTS } from "./palette";

/** first series in ink (the single-series look), then blue, claret and gold */
const HISTORY_COLORS = [INK, SLOTS[0], SLOTS[1], SLOTS[2]];

export interface HistoryItem {
  key: string;
  label: string;
  groupStart?: boolean;
  /** under the hero figure, e.g. "bp, 10Y minus 2Y" */
  unitLabel: string;
  /** names the line in the tooltip and csv */
  seriesLabel: string;
  dates: string[];
  values: (number | null)[];
  /** skip the below-zero wash even when the panel shades (not an inversion) */
  noShade?: boolean;
}

type Mode = "level" | "indexed";

/** what an `extra` control can do to the panel's selection */
export interface SelectionApi {
  isOn: (key: string) => boolean;
  /** turn a series on if there's room; no-op when already on or full */
  turnOn: (key: string) => void;
  full: boolean;
}

/** one series gets a hero figure; several get a legend of level and change */
export function HistoryPanel({
  items,
  defaultKeys,
  defaultRange = "MAX",
  zero = false,
  shadeBelowZero = false,
  indexable = false,
  measurePercent = false,
  goodWhen = "neutral",
  filePrefix,
  chipsLabel,
  height = 300,
  extra,
  image,
}: {
  items: HistoryItem[];
  defaultKeys: string[];
  defaultRange?: string;
  zero?: boolean;
  shadeBelowZero?: boolean;
  /** offer an indexed view, for series whose levels differ by orders of magnitude */
  indexable?: boolean;
  /** measuring adds % change (spreads yes; slopes, which cross zero, no) */
  measurePercent?: boolean;
  /** which way a measured change shades blue; "neutral" leaves it unshaded */
  goodWhen?: "up" | "down" | "neutral";
  filePrefix: string;
  chipsLabel: string;
  height?: number;
  /** controls under the chips, e.g. pickers that define a custom series */
  extra?: (api: SelectionApi) => React.ReactNode;
  // png title, what the lines measure, and the data credit
  image: { title: string; description: string; source: string };
}) {
  const slots = useSlots(MAX_SERIES, defaultKeys, 1);
  const [mode, setMode] = useState<Mode>("level");
  const [dragMode, setDragMode] = useState<"zoom" | "measure">("zoom");

  // each series by date, for lining several up on one axis
  const byDate = useMemo(
    () =>
      Object.fromEntries(
        items.map((it) => [it.key, new Map(it.dates.map((d, i) => [d, it.values[i]]))])
      ),
    [items]
  );
  const allDates = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => it.dates.forEach((d) => set.add(d)));
    return [...set].sort();
  }, [items]);
  const min = dayToMs(allDates[0]);
  const max = dayToMs(allDates[allDates.length - 1]);
  const range = useRange(min, max, defaultRange);

  const picked = slots.picked.map(({ key, slot }) => ({
    item: items.find((it) => it.key === key)!,
    color: HISTORY_COLORS[slot],
  }));
  // closes in the window where at least one picked series has a value
  const dates = allDates.filter((d) => {
    const ms = dayToMs(d);
    return ms >= range.from && ms <= range.to && picked.some((p) => byDate[p.item.key]?.get(d) != null);
  });
  const x = dates.map(dayToMs);

  const lines = picked.map(({ item, color }) => {
    const raw = dates.map((d) => byDate[item.key].get(d) ?? null);
    const first = raw.find((v) => v != null) ?? null;
    const lastValue = [...raw].reverse().find((v) => v != null) ?? null;
    const values =
      mode === "indexed" && first ? raw.map((v) => (v == null ? null : (v / first) * 100)) : raw;
    return { item, color, raw, values, first, last: lastValue };
  });
  const indexed = mode === "indexed" && indexable;

  const since = dates.length ? formatDay(dates[0], "long") : "";
  const changeNote = (l: (typeof lines)[number]) =>
    l.first != null && l.last != null ? `${signedBp(l.last - l.first)} bp since ${since}` : undefined;
  // one line leads with its level; several each carry level and change in the legend
  const hero =
    lines.length === 1
      ? {
          value: lines[0].last != null ? signedOrPlain(lines[0].last, zero) : "–",
          unit: lines[0].item.unitLabel,
          note: changeNote(lines[0]),
        }
      : null;
  const legendValue = (l: (typeof lines)[number]) =>
    l.last != null ? `${signedOrPlain(l.last, zero)} bp, ${signedBp(l.first != null ? l.last - l.first : null)}` : undefined;
  const legendNote = `Latest level, then the change in bp since ${since}.`;

  const series: ChartSeries[] = lines.map((l) => ({
    key: l.item.key,
    label: indexed ? `${l.item.label} (start = 100)` : l.item.seriesLabel,
    values: indexed ? l.values : l.raw,
    color: l.color,
    width: lines.length === 1 ? 1.5 : 2,
    latest: hero ? undefined : legendValue(l),
  }));

  return (
    <ChartPanel
      download={{
        filename: `${filePrefix}-${dates[0] ?? "x"}-to-${dates[dates.length - 1] ?? "x"}.csv`,
        rows: [["date", ...lines.map((l) => l.item.seriesLabel)], ...dates.map((d, i) => [d, ...lines.map((l) => l.raw[i])])],
      }}
      image={{
        filename: `${filePrefix}-${dates[0] ?? "x"}-to-${dates[dates.length - 1] ?? "x"}`,
        title: image.title,
        subtitle: dates.length
          ? `${image.description}${indexed ? ", indexed to 100 at the start" : ""}. Daily closes, ${since} to ${formatDay(dates[dates.length - 1], "long")}`
          : image.description,
        source: image.source,
        figure: hero && lines[0].last != null ? hero : undefined,
        legendNote: hero ? undefined : legendNote,
      }}
    >
      <div className="pr-22">
        <ToggleChips
          items={items}
          colors={Object.fromEntries(lines.map((l) => [l.item.key, l.color]))}
          onToggle={slots.toggle}
          full={slots.full}
          label={chipsLabel}
        />
        {extra && (
          <div className="mt-2">
            {extra({
              isOn: (key) => slots.picked.some((p) => p.key === key),
              turnOn: (key) => {
                if (!slots.picked.some((p) => p.key === key) && !slots.full) slots.toggle(key);
              },
              full: slots.full,
            })}
          </div>
        )}
      </div>

      <div className="mt-5">
        {hero ? (
          <HeroFigure {...hero} />
        ) : (
          <>
            <DotLegend items={lines.map((l) => ({ label: l.item.label, color: l.color, value: legendValue(l) }))} />
            <p className="mt-1 text-xs" style={{ color: "var(--viz-muted)" }}>
              {legendNote}
            </p>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <RangeControls range={range} min={min} max={max} days={allDates} />
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          {indexable && (
            <ChartTabs
              items={[
                { key: "level", label: "Level" },
                { key: "indexed", label: "Indexed" },
              ]}
              value={mode}
              onChange={(k) => setMode(k as Mode)}
              label="Scale"
            />
          )}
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
      </div>

      <div className="mt-3">
        {dates.length > 1 ? (
          <LineChart
            x={x}
            series={series}
            unit={indexed ? "index" : "bp"}
            height={height}
            zero={zero && !indexed}
            shadeBelowZero={shadeBelowZero && lines.length === 1 && !lines[0].item.noShade}
            yAxis="right"
            onBrush={(a, b) => range.custom(a, b)}
            dragMode={dragMode}
            measure={{ percent: measurePercent, goodWhen }}
            ariaLabel={`${lines.map((l) => l.item.seriesLabel).join(", ")} from ${since} to ${formatDay(dates[dates.length - 1], "long")}`}
          />
        ) : (
          <p className="py-16 text-center text-sm" style={{ color: "var(--viz-muted)" }}>
            No closes in that window.
          </p>
        )}
        <p className="mt-2 text-[11px]" style={{ color: "var(--viz-muted)" }}>
          {dragMode === "zoom" ? (
            <span className="hidden sm:inline">Drag across the chart to zoom in. Hold Shift to measure instead.</span>
          ) : (
            <>
              Drag across the chart to measure the change.
              <span className="hidden sm:inline"> Hold Shift to zoom instead.</span> Click the chart to clear.
            </>
          )}
        </p>
      </div>
    </ChartPanel>
  );
}

/** spreads read as plain numbers; slopes, which cross zero, keep their sign */
function signedOrPlain(v: number, signed: boolean): string {
  return signed ? signedBp(v) : String(Math.round(v));
}
