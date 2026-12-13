/**
 * Name: macro-table.tsx
 * Author: Owen Sharpe
 * Description: The latest macro prints table, grouped into inflation, labor and growth. Each row shows the newest figure beside the prior period, a year ago, and a two-year trend line.
 */

import type { Macro, MacroIndicator } from "@/lib/credit";
import { ChartPanel } from "./chart-chrome";
import { SOURCES } from "./chart-export";
import { macroValue, periodLabel } from "./format";
import { MUTED, Scroll, TD, TH } from "./tables";

const GROUPS = ["Inflation", "Labor", "Growth"] as const;
const BORDER = { borderColor: "var(--viz-border)" };
// two years of points, whatever the cadence
const TREND_POINTS = { weekly: 104, monthly: 24, quarterly: 8 };

/** the last two years as a thin ink line, with a zero line when it crosses */
function Trend({ indicator }: { indicator: MacroIndicator }) {
  const values = indicator.values.slice(-TREND_POINTS[indicator.frequency]);
  if (values.length < 2) return null;
  const w = 88;
  const h = 22;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const step = w / (values.length - 1);
  const y = (v: number) => (hi > lo ? h - 2 - ((v - lo) / (hi - lo)) * (h - 4) : h / 2);
  const d = values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="inline-block align-middle">
      {lo < 0 && hi > 0 && <line x1={0} x2={w} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" strokeWidth={1} />}
      <path d={d} fill="none" stroke="var(--viz-ink)" strokeWidth={1.25} strokeLinejoin="round" />
      <circle cx={w} cy={y(values[values.length - 1])} r={2.25} fill="var(--viz-ink)" />
    </svg>
  );
}

function csvRows(macro: Macro): (string | number | null)[][] {
  return [
    ["indicator", "measure", "unit", "period", "latest", "prior", "year_ago", "source", "fred_series"],
    ...macro.indicators.map((i) => [i.label, i.measure, i.unit, i.period, i.latest, i.prior, i.year_ago, i.source, i.series_id]),
  ];
}

export function MacroTable({ macro }: { macro: Macro }) {
  const rows = macro.indicators.filter((i) => i.latest != null);
  return (
    <ChartPanel
      download={{ filename: `macro-latest-${macro.as_of}.csv`, rows: csvRows(macro) }}
      image={{
        filename: `macro-latest-${macro.as_of}`,
        title: "U.S. Economic Indicators",
        subtitle: "Latest release of each indicator, seasonally adjusted",
        source: SOURCES.macro,
      }}
    >
      <p data-export="skip" className="pr-22 pt-1.5 font-mono text-[11px] uppercase tracking-wider" style={MUTED}>
        Latest prints
      </p>
      <Scroll>
        <table className="w-full min-w-[720px] text-right text-sm">
          <caption className="sr-only">
            Latest U.S. macro indicators with the prior period, a year ago, and the trend over two years
          </caption>
          <thead>
            <tr className="border-b" style={{ borderColor: "var(--viz-ink)" }}>
              <th scope="col" className={`${TH} text-left`}>Indicator</th>
              <th scope="col" className={`${TH} text-left`}>Period</th>
              <th scope="col" className={TH}>Latest</th>
              <th scope="col" className={TH}>Prior</th>
              <th scope="col" className={TH}>Year ago</th>
              <th scope="col" className={`${TH} text-center`}>Last 2 years</th>
              <th scope="col" className={`${TH} text-left`}>Source</th>
            </tr>
          </thead>
          {GROUPS.map((group) => {
            const members = rows.filter((i) => i.group === group);
            if (!members.length) return null;
            return (
              <tbody key={group} className="border-b last:border-0" style={BORDER}>
                <tr>
                  <th colSpan={7} scope="colgroup" className={`${TH} pt-3 text-left`} style={MUTED}>
                    {group}
                  </th>
                </tr>
                {members.map((i) => {
                  const signed = i.transform === "diff";
                  return (
                    <tr key={i.key}>
                      <th scope="row" className={`${TD} text-left font-normal`}>
                        {i.label}
                        {i.measure && <span className="ml-1.5 text-[11px]" style={MUTED}>{i.measure}</span>}
                      </th>
                      <td className={`${TD} text-left text-[12px]`} style={MUTED}>
                        {i.period ? periodLabel(i.period, i.frequency) : "–"}
                      </td>
                      <td className={`${TD} font-semibold`}>{macroValue(i.latest, i.unit, signed)}</td>
                      <td className={TD}>{macroValue(i.prior, i.unit, signed)}</td>
                      <td className={TD}>{macroValue(i.year_ago, i.unit, signed)}</td>
                      <td className={`${TD} text-center`}><Trend indicator={i} /></td>
                      <td className={`${TD} text-left text-[12px]`} style={MUTED}>{i.source}</td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </Scroll>
      <p className="mt-3 text-[11px] leading-relaxed" style={MUTED}>
        All figures are seasonally adjusted. Payrolls are the monthly change in jobs; job openings and jobless claims are
        levels, in thousands. Prior is the previous period. A dash means there is no figure to compare, e.g. October 2025
        CPI and unemployment, which were never published because of the federal government shutdown.
      </p>
    </ChartPanel>
  );
}
