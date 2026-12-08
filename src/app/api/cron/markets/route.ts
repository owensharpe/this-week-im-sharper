/**
 * Starts the markets data workflow on GitHub. Vercel Cron calls this twice
 * each weekday (see vercel.json): once after FRED posts the previous weekday's
 * ICE closes around noon ET, and once after Treasury posts the day's curve in
 * the late afternoon. A run with nothing new stops after two small requests,
 * so an extra call costs about 20 seconds of Actions time.
 */

import { dispatchWorkflow } from "@/lib/dispatch-workflow";

export function GET(request: Request) {
  return dispatchWorkflow(request, "markets-data.yml");
}
