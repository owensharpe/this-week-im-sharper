/**
 * Name: pdf-document.tsx
 * Author: Owen Sharpe
 * Description: Renders a research paper PDF page by page with react-pdf, sized to the width of its container.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import type { PDFDocumentProxy } from "pdfjs-dist";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// bundler-resolved so the worker can't drift from react-pdf's pdfjs-dist version
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

/** us letter, for placeholders until the real ratio is known */
const FALLBACK_ASPECT = 11 / 8.5;

/** render within 1.5 viewports only; rasterising every page crawls on phones */
const RENDER_MARGIN = "150% 0px";

/** mid-viewport band; the page overlapping it drives the page counter */
const CURRENT_PAGE_MARGIN = "-45% 0px -45% 0px";

export default function PdfDocument({
  file,
  onPageChange,
  onNumPages,
}: {
  file: string;
  onPageChange?: (page: number) => void;
  onNumPages?: (numPages: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [aspect, setAspect] = useState(FALLBACK_ASPECT);
  const [rendered, setRendered] = useState<Set<number>>(() => new Set([1]));
  const [failed, setFailed] = useState(false);

  // pages rasterise at container pixel width, so measure it and re-measure on resize
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const onDocumentLoad = useCallback(
    async (pdf: PDFDocumentProxy) => {
      setNumPages(pdf.numPages);
      onNumPages?.(pdf.numPages);
      // page 1's ratio sizes every placeholder; a stray landscape page just shifts scroll
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      setAspect(viewport.height / viewport.width);
    },
    [onNumPages]
  );

  useEffect(() => {
    if (!numPages || !containerRef.current) return;
    const placeholders =
      containerRef.current.querySelectorAll<HTMLElement>("[data-page]");

    const renderObserver = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting);
        if (entering.length === 0) return;
        const pages = entering.map((entry) =>
          Number((entry.target as HTMLElement).dataset.page)
        );
        setRendered((prev) => new Set([...prev, ...pages]));
        // rendered pages stay mounted, so stop watching them
        entering.forEach((entry) => renderObserver.unobserve(entry.target));
      },
      { rootMargin: RENDER_MARGIN }
    );

    const pageObserver = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) {
          onPageChange?.(Number((current.target as HTMLElement).dataset.page));
        }
      },
      { rootMargin: CURRENT_PAGE_MARGIN }
    );

    placeholders.forEach((element) => {
      renderObserver.observe(element);
      pageObserver.observe(element);
    });
    return () => {
      renderObserver.disconnect();
      pageObserver.disconnect();
    };
  }, [numPages, onPageChange]);

  if (failed) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">
          The inline viewer couldn&apos;t load this paper.{" "}
          <a
            href={file}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand underline underline-offset-4"
          >
            Open the PDF directly
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      <Document
        file={file}
        onLoadSuccess={onDocumentLoad}
        onLoadError={() => setFailed(true)}
        externalLinkTarget="_blank"
        loading={<PageSkeleton aspect={aspect} />}
        error={null}
        // canvas is noise to screen readers; the figure offers the pdf link
        aria-hidden
      >
        <div className="space-y-4">
          {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
            <div
              key={page}
              data-page={page}
              className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-border/60"
              style={{ height: width ? width * aspect : undefined }}
            >
              {width > 0 && rendered.has(page) && (
                <Page
                  pageNumber={page}
                  width={width}
                  loading={null}
                  // keeps text selectable and searchable with find-in-page
                  renderTextLayer
                  renderAnnotationLayer
                />
              )}
            </div>
          ))}
        </div>
      </Document>
    </div>
  );
}

function PageSkeleton({ aspect }: { aspect: number }) {
  return (
    <div
      className="w-full animate-pulse rounded-lg bg-muted/40 ring-1 ring-border/60"
      style={{ aspectRatio: `1 / ${aspect}` }}
    />
  );
}
