/**
 * Name: page.tsx
 * Author: Owen Sharpe
 * Description: The Markets page, with Treasury, credit spread, weekly snapshot, and macro tabs built from content/credit/latest.json.
 */

import { Separator } from "@/components/ui/separator";
import { SectionTabs, type SectionTab } from "@/components/credit/chart-chrome";
import { IgSpreadCurve, RealYieldChart } from "@/components/credit/curve-charts";
import { SOURCES } from "@/components/credit/chart-export";
import { bp, formatDay, macroValue, pct, signedBp, signedPct } from "@/components/credit/format";
import { HistoryPanel, type HistoryItem } from "@/components/credit/history-panel";
import { MacroChart } from "@/components/credit/macro-chart";
import { MacroTable } from "@/components/credit/macro-table";
import { PolicyPanel } from "@/components/credit/policy-panel";
import { SlopePanel } from "@/components/credit/slopes";
import { WeeklySnapshot } from "@/components/credit/snapshot";
import { SpreadsTable } from "@/components/credit/spreads-table";
import { CurveTable, IgCurveTable, RealYieldTable } from "@/components/credit/tables";
import { YieldCurve } from "@/components/credit/yield-curve";
import { getMarketsSnapshot, type Credit, type Macro, type Policy, type Rates } from "@/lib/credit";

export const metadata = {
  title: "Markets - This Week I'm Sharper",
  description:
    "Rates, credit and the economy: the Treasury curve, corporate bond spreads and returns by rating, and the latest macro data, updated every weekday.",
};

function SectionHead({ title, note }: { title: string; note?: React.ReactNode }) {
  return (
    <div className="mb-5 max-w-2xl">
      <h3 className="font-heading text-xl font-bold tracking-tight">{title}</h3>
      {note && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </div>
  );
}

/** chart and its table side by side at equal height */
function Pair({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">{children}</div>
  );
}

function TreasuriesTab({ rates, policy }: { rates: Rates; policy: Policy | null }) {
  return (
    <div className="space-y-16">
      <section>
        <SectionHead title="Treasury Curve" note="Par yields from 1 month to 30 years." />
        <Pair>
          <YieldCurve curve={rates.nominal} replay={rates.replay} />
          <CurveTable curve={rates.nominal} />
        </Pair>
      </section>

      {policy && policy.dates.length > 1 && (
        <section>
          <SectionHead
            title="Policy Rate"
            note="The Fed's target range for overnight lending."
          />
          <PolicyPanel policy={policy} />
        </section>
      )}

      {rates.replay.dates.length > 1 && (
        <section>
          <SectionHead
            title="Curve Shape"
            note="Yield differential, daily. Below zero the curve is inverted."
          />
          <SlopePanel replay={rates.replay} tenors={rates.nominal.tenors} years={rates.nominal.years} />
        </section>
      )}

      {rates.real && (
        <section>
          <SectionHead
            title="Real Yields and Breakevens"
            note="Real yields are TIPS par yields. Breakeven is nominal minus real at the same maturity."
          />
          <Pair>
            <RealYieldChart nominal={rates.nominal} real={rates.real} />
            <RealYieldTable nominal={rates.nominal} real={rates.real} />
          </Pair>
        </section>
      )}
    </div>
  );
}

function CreditTab({ credit }: { credit: Credit }) {
  const since = formatDay(credit.history_start, "long");
  const spreads: HistoryItem[] = credit.buckets
    .filter((b) => b.oas_bp != null)
    .map((b) => ({
      key: b.key,
      label: b.key,
      groupStart: b.key === "HY",
      unitLabel: `bp over Treasuries, ${b.is_index ? b.label : `${b.label} rated`}`,
      seriesLabel: `${b.label} OAS (bp)`,
      dates: credit.dates,
      values: b.oas_history_bp,
    }));
  const maturity = credit.maturity.filter((m) => m.oas_bp != null);
  // us ig and hy for reference, then europe, then emerging markets
  const world: HistoryItem[] = [
    ...credit.buckets
      .filter((b) => b.is_index && b.oas_bp != null)
      .map((b) => ({
        key: `US${b.key}`,
        label: `US ${b.key}`,
        unitLabel: `bp over Treasuries, ${b.label}`,
        seriesLabel: `${b.label} OAS (bp)`,
        dates: credit.dates,
        values: b.oas_history_bp,
      })),
    ...(credit.global_spreads ?? [])
      .filter((g) => g.oas_bp != null)
      .map((g) => ({
        key: g.key,
        label: GLOBAL_CHIPS[g.key] ?? g.label,
        groupStart: g.key === "EUHY" || g.key === "EM",
        unitLabel: `bp over government bonds, ${g.label}`,
        seriesLabel: `${g.label} OAS (bp)`,
        dates: credit.dates,
        values: g.oas_history_bp,
      })),
  ];

  return (
    <div className="space-y-16">
      <section>
        <SectionHead
          title="Spreads by Rating"
          note="Option-adjusted spread over Treasuries for ICE BofA US corporate and high yield indices."
        />
        <SpreadsTable buckets={credit.buckets} dates={credit.dates} />
      </section>

      {spreads.length > 0 && (
        <section>
          <SectionHead
            title="Spread History"
            note={`Daily closes since ${since}.`}
          />
          <HistoryPanel
            items={spreads}
            defaultKeys={["HY"]}
            indexable
            measurePercent
            goodWhen="down"
            filePrefix="ice-oas"
            chipsLabel="Ratings"
            image={{
              title: "Corporate Bond Spreads by Rating",
              description: "ICE BofA option-adjusted spreads over Treasuries",
              source: SOURCES.ice,
            }}
          />
        </section>
      )}

      {maturity.length > 1 && (
        <section>
          <SectionHead
            title="Investment Grade Spread Curve"
            note="Option-adjusted spread of the ICE BofA US Corporate Index split by maturity."
          />
          <Pair>
            <IgSpreadCurve buckets={maturity} asOf={credit.as_of} />
            <IgCurveTable buckets={maturity} asOf={credit.as_of} />
          </Pair>
        </section>
      )}

      {world.some((w) => w.key === "EUHY" || w.key.startsWith("EM")) && (
        <section>
          <SectionHead
            title="Global Spreads"
            note="US credit next to European high yield and emerging market corporates."
          />
          <HistoryPanel
            items={world}
            defaultKeys={["USHY", "EUHY"].filter((k) => world.some((w) => w.key === k))}
            indexable
            measurePercent
            goodWhen="down"
            filePrefix="ice-global-oas"
            chipsLabel="Indices"
            image={{
              title: "Global Credit Spreads",
              description: "ICE BofA option-adjusted spreads, US, euro and emerging market indices",
              source: SOURCES.ice,
            }}
          />
        </section>
      )}
    </div>
  );
}

/** short chip names for the ice indices outside the us */
const GLOBAL_CHIPS: Record<string, string> = {
  EUHY: "Euro HY",
  EM: "EM",
  EMHG: "EM HG",
  EMHY: "EM HY",
};

function MacroTab({ macro }: { macro: Macro }) {
  const pick = (keys: string[]) =>
    keys.map((k) => macro.indicators.find((i) => i.key === k)).filter((i) => i != null && i.dates.length > 1) as Macro["indicators"];
  const inflation = pick(["CPI", "CORE_CPI", "CORE_PCE", "AHE"]);
  const activity = pick(["PAYROLLS", "UNRATE", "CLAIMS", "OPENINGS", "GDP", "RETAIL"]);
  return (
    <div className="space-y-16">
      <section>
        <SectionHead
          title="Latest Prints"
          note="The newest release of each indicator from BLS, BEA, the Census Bureau and the Labor Department."
        />
        <MacroTable macro={macro} />
      </section>

      {inflation.length > 0 && (
        <section>
          <SectionHead title="Inflation and Wages" note="Change from a year earlier, monthly." />
          <MacroChart
            items={inflation}
            defaultKeys={["CPI", "CORE_CPI", "CORE_PCE"].filter((k) => inflation.some((i) => i.key === k))}
            multi
            title="U.S. Inflation and Wage Growth"
            description="Year-over-year change, seasonally adjusted. Monthly"
            filePrefix="macro-inflation"
            chipsLabel="Inflation measures"
          />
        </section>
      )}

      {activity.length > 0 && (
        <section>
          <SectionHead title="Jobs and Growth" note="The country's performance." />
          <MacroChart
            items={activity}
            defaultKeys={[activity.some((i) => i.key === "PAYROLLS") ? "PAYROLLS" : activity[0].key]}
            filePrefix="macro"
            chipsLabel="Indicators"
          />
        </section>
      )}
    </div>
  );
}

function tabsFor(rates: Rates | null, credit: Credit | null, macro: Macro | null): SectionTab[] {
  const i10 = rates ? rates.nominal.tenors.indexOf("10Y") : -1;
  const slope = rates?.slopes.find((s) => s.key === "2s10s");
  const bucket = (key: string) => credit?.buckets.find((b) => b.key === key);
  const indicator = (key: string) => macro?.indicators.find((i) => i.key === key);
  return [
    {
      key: "treasuries",
      label: "Treasuries",
      figures: [
        { label: "10Y", value: rates ? pct(rates.nominal.yields[i10]) : "–" },
        { label: "2s10s", value: slope ? `${signedBp(slope.current_bp)} bp` : "–" },
      ],
    },
    {
      key: "credit",
      label: "Credit Spreads",
      figures: [
        { label: "IG", value: bucket("IG")?.oas_bp != null ? `${bp(bucket("IG")!.oas_bp)} bp` : "–" },
        { label: "HY", value: bucket("HY")?.oas_bp != null ? `${bp(bucket("HY")!.oas_bp)} bp` : "–" },
      ],
    },
    {
      key: "weekly",
      label: "Weekly Snapshot",
      figures: [
        { label: "HY", value: withPct(bucket("HY")?.weekly_returns_pct?.[0]) },
        { label: "IG", value: withPct(bucket("IG")?.weekly_returns_pct?.[0]) },
      ],
    },
    {
      key: "macro",
      label: "Macro",
      figures: [
        { label: "CPI", value: macroValue(indicator("CPI")?.latest, "pct") },
        { label: "Jobless", value: macroValue(indicator("UNRATE")?.latest, "pct") },
      ],
    },
  ];
}

function withPct(v: number | null | undefined) {
  return v == null ? "–" : `${signedPct(v)}%`;
}

const Unavailable = ({ what }: { what: string }) => (
  <p className="text-muted-foreground">{what} aren&apos;t available yet.</p>
);

export default function MarketsPage() {
  const snapshot = getMarketsSnapshot();
  const rates = snapshot?.rates ?? null;
  const credit = snapshot?.credit ?? null;
  const macro = snapshot?.macro ?? null;
  const policy = snapshot?.policy ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-fade-up">
      <p className="text-xs font-mono tracking-[0.3em] uppercase text-brand mb-3">Markets</p>
      <h2 className="font-heading text-3xl font-bold tracking-tight mb-2">Rates &amp; Credit</h2>
      <p className="text-muted-foreground mb-3 max-w-2xl">
        Treasury, corporate credit and macro data, refreshed from Treasury, ICE and FRED.
      </p>
      {(rates || credit) && (
        <p className="mb-8 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {rates && <>Treasury close {formatDay(rates.as_of, "long")}</>}
          {rates && credit && <span className="mx-2">·</span>}
          {credit && <>ICE close {formatDay(credit.as_of, "long")}</>}
        </p>
      )}
      <Separator className="mb-8" />

      {!snapshot ? (
        <p className="text-muted-foreground">No market data yet. It arrives with the next scheduled run.</p>
      ) : (
        <div className="space-y-16">
          <SectionTabs
            tabs={tabsFor(rates, credit, macro)}
            panels={[
              rates ? <TreasuriesTab key="t" rates={rates} policy={policy} /> : <Unavailable key="t" what="Treasury yields" />,
              credit ? <CreditTab key="c" credit={credit} /> : <Unavailable key="c" what="Credit spreads" />,
              credit && (credit.weeks?.length ?? 0) > 0 ? (
                <section key="w">
                  <SectionHead title="Weekly Snapshot" note="The week in credit." />
                  <WeeklySnapshot credit={credit} />
                </section>
              ) : (
                <Unavailable key="w" what="Weekly figures" />
              ),
              macro ? <MacroTab key="m" macro={macro} /> : <Unavailable key="m" what="Macro figures" />,
            ]}
          />

          <section className="border-t pt-8">
            <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-brand">Notes &amp; Sources</h3>
            <div className="max-w-2xl space-y-3 text-sm leading-relaxed text-foreground/80">
              <p>
                Changes are measured from the last close on or before each date. In this case, 1D is the previous
                close. Spread and yield changes are in basis points.
                {credit && (
                  <>
                    {" "}Spread ranges and percentiles cover the history FRED publishes for ICE data, which starts{" "}
                    {formatDay(credit.history_start, "long")}.
                  </>
                )}
              </p>
              <ul className="space-y-2">
                {snapshot.sources.map((s) => (
                  <li key={s.name}>
                    <a href={s.url} className="link-underline text-foreground hover:text-brand" target="_blank" rel="noreferrer">
                      {s.name}
                    </a>
                    . {s.note}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
