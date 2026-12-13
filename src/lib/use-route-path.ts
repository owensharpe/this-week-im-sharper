/**
 * Name: use-route-path.ts
 * Author: Owen Sharpe
 * Description: Returns the current route with the front page always as "/", since the deployed site can report it as /index.
 */

"use client";

import { usePathname } from "next/navigation";

/** front page always "/": after an isr re-render on vercel (not local next start),
 *  usePathname gives "/index" and anything hidden on "/" fails to hydrate */
export function useRoutePath() {
  const pathname = usePathname();
  return pathname === "/index" ? "/" : pathname;
}
