/**
 * Name: day-view.tsx
 * Author: Owen Sharpe
 * Description: One day of the digest dashboard: the calendar, tag filters, and that day's clusters.
 */

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { DailyDigest } from "@/lib/digests";
import { useReadClusters, useSavedClusters } from "@/lib/use-clusters";

import { CalendarPicker } from "./calendar-picker";
import { ClusterCard } from "./cluster-card";

const ALL_VIEW = "__all__";

interface Props {
  digest: DailyDigest | null;
  availableDates: string[];
  activeDate: string | null;
  allTags: string[];
}

export function DayView({ digest, availableDates, activeDate, allTags }: Props) {
  const { isRead, toggleRead } = useReadClusters();
  const { saved, isSaved, toggleSave } = useSavedClusters();
  const [activeTag, setActiveTag] = useState<string>(ALL_VIEW);

  // reset the topic filter when the day changes
  useEffect(() => {
    setActiveTag(ALL_VIEW);
  }, [activeDate]);

  const visibleClusters = useMemo(() => {
    const clusters = digest?.clusters ?? [];
    if (activeTag === ALL_VIEW) return clusters;
    if (activeTag === "untagged") {
      return clusters.filter((c) => c.tags.length === 0);
    }
    return clusters.filter((c) => c.tags.includes(activeTag));
  }, [digest, activeTag]);

  /** counted from shown clusters; the digest's counts cover the whole crawl */
  const shownStats = useMemo(() => {
    const sources = new Set<string>();
    let articles = 0;
    for (const cluster of visibleClusters) {
      articles += cluster.articles.length;
      for (const article of cluster.articles) sources.add(article.source);
    }
    return { articles, sources: sources.size };
  }, [visibleClusters]);

  const hasData = digest !== null && activeDate !== null;
  const tagOptions = allTags.length > 0 ? allTags : ["untagged"];
  const formattedDate = activeDate
    ? new Date(`${activeDate}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
  const isLatest = availableDates.length > 0 && availableDates[0] === activeDate;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-fade-up">
      <p className="text-xs font-mono tracking-[0.3em] uppercase text-brand mb-3">
        Dashboard
      </p>
      <div className="flex items-baseline justify-between gap-4 mb-2 flex-wrap">
        <h2 className="font-heading text-3xl font-bold tracking-tight">Daily Digest</h2>
        {hasData && (
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground tabular-nums">
            {isLatest ? `${formattedDate} · latest` : formattedDate}
          </span>
        )}
      </div>
      <p className="text-muted-foreground mb-6">
        Daily clusters from finance, markets, macro, and geopolitics.
      </p>
      <Separator className="mb-8" />

      {!hasData ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col lg:flex-row lg:gap-10">
          {/* rail holds calendar, filter, counts; width pinned so the calendar can't set it */}
          <aside className="mb-8 lg:mb-0 lg:w-56 lg:shrink-0">
            <div className="lg:sticky lg:top-24 space-y-6">
              <CalendarPicker
                availableDates={availableDates}
                activeDate={activeDate as string}
              />

              <TopicFilter
                tags={tagOptions}
                activeTag={activeTag}
                setActiveTag={setActiveTag}
              />

              <DayStats
                rows={[
                  {
                    label: visibleClusters.length === 1 ? "Cluster" : "Clusters",
                    shown: visibleClusters.length,
                    total: digest.clusters.length,
                  },
                  {
                    label: "Articles",
                    shown: shownStats.articles,
                    total: digest.article_count,
                  },
                  {
                    label: "Sources",
                    shown: shownStats.sources,
                    total: digest.source_count,
                  },
                ]}
                savedCount={saved.length}
              />
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            {visibleClusters.length === 0 ? (
              <p className="text-sm text-muted-foreground py-12 text-center">
                {/* only briefings render, so an empty "all" means the run made none */}
                {activeTag === ALL_VIEW
                  ? "No briefings for this day."
                  : "No clusters match this filter."}
              </p>
            ) : (
              <div key={`${activeDate}-${activeTag}`} className="grid gap-4 stagger">
                {visibleClusters.map((cluster) => (
                  <ClusterCard
                    key={cluster.id}
                    cluster={cluster}
                    isRead={isRead(cluster.id)}
                    isSaved={isSaved(cluster.id)}
                    onToggleRead={() => toggleRead(cluster.id)}
                    onToggleSave={() => toggleSave(cluster, activeDate as string)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">No digests yet</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground space-y-2">
        <p>
          The pipeline hasn&apos;t produced any output yet. Once the daily
          GitHub Actions run completes (or you run{" "}
          <code className="text-xs">uv run sharper-pipeline</code> locally),
          digests will appear here.
        </p>
        <p>
          See <code className="text-xs">pipeline/README.md</code> for setup.
        </p>
      </CardContent>
    </Card>
  );
}

interface StatRow {
  label: string;
  /** what the current filter leaves on screen */
  shown: number;
  /** the day's whole crawl, unaffected by the filter */
  total: number;
}

/** "shown / total" rows; a row on phones to save height, a list in the rail */
function DayStats({
  rows,
  savedCount,
}: {
  rows: StatRow[];
  savedCount: number;
}) {
  return (
    <div>
      <Separator className="mb-4" />
      <dl className="flex flex-wrap gap-x-6 gap-y-2 lg:block lg:space-y-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline gap-2 lg:justify-between"
          >
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {row.label}
            </dt>
            <dd className="font-mono text-xs tabular-nums text-foreground">
              {row.shown.toLocaleString("en-US")}
              <span className="text-muted-foreground">
                {" / "}
                {row.total.toLocaleString("en-US")}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <Link
        href="/dashboard/saved"
        className="mt-4 inline-block font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
      >
        Saved ({savedCount}) &rarr;
      </Link>
    </div>
  );
}

interface TopicFilterProps {
  tags: string[];
  activeTag: string;
  setActiveTag: (t: string) => void;
}

function TopicFilter({ tags, activeTag, setActiveTag }: TopicFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={() => setActiveTag(ALL_VIEW)}
        aria-pressed={activeTag === ALL_VIEW}
      >
        <Badge
          variant={activeTag === ALL_VIEW ? "default" : "outline"}
          className={[
            "text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer",
            activeTag === ALL_VIEW
              ? "bg-brand text-brand-foreground hover:bg-brand/90"
              : "hover:border-brand hover:text-brand",
          ].join(" ")}
        >
          all
        </Badge>
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => setActiveTag(tag)}
          aria-pressed={activeTag === tag}
        >
          <Badge
            variant={activeTag === tag ? "default" : "outline"}
            className={[
              "text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer",
              activeTag === tag
                ? "bg-brand text-brand-foreground hover:bg-brand/90"
                : "hover:border-brand hover:text-brand",
            ].join(" ")}
          >
            {tag}
          </Badge>
        </button>
      ))}
    </div>
  );
}
