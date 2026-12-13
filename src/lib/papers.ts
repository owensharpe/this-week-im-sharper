/**
 * Name: papers.ts
 * Author: Owen Sharpe
 * Description: Reads research papers from content/papers, with their front matter, rendered summary, and PDF path.
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const papersDirectory = path.join(process.cwd(), "content/papers");
const publicDirectory = path.join(process.cwd(), "public");

export interface PaperMeta {
  slug: string;
  title: string;
  date: string;
  /** one-paragraph summary, shown on the index and above the viewer */
  abstract: string;
  tags: string[];
  /** public pdf path, e.g. "/papers/foo.pdf"; null hides the viewer but keeps the page */
  pdf: string | null;
  /** project repo the paper came from; null hides the repo link */
  repo: string | null;
  /** free text like "Draft" or "Revised Sep 2026"; null hides the badge */
  status: string | null;
}

export interface Paper extends PaperMeta {
  /** markdown body for notes or caveats under the abstract; may be "" */
  notesHtml: string;
}

/** same contract as issues: half-written entries warn and skip, never break the build.
 *  pdf isn't required, a paper can exist before it's compiled (see resolvePdf) */
function isPublishable(paper: {
  slug: string;
  title?: unknown;
  date?: unknown;
}): boolean {
  const missing: string[] = [];
  if (typeof paper.title !== "string" || !paper.title.trim()) missing.push("title");
  if (typeof paper.date !== "string" || !paper.date.trim()) missing.push("date");
  if (missing.length > 0) {
    console.warn(
      `[papers] skipping ${paper.slug}.md: missing ${missing.join(", ")}`
    );
    return false;
  }
  return true;
}

/** public pdf path, or null if unusable. a `pdf` naming no real file is a typo:
 *  warn and drop the viewer rather than ship one that can only 404 */
function resolvePdf(slug: string, pdf: unknown): string | null {
  if (typeof pdf !== "string" || !pdf.trim()) return null;

  // statSync + extension check, since "/papers/" exists but is a directory
  const stat = fs.statSync(
    path.join(publicDirectory, pdf.replace(/^\//, "")),
    { throwIfNoEntry: false }
  );
  if (!pdf.endsWith(".pdf") || !stat?.isFile()) {
    console.warn(
      `[papers] ${slug}.md: no PDF at public${pdf}, rendering without the viewer`
    );
    return null;
  }
  return pdf;
}

/** every paper, newest first; [] before the first one is written */
function readPapers(): PaperMeta[] {
  if (!fs.existsSync(papersDirectory)) return [];

  return fs
    .readdirSync(papersDirectory)
    .filter((name) => name.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const { data } = matter(
        fs.readFileSync(path.join(papersDirectory, fileName), "utf8")
      );

      return {
        slug,
        title: data.title,
        // unquoted yaml dates parse as Date (no localeCompare); normalize to an iso day
        date:
          data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : data.date,
        abstract: data.abstract ?? "",
        tags: data.tags ?? [],
        pdf: resolvePdf(slug, data.pdf),
        repo: data.repo ?? null,
        status: data.status ?? null,
      };
    })
    .filter(isPublishable)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getAllPapers(): PaperMeta[] {
  return readPapers();
}

/** null unless publishable; goes through readPapers so it agrees with the index */
export async function getPaperBySlug(slug: string): Promise<Paper | null> {
  const meta = readPapers().find((paper) => paper.slug === slug);
  if (!meta) return null;

  const { content } = matter(
    fs.readFileSync(path.join(papersDirectory, `${slug}.md`), "utf8")
  );
  // body is optional, unlike an issue; remark on "" is cheap, so no branch
  const notesHtml = (await remark().use(html).process(content)).toString();

  return { ...meta, notesHtml };
}

/** slugs with a page, excluding unpublishable drafts */
export function getAllPaperSlugs(): string[] {
  return readPapers().map((paper) => paper.slug);
}
