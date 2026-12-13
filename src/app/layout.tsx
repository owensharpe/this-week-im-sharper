/**
 * Name: layout.tsx
 * Author: Owen Sharpe
 * Description: The root layout. Loads the site fonts and wraps every page in the theme, header, wire strip, and footer.
 */

import type { Metadata } from "next";
import { Bodoni_Moda, Libre_Caslon_Text, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SiteWire } from "@/components/site-wire";
import { Newsprint } from "@/components/newsprint";
import { getLatestDigest } from "@/lib/digests";
import "./globals.css";

/** enough headlines to fill the strip without a very long loop */
const WIRE_HEADLINES = 12;

// display face for headlines only; hairlines too thin for body text
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  display: "swap",
});

// reading face; not variable, so list weights and load the real italic
const libreCaslon = Libre_Caslon_Text({
  variable: "--font-libre-caslon",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "This Week I'm Sharper",
  description:
    "Some thoughts, comments, and opinions on finance and world events. Markets, policies, and the things that matter!"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // read once for every page; keeps SiteWire a presentational shell
  const digest = getLatestDigest();

  return (
    <html
      lang="en"
      className={`${libreCaslon.variable} ${bodoni.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Newsprint />
          <Header />
          <SiteWire
            headlines={
              digest?.clusters
                .slice(0, WIRE_HEADLINES)
                .map((cluster) => cluster.headline) ?? []
            }
            date={
              digest
                ? new Date(`${digest.date}T00:00:00`).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric" }
                  )
                : ""
            }
          />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
