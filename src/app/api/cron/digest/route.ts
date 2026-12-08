/**
 * Starts the daily digest workflow on GitHub. Vercel Cron calls this once a
 * day (see vercel.json); the workflow's own schedule is only a fallback.
 */

import { dispatchWorkflow } from "@/lib/dispatch-workflow";

export function GET(request: Request) {
  return dispatchWorkflow(request, "daily-digest.yml");
}
