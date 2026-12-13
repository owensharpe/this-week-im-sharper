/**
 * Name: colophon-figures.tsx
 * Author: Owen Sharpe
 * Description: The front page's row of site figures, which count up when they scroll into view.
 */

"use client";

import { useEffect, useRef, useState } from "react";

export interface Figure {
  value: number;
  label: string;
}

/** long enough to read as counting, short enough not to wait */
const DURATION_MS = 900;

/** decelerates so the number settles instead of snapping */
function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** real figures; true values ship in the html, then count up once on view */
export function ColophonFigures({ figures }: { figures: Figure[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // once only, so they don't re-roll on every scroll past
        observer.disconnect();

        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min((now - start) / DURATION_MS, 1);
          setProgress(easeOut(t));
          frame = t < 1 ? requestAnimationFrame(step) : 0;
        };
        setProgress(0);
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <dl
      ref={ref}
      className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-x-4"
    >
      {figures.map((figure) => (
        <div key={figure.label}>
          <dt className="font-heading text-2xl font-bold tabular-nums sm:text-3xl">
            {Math.round(figure.value * progress).toLocaleString("en-US")}
          </dt>
          <dd className="mt-0.5 font-mono text-[10px] uppercase leading-tight tracking-[0.15em] text-muted-foreground">
            {figure.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}
