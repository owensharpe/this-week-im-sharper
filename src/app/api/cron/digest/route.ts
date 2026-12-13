/**
 * Name: route.ts
 * Author: Owen Sharpe
 * Description: Cron endpoint that starts the daily digest workflow on GitHub. Vercel Cron calls it once a day; the workflow's own schedule is only a fallback.
 */

import { dispatchWorkflow } from "@/lib/dispatch-workflow";

export function GET(request: Request) {
  return dispatchWorkflow(request, "daily-digest.yml");
}
