/**
 * Name: page.tsx
 * Author: Owen Sharpe
 * Description: A single newsletter issue, rendered from its markdown file in content/issues.
 */

import Link from "next/link";
import {
  formatIssueNumber,
  getAllIssueSlugs,
  getIssueBySlug,
} from "@/lib/issues";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { IssueImage } from "@/components/issue-image";

/**
 * one line at any width: bodoni ~0.5em/char, 1.85 adds margin; cqw needs <header> @container
 * no nowrap on purpose: past the 1.75rem floor, wrapping beats overflowing the card
 */
function headlineStyle(title: string) {
  return { fontSize: `clamp(1.75rem, ${(185 / title.length).toFixed(2)}cqw, 3rem)` };
}

export async function generateStaticParams() {
  return getAllIssueSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = await getIssueBySlug(slug);
  return {
    title: `${issue.title} — This Week I'm Sharper`,
    description: issue.subtitle,
  };
}

export default async function IssuePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = await getIssueBySlug(slug);

  return (
    <>
      {/* paper tint under the translucent sticky header so the top doesn't band.
          keep outside the animated wrapper: its transform would break fixed */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-paper" />
      <div className="bg-paper min-h-full animate-fade-up">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <article className="rounded-2xl bg-card shadow-sm ring-1 ring-border/60 px-6 py-10 sm:px-16 sm:py-16">
          <div>
            <Link
              href="/"
              className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-brand transition-colors inline-block mb-8"
            >
              &larr; Back to latest
            </Link>

            <header className="mb-8 @container">
              <p className="text-xs font-mono tracking-[0.3em] uppercase text-brand mb-4">
                Issue No. {formatIssueNumber(issue.number)}
              </p>
              {/* full width above the image so it fits one line; see headlineStyle */}
              <h1
                className="font-heading font-bold tracking-tight [word-spacing:0.1em] leading-[1.1] mb-4"
                style={headlineStyle(issue.title)}
              >
                {issue.title}
              </h1>
              {/* reversed on mobile so the image sits full width above the text */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-start gap-4 sm:gap-6">
                <div className="flex-1 min-w-0">
                  <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-4">
                    {issue.subtitle}
                  </p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <time className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      {new Date(`${issue.date}T00:00:00`).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </time>
                    {issue.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-[10px] font-mono uppercase tracking-wider"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                {issue.image && (
                  <IssueImage
                    src={issue.image}
                    alt={issue.imageAlt ?? issue.title}
                    className="w-full h-44 sm:w-40 sm:h-28 shrink-0"
                    sizes="(max-width: 640px) 100vw, 10rem"
                    priority
                  />
                )}
              </div>
            </header>

            <Separator className="mb-8" />

            <div
              className="prose prose-lg dark:prose-invert prose-neutral max-w-none
                prose-headings:font-heading prose-headings:tracking-tight prose-headings:[word-spacing:0.1em] prose-headings:font-bold
                prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
                prose-p:leading-relaxed prose-p:text-foreground/90
                prose-a:text-brand prose-a:no-underline hover:prose-a:underline prose-a:underline-offset-4 prose-a:decoration-1
                prose-li:text-foreground/90
                prose-strong:text-foreground
                prose-blockquote:border-l-brand prose-blockquote:text-muted-foreground
                prose-figure:my-10 prose-img:my-0 prose-img:w-full prose-img:rounded-md prose-img:border
                prose-figcaption:mt-3 prose-figcaption:text-sm prose-figcaption:leading-snug prose-figcaption:text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: issue.contentHtml }}
            />

            <Separator className="mt-12 mb-8" />

            <div className="flex justify-between items-center">
              <Link
                href="/archive"
                className="text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-brand transition-colors"
              >
                &larr; All issues
              </Link>
            </div>
          </div>
        </article>
      </div>
      </div>
    </>
  );
}
