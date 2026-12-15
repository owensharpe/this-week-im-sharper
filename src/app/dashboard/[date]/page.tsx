/**
 * Name: page.tsx
 * Author: Owen Sharpe
 * Description: The digest dashboard for one past day. Recent days are prerendered; older ones render on first visit and are cached.
 */

import { notFound } from "next/navigation";

import { DayView } from "@/components/dashboard/day-view";
import {
  collectTags,
  getAllDigestDates,
  getDigestByDate,
} from "@/lib/digests";

// every prebuilt day is stored again with each deploy, so only the recent ones
const PREBUILT_DAYS = 14;

// older days render on first visit, then serve from cache
export const dynamicParams = true;

export async function generateStaticParams() {
  return getAllDigestDates()
    .slice(0, PREBUILT_DAYS)
    .map((date) => ({ date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  return {
    title: `${date} — This Week I'm Sharper`,
  };
}

export default async function DashboardDatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const digest = getDigestByDate(date);
  if (!digest) notFound();

  const availableDates = getAllDigestDates();
  const allTags = collectTags(digest);

  return (
    <DayView
      digest={digest}
      availableDates={availableDates}
      activeDate={date}
      allTags={allTags}
    />
  );
}
