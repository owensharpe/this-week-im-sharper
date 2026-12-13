/**
 * Name: dispatch-workflow.ts
 * Author: Owen Sharpe
 * Description: Starts a GitHub Actions workflow on main for the Vercel Cron routes, since GitHub's own scheduler runs hours late.
 */

// needs CRON_SECRET and GH_DISPATCH_TOKEN set in the vercel project
const REPO = "owensharpe/this-week-im-sharper";

export async function dispatchWorkflow(request: Request, workflow: string): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) {
    return Response.json({ error: "GH_DISPATCH_TOKEN is not set" }, { status: 500 });
  }

  const res = await fetch(
    `https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "this-week-im-sharper-cron",
      },
      body: JSON.stringify({ ref: "main" }),
    },
  );

  if (!res.ok) {
    // github's error body never echoes the token, so it's safe to log
    const detail = (await res.text()).slice(0, 300);
    console.error(`${workflow} dispatch failed: HTTP ${res.status} ${detail}`);
    return Response.json({ error: `GitHub returned ${res.status}`, detail }, { status: 502 });
  }

  return Response.json({ dispatched: workflow });
}
