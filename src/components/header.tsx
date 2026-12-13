/**
 * Name: header.tsx
 * Author: Owen Sharpe
 * Description: The sticky site header with the wordmark, section nav, and theme toggle.
 */

"use client";

import Link from "next/link";
import { useRoutePath } from "@/lib/use-route-path";
import { ThemeToggle } from "./theme-toggle";

/** `prefix` sections keep the tab underlined on child routes */
const NAV = [
  { href: "/dashboard", label: "Dashboard", prefix: true },
  { href: "/markets", label: "Markets", prefix: false },
  { href: "/research", label: "Research", prefix: true },
  { href: "/archive", label: "Archive", prefix: false },
  { href: "/about", label: "About", prefix: false },
];

export function Header() {
  // normalised: a raw "/index" on the deployed front page breaks the running head
  const pathname = useRoutePath();

  return (
    <header className="sticky top-0 z-40 border-b border-border">
      {/* tint and blur on their own layer: chrome renders ::selection much
          darker inside a backdrop-filtered layer, so keep text out of it */}
      <div
        aria-hidden
        className={[
          "absolute inset-0 -z-10 backdrop-blur transition-colors duration-300",
          // issue pages sit on the paper tint, so the header matches
          pathname.startsWith("/issues/")
            ? "bg-paper/70 supports-[backdrop-filter]:bg-paper/60"
            : "bg-background/70 supports-[backdrop-filter]:bg-background/60",
        ].join(" ")}
      />
      {/* nav is the only w-full child, so it wraps to its own row on phones;
          `order` rearranges per breakpoint so nothing mounts twice */}
      <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        {/* on the front page this hides until the nameplate scrolls off */}
        <Link
          href="/"
          className={[
            "group order-1 mr-auto flex items-baseline gap-2",
            pathname === "/" ? "running-head" : "",
          ].join(" ")}
        >
          <h1 className="text-base sm:text-lg font-semibold tracking-tight leading-tight whitespace-nowrap group-hover:text-brand transition-colors">
            This Week I&apos;m Sharper
          </h1>
        </Link>
        {/* negative margin lines the nav up with the wordmark on mobile */}
        <nav className="order-3 sm:order-2 w-full sm:w-auto -mx-1.5 sm:mx-0 flex items-center gap-0 sm:gap-2">
          {NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.prefix && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative px-1.5 sm:px-2 py-1 text-[11px] sm:text-sm font-mono uppercase tracking-wide sm:tracking-wider transition-colors",
                  // current page stays foreground (its rule marks it), unlike hover
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-brand",
                ].join(" ")}
              >
                {item.label}
                <span
                  aria-hidden
                  className={[
                    "absolute left-1.5 right-1.5 sm:left-2 sm:right-2 -bottom-0.5 h-px bg-brand transition-transform duration-300 origin-left",
                    active ? "scale-x-100" : "scale-x-0",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </nav>
        <div className="order-2 sm:order-3 sm:pl-1">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
