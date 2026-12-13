/**
 * Name: wire-ticker.tsx
 * Author: Owen Sharpe
 * Description: The scrolling strip of today's digest headlines, done in pure CSS.
 */

import Link from "next/link";

/** list rendered twice; track moves exactly -50% for a seamless loop */
export function WireTicker({
  headlines,
  date,
}: {
  headlines: string[];
  date: string;
}) {
  if (headlines.length === 0) return null;

  const items = (duplicate: boolean) =>
    headlines.map((headline, i) => (
      <span
        key={`${duplicate ? "b" : "a"}-${i}`}
        className="inline-flex items-center whitespace-nowrap"
      >
        <span className="text-brand" aria-hidden>
          &#9679;
        </span>
        <span className="px-3 text-muted-foreground">{headline}</span>
      </span>
    ));

  return (
    <div className="wire-strip group relative flex items-stretch overflow-hidden border-b border-border">
      {/* opaque and above the track, so headlines slide under the label */}
      <Link
        href="/dashboard"
        className="relative z-10 shrink-0 border-r border-border bg-background px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-brand transition-colors hover:bg-brand hover:text-brand-foreground"
      >
        The Wire
      </Link>
      <div className="relative flex-1 overflow-hidden py-2">
        <div className="wire-track flex w-max font-mono text-[11px]">
          {items(false)}
          <span aria-hidden className="flex">
            {items(true)}
          </span>
        </div>
      </div>
      <p className="relative z-10 hidden shrink-0 items-center border-l border-border bg-background px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:flex">
        {date}
      </p>
    </div>
  );
}
