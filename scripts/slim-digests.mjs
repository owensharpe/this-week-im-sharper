/**
 * Name: slim-digests.mjs
 * Author: Owen Sharpe
 * Description: Copies each daily digest from content/digests to generated/digests, keeping only the clusters and fields the site shows. The site reads the copies, so the full files stay out of the server bundle. Runs before dev and build.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(script), "..");
const from = path.join(root, "content/digests");
// gitignored; next.config.ts adds it to the server bundle by name
const to = path.join(root, "generated/digests");
const DAY = /^\d{4}-\d{2}-\d{2}\.json$/;

// real llm briefings only. files missing briefing_source predate backfill_briefing_source.py,
// so shape decides: stubs are bullets, one-article clusters never hit the llm
function isRealBriefing(cluster) {
  if (cluster.briefing_source) return cluster.briefing_source === "llm";
  return cluster.articles.length > 1 && !cluster.briefing.trimStart().startsWith("- ");
}

// keep in step with the types in src/lib/digests.ts
function slim(digest) {
  return {
    date: digest.date,
    generated_at: digest.generated_at,
    // raw crawl counts, not what's on screen
    article_count: digest.article_count,
    source_count: digest.source_count,
    notes: digest.notes ?? null,
    clusters: digest.clusters.filter(isRealBriefing).map((c) => ({
      id: c.id,
      headline: c.headline,
      briefing: c.briefing,
      tags: c.tags,
      source_count: c.source_count,
      briefing_source: c.briefing_source,
      articles: c.articles.map((a) => ({
        id: a.id,
        title: a.title,
        url: a.url,
        source: a.source,
        published_at: a.published_at,
      })),
    })),
  };
}

fs.mkdirSync(to, { recursive: true });
const days = fs.existsSync(from) ? fs.readdirSync(from).filter((name) => DAY.test(name)) : [];
// an edit to this script redoes every day
const since = fs.statSync(script).mtimeMs;
let wrote = 0;
for (const name of days) {
  const src = path.join(from, name);
  const out = path.join(to, name);
  if (fs.existsSync(out)) {
    const made = fs.statSync(out).mtimeMs;
    if (made >= fs.statSync(src).mtimeMs && made >= since) continue;
  }
  try {
    fs.writeFileSync(out, JSON.stringify(slim(JSON.parse(fs.readFileSync(src, "utf8")))));
    wrote++;
  } catch (err) {
    // an unreadable day is left out, as the site always skipped it
    fs.rmSync(out, { force: true });
    console.warn(`slim-digests: skipped ${name}: ${err.message}`);
  }
}

// drop copies whose source is gone
const keep = new Set(days);
for (const name of fs.readdirSync(to)) {
  if (!keep.has(name)) fs.rmSync(path.join(to, name), { force: true });
}
console.log(`slim-digests: ${days.length} days, ${wrote} rewritten`);
