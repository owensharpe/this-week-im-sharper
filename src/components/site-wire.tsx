/**
 * Name: site-wire.tsx
 * Author: Owen Sharpe
 * Description: Shows the wire headline strip on index pages, skipping the front page and reading pages.
 */

"use client";

import { useRoutePath } from "@/lib/use-route-path";
import { WireTicker } from "./wire-ticker";

/** skipped on the front page (has its own) and reading pages (distracting) */
export function SiteWire({
  headlines,
  date,
}: {
  headlines: string[];
  date: string;
}) {
  // not usePathname(): deployed front page can be "/index", adding a second wire
  const pathname = useRoutePath();

  const isFrontPage = pathname === "/";
  const isReadingPage =
    pathname.startsWith("/issues/") ||
    (pathname.startsWith("/research/") && pathname !== "/research");

  if (isFrontPage || isReadingPage) return null;

  return <WireTicker headlines={headlines} date={date} />;
}
