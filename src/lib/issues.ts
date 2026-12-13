/**
 * Name: issues.ts
 * Author: Owen Sharpe
 * Description: Reads newsletter issues from content/issues, parsing front matter and rendering the markdown to HTML, with lone images turned into captioned figures.
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const issuesDirectory = path.join(process.cwd(), "content/issues");

export interface IssueMeta {
  slug: string;
  title: string;
  date: string;
  subtitle: string;
  tags: string[];
  image: string | null;
  imageAlt: string | null;
  /** position in the series, oldest issue is 1 */
  number: number;
}

export interface Issue extends IssueMeta {
  contentHtml: string;
}

/** zero-padded for display, e.g. 3 -> "003" */
export function formatIssueNumber(n: number): string {
  return String(n).padStart(3, "0");
}

// a paragraph holding only an image, as remark-html writes it
const LONE_IMAGE = /<p><img src="([^"]*)" alt="([^"]*)"(?: title="([^"]*)")?><\/p>/g;

/** pixel size of a png under public/, so the page saves its space before it loads */
function pngSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/") || !src.toLowerCase().endsWith(".png")) return null;
  try {
    const fd = fs.openSync(path.join(process.cwd(), "public", decodeURI(src)), "r");
    const head = Buffer.alloc(24);
    fs.readSync(fd, head, 0, 24, 0);
    fs.closeSync(fd);
    if (head.toString("ascii", 12, 16) !== "IHDR") return null;
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  } catch {
    return null;
  }
}

/** `![alt](src "caption")` on its own line becomes a figure, the title its caption.
 *  attributes come back already escaped, so they go straight into the markup */
function toFigures(html: string): string {
  return html.replace(LONE_IMAGE, (_, src: string, alt: string, caption?: string) => {
    const size = pngSize(src);
    const dims = size ? ` width="${size.width}" height="${size.height}"` : "";
    // charts carry small print, so a tap opens the full-size file
    const img = `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${alt}"${dims} loading="lazy" decoding="async"></a>`;
    return `<figure>${img}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
  });
}

/** true once a file has the frontmatter needed to render.
 *  half-written drafts are normal here: warn and skip, never break the build */
function isPublishable(
  issue: { slug: string; title?: unknown; date?: unknown }
): boolean {
  const missing: string[] = [];
  if (typeof issue.title !== "string" || !issue.title.trim()) missing.push("title");
  if (typeof issue.date !== "string" || !issue.date.trim()) missing.push("date");
  if (missing.length > 0) {
    console.warn(
      `[issues] skipping ${issue.slug}.md: missing ${missing.join(", ")}`
    );
    return false;
  }
  return true;
}

/** every issue, oldest first, numbered by date order rather than the file,
 *  so a back-dated issue renumbers the ones after it */
function numberedIssues(): IssueMeta[] {
  const fileNames = fs.readdirSync(issuesDirectory);
  return fileNames
    .filter((name) => name.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const fullPath = path.join(issuesDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data } = matter(fileContents);

      return {
        slug,
        title: data.title,
        // unquoted yaml dates parse as Date (no localeCompare); normalize to an iso day
        date:
          data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : data.date,
        subtitle: data.subtitle ?? "",
        tags: data.tags ?? [],
        image: data.image ?? null,
        imageAlt: data.imageAlt ?? null,
        number: 0,
      };
    })
    .filter(isPublishable)
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug))
    .map((issue, i) => ({ ...issue, number: i + 1 }));
}

export function getAllIssues(): IssueMeta[] {
  return numberedIssues().reverse();
}

export async function getIssueBySlug(slug: string): Promise<Issue> {
  // route params arrive percent-encoded; undecoded, names with spaces miss on disk
  const fullPath = path.join(issuesDirectory, `${decodeURIComponent(slug)}.md`);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = toFigures(processedContent.toString());

  const number =
    numberedIssues().find((issue) => issue.slug === slug)?.number ?? 0;

  return {
    slug,
    title: data.title,
    date: data.date,
    subtitle: data.subtitle ?? "",
    tags: data.tags ?? [],
    image: data.image ?? null,
    imageAlt: data.imageAlt ?? null,
    number,
    contentHtml,
  };
}

/** slugs with a page; via numberedIssues so drafts never reach generateStaticParams */
export function getAllIssueSlugs(): string[] {
  return numberedIssues().map((issue) => issue.slug);
}
