/**
 * Name: digests.ts
 * Author: Owen Sharpe
 * Description: Types for the daily digest JSON files, and helpers that read them from content/digests at build time.
 */

import fs from "fs";
import path from "path";

export interface DigestArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  published_at: string;
  fetched_from: "newsapi" | "rss" | "finnhub";
}

/** `llm` is real prose, `singleton` a lone rss blurb, `stub` the out-of-quota bullet fallback.
 *  only `llm` clusters read as prose, so only those render */
export type BriefingSource = "llm" | "singleton" | "stub";

export interface DigestCluster {
  id: string;
  headline: string;
  briefing: string;
  tags: string[];
  source_count: number;
  articles: DigestArticle[];
  briefing_source?: BriefingSource;
}

export interface DailyDigest {
  date: string;
  generated_at: string;
  clusters: DigestCluster[];
  article_count: number;
  source_count: number;
  notes?: string | null;
}

const digestsDirectory = path.join(process.cwd(), "content/digests");

/** real llm briefings only. files missing `briefing_source` predate backfill_briefing_source.py,
 *  so shape decides: stubs are bullets, one-article clusters never hit the llm */
function isRealBriefing(cluster: DigestCluster): boolean {
  if (cluster.briefing_source) return cluster.briefing_source === "llm";
  return cluster.articles.length > 1 && !cluster.briefing.trimStart().startsWith("- ");
}

function readJson(file: string): DailyDigest | null {
  try {
    const raw = fs.readFileSync(file, "utf8");
    const digest = JSON.parse(raw) as DailyDigest;
    // filter here so every consumer sees the same set.
    // article_count / source_count stay raw: they describe the crawl, not the screen
    return { ...digest, clusters: digest.clusters.filter(isRealBriefing) };
  } catch {
    return null;
  }
}

/** all digest dates (yyyy-mm-dd), newest first */
export function getAllDigestDates(): string[] {
  if (!fs.existsSync(digestsDirectory)) return [];
  return fs
    .readdirSync(digestsDirectory)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .map((name) => name.replace(/\.json$/, ""))
    .sort()
    .reverse();
}

/** one day's digest, or null if missing or invalid */
export function getDigestByDate(date: string): DailyDigest | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return readJson(path.join(digestsDirectory, `${date}.json`));
}

/** most recent digest, or null if none exist */
export function getLatestDigest(): DailyDigest | null {
  const [latest] = getAllDigestDates();
  return latest ? getDigestByDate(latest) : null;
}

/** tags in one day's clusters, sorted */
export function collectTags(digest: DailyDigest | null): string[] {
  const seen = new Set<string>();
  for (const cluster of digest?.clusters ?? []) {
    for (const tag of cluster.tags) seen.add(tag);
  }
  return Array.from(seen).sort();
}
