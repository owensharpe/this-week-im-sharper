/**
 * Name: digests.ts
 * Author: Owen Sharpe
 * Description: Types for the daily digests, and helpers that read the trimmed copies scripts/slim-digests.mjs writes to generated/digests. The full files in content/digests are never read here, which keeps them out of the server bundle.
 */

import fs from "fs";
import path from "path";

// only the fields the site shows; the full files also carry description and fetched_from
export interface DigestArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  published_at: string;
}

/** `llm` is real prose, `singleton` a lone rss blurb, `stub` the out-of-quota bullet fallback.
 *  only `llm` clusters read as prose, so the trimmed copies keep only those */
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

// trimmed copies; npm run dev and npm run build write them first
const digestsDirectory = path.join(process.cwd(), "generated/digests");

function readJson(file: string): DailyDigest | null {
  try {
    // already filtered to real briefings by the script.
    // article_count / source_count stay raw: they describe the crawl, not the screen
    return JSON.parse(fs.readFileSync(file, "utf8")) as DailyDigest;
  } catch {
    return null;
  }
}

/** all digest dates (yyyy-mm-dd), newest first */
export function getAllDigestDates(): string[] {
  if (!fs.existsSync(digestsDirectory)) {
    const msg = "no generated/digests folder: run npm run dev or npm run build, which write it first";
    // a build without it would ship an empty dashboard, so stop the deploy instead
    if (process.env.NEXT_PHASE === "phase-production-build") throw new Error(msg);
    console.warn(msg);
    return [];
  }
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
