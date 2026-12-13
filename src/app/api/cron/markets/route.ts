/**
 * Name: route.ts
 * Author: Owen Sharpe
 * Description: Cron endpoint that starts the markets data workflow on GitHub. Vercel Cron calls it twice each weekday, once after FRED posts the ICE closes and once after Treasury posts the curve.
 */

import { dispatchWorkflow } from "@/lib/dispatch-workflow";

export function GET(request: Request) {
  return dispatchWorkflow(request, "markets-data.yml");
}
