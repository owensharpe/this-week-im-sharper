/**
 * Name: masthead.tsx
 * Author: Owen Sharpe
 * Description: The front-page nameplate, with the dateline, wire ticker, and site figures.
 */

import Link from "next/link";
import { WireTicker } from "./wire-ticker";
import { ColophonFigures, type Figure } from "./colophon-figures";

/** front-page nameplate: only the name and measured facts, nothing restated */
export function Masthead({
  established,
  dateLabel,
  wireDate,
  headlines,
  figures,
}: {
  /** founding month and year, e.g. "April 2026" */
  established: string;
  dateLabel: string;
  wireDate: string;
  headlines: string[];
  figures: Figure[];
}) {
  return (
    <section className="relative mb-16">
      {/* static extra dot density; the moving light is one site-wide layer */}
      <div aria-hidden className="newsprint-masthead" />

      {/* no top rule: the header's border already frames it. @container sits
          on the measure so cqw tracks the column, not the window */}
      <div className="@container max-w-6xl mx-auto px-4">
        {/* 6rem cap spans the 1120px column in bodoni; cqw scales it to phones */}
        <h2
          className="nameplate font-heading font-bold text-center leading-[0.9] tracking-tight
            pt-6 pb-5 text-[clamp(2rem,8.8cqw,6rem)]"
        >
          This Week I&apos;m Sharper
        </h2>
      </div>

      <div className="border-t border-border" />

      {/* dateline: edges pinned, centre centred, as a newspaper sets it */}
      <div className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {/* founding date, not issue number: the front page isn't that issue */}
          <span className="shrink-0 text-brand">Est. {established}</span>
          <span className="hidden shrink-0 tabular-nums sm:inline">
            {dateLabel}
          </span>
          <Link
            href="/dashboard"
            className="shrink-0 transition-colors hover:text-brand"
          >
            Today&apos;s digest &rarr;
          </Link>
        </div>
      </div>

      <WireTicker headlines={headlines} date={wireDate} />

      <div className="max-w-6xl mx-auto px-4 pt-8">
        <ColophonFigures figures={figures} />
      </div>
    </section>
  );
}
