/**
 * Name: newsprint.tsx
 * Author: Owen Sharpe
 * Description: The halftone dot texture behind every page, with a brighter patch that follows the cursor.
 */

"use client";

import { useEffect, useRef } from "react";

/** halftone layers fixed to the viewport so their dot grids stay registered */
export function Newsprint() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let pending: { x: number; y: number } | null = null;

    // coalesce pointer moves into one style write per frame
    const flush = () => {
      frame = 0;
      if (!pending) return;
      element.style.setProperty("--mx", `${pending.x}px`);
      element.style.setProperty("--my", `${pending.y}px`);
    };

    // layer is viewport-fixed, so client coords need no scroll math
    const onMove = (event: PointerEvent) => {
      pending = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onLeave = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      pending = null;
      element.style.removeProperty("--mx");
      element.style.removeProperty("--my");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="newsprint-page">
      <div className="newsprint-page-base" />
      <div className="newsprint-lit" />
    </div>
  );
}
