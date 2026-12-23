/**
 * Name: chart-export.ts
 * Author: Owen Sharpe
 * Description: Saves a chart or table panel as a watermarked PNG, always on the light palette. Charts reuse their SVG (plus a pinned measurement, if there is one), tables are redrawn as SVG shapes and text, and the result is rasterized in the browser.
 */

import { BRAND_NAME, brandMark } from "@/lib/brand";

export interface ChartImage {
  // without the extension
  filename: string;
  title: string;
  subtitle?: string;
  // a credit line, e.g. one of SOURCES
  source: string;
  // the panel's hero figure, drawn big above the plot
  figure?: { value: string; unit: string; note?: string };
  // small line under the legend saying what its values are
  legendNote?: string;
}

// credit lines for the png footer
export const SOURCES = {
  treasury: "U.S. Department of the Treasury",
  ice: "ICE Data Indices, LLC, via FRED",
  macro: "BLS, BEA, Census Bureau and Department of Labor, via FRED",
  policy: "Federal Reserve Bank of New York and Federal Reserve Board, via FRED",
};

// one legend entry, as LineChart writes it into data-legend
export interface LegendEntry {
  label: string;
  color: string;
  // for a shaded band rather than a line
  opacity?: number;
  // latest reading, after the label
  value?: string;
}

// every chart color token
const VIZ_VARS = [
  "--viz-panel",
  "--viz-border",
  "--viz-grid",
  "--viz-axis",
  "--viz-ink",
  "--viz-muted",
  "--viz-compare",
  "--viz-1",
  "--viz-2",
  "--viz-3",
  "--viz-4",
];

// device pixels per chart pixel
const SCALE = 3;

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  // revoking right away can cancel the download in safari
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// what the png frames: a line chart, or a panel of tables
interface Body {
  width: number;
  height: number;
  legend: LegendEntry[];
  markup: (x: number, y: number) => string;
}

export async function downloadChartPng(figure: HTMLElement, image: ChartImage) {
  await document.fonts.ready;
  const chart = figure.querySelector<SVGSVGElement>("svg[data-chart]");
  const body = chart ? chartBody(chart) : htmlBody(figure);
  const { svg, width, height } = await compose(body, image);

  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * SCALE);
  canvas.height = Math.round(height * SCALE);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser could not encode the image");
  saveBlob(blob, `${image.filename}.png`);
}

async function compose(body: Body, image: ChartImage) {
  const fam = families();
  const palette = lightPalette();
  // without fonts it falls back to georgia
  const fonts = await embeddedFonts().catch(() => "");

  const cw = body.width;
  const ch = body.height;
  const pad = cw < 480 ? 16 : 24;
  const width = cw + pad * 2;
  const right = width - pad;
  const parts: string[] = [];
  let y = pad;

  const title = { family: fam.display, size: 22, weight: 700, fill: "var(--viz-ink)" };
  for (const line of wrap(image.title, title, cw)) {
    y += 24;
    parts.push(text(line, pad, y, title));
  }
  if (image.subtitle) {
    const sub = { family: fam.body, size: 13, weight: 400, fill: "var(--viz-muted)" };
    y += 4;
    for (const line of wrap(image.subtitle, sub, cw)) {
      y += 18;
      parts.push(text(line, pad, y, sub));
    }
  }

  // latest values in the legend and the figure note
  const valueText = { family: fam.mono, size: 11, weight: 400, fill: "var(--viz-muted)" };
  const legend = body.legend;
  if (legend.length) {
    const style = { family: fam.body, size: 13, weight: 400, fill: "var(--viz-ink)" };
    let x = pad;
    let row = y + 22;
    for (const item of legend) {
      const labelW = measure(item.label, style);
      const w = 16 + labelW + (item.value ? 7 + measure(item.value, valueText) : 0);
      if (x > pad && x + w > right) {
        x = pad;
        row += 20;
      }
      parts.push(
        `<circle cx="${x + 5}" cy="${row}" r="5" fill="${item.color}" fill-opacity="${item.opacity ?? 1}"/>`,
        text(item.label, x + 16, row, style, "0.35em")
      );
      if (item.value) parts.push(text(item.value, x + 16 + labelW + 7, row, valueText, "0.35em"));
      x += w + 18;
    }
    y = row + 6;
    if (image.legendNote) {
      y += 14;
      parts.push(text(image.legendNote, pad, y, { family: fam.body, size: 11, weight: 400, fill: "var(--viz-muted)" }));
    }
  }

  // latest reading, as the page leads with it
  if (image.figure) {
    const big = { family: fam.display, size: 38, weight: 400, fill: "var(--viz-ink)" };
    const unit = { family: fam.body, size: 13, weight: 400, fill: "var(--viz-muted)" };
    const { value, note } = image.figure;
    y += 18 + Math.round(big.size * 0.72);
    parts.push(text(value, pad, y, big));
    // unit beside the figure, then the note; each drops a line when it won't fit
    let x = pad + measure(value, big) + 12;
    const unitW = measure(image.figure.unit, unit);
    if (x + unitW > right) {
      y += 20;
      x = pad;
    }
    parts.push(text(image.figure.unit, x, y, unit));
    x += unitW;
    if (note) {
      if (x + 10 + measure(note, valueText) <= right) {
        parts.push(text(note, x + 10, y, valueText));
      } else {
        y += 18;
        parts.push(text(note, pad, y, valueText));
      }
    }
    y += 4;
  }

  y += 12;
  // faint watermark behind the plot
  const wm = Math.min(ch * 0.55, cw * 0.3, 140);
  parts.push(
    brandMark({ x: pad + (cw - wm) / 2, y: y + (ch - wm) / 2, size: wm, tile: false, color: "var(--viz-ink)", opacity: 0.05 }),
    body.markup(pad, y)
  );
  y += ch + 14;

  parts.push(`<line x1="${pad}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--viz-border)" stroke-width="1"/>`);
  const source = { family: fam.body, size: 12, weight: 400, fill: "var(--viz-muted)" };
  const brand = { family: fam.display, size: 14, weight: 700, fill: "var(--viz-ink)" };
  const sourceText = `Source: ${image.source}`;
  const brandW = 21 + measure(BRAND_NAME, brand);
  const oneLine = measure(sourceText, source) + 24 + brandW <= cw;
  y += 22;
  parts.push(text(sourceText, pad, y, source));
  if (!oneLine) y += 22;
  const bx = oneLine ? right - brandW : pad;
  parts.push(brandMark({ x: bx, y: y - 13, size: 16, tile: false, color: "var(--viz-ink)" }), text(BRAND_NAME, bx + 21, y, brand));
  // site address, skipped in local dev
  if (!/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) {
    const mono = { family: fam.mono, size: 10, weight: 400, fill: "var(--viz-muted)" };
    y += 16;
    parts.push(text(location.host, oneLine ? right : pad + 21, y, mono, undefined, oneLine ? "end" : "start"));
  }
  const height = y + pad;

  const vars = Object.entries(palette)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * SCALE}" height="${height * SCALE}" viewBox="0 0 ${width} ${height}">` +
    `<style>${fonts}\nsvg{${vars}}</style>` +
    `<rect width="${width}" height="${height}" fill="var(--viz-panel)"/>` +
    parts.join("") +
    `</svg>`;
  return { svg, width, height };
}

function chartBody(chart: SVGSVGElement): Body {
  const width = chart.viewBox.baseVal.width;
  // a pinned measurement's readout, drawn where it sits on screen
  const card = chart.parentElement?.querySelector<HTMLElement>('[data-export="measure"]');
  const readout = card ? measureCard(card, chart, width) : null;
  return {
    width,
    height: chart.viewBox.baseVal.height,
    legend: JSON.parse(chart.dataset.legend ?? "[]"),
    markup: (x, y) => {
      const plot = chartMarkup(chart, x, y);
      if (!readout) return plot;
      // keep it inside the image's padding when it's wider than the chart (phones)
      const left = Math.max(4 - x, Math.min(readout.left, width + x - readout.width - 4));
      return `${plot}<g transform="translate(${n(x + left)} ${n(y + readout.top)})">${readout.markup}</g>`;
    },
  };
}

// the measure card redrawn as svg, laid out offscreen under .viz-light for the light palette
function measureCard(card: HTMLElement, chart: SVGSVGElement, width: number) {
  const chartBox = chart.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  // chart pixels per css pixel; 1 unless the svg is being scaled
  const k = width / (chartBox.width || width);
  const host = document.createElement("div");
  host.className = "viz-light";
  host.style.cssText = "position:fixed;left:-100000px;top:0;width:max-content;color:var(--viz-ink)";
  const clone = card.cloneNode(true) as HTMLElement;
  clone.style.position = "static";
  clone.style.boxShadow = "none";
  host.appendChild(clone);
  document.body.appendChild(host);
  try {
    const origin = host.getBoundingClientRect();
    const parts: string[] = [];
    drawNode(clone, origin, parts);
    return {
      left: (cardBox.left - chartBox.left) * k,
      top: (cardBox.top - chartBox.top) * k,
      width: origin.width,
      markup: parts.join(""),
    };
  } finally {
    host.remove();
  }
}

// panel html redrawn as svg, laid out offscreen under .viz-light for the light palette
// controls marked data-export="skip" are left out
function htmlBody(figure: HTMLElement): Body {
  const fcs = getComputedStyle(figure);
  const inner = figure.clientWidth - parseFloat(fcs.paddingLeft) - parseFloat(fcs.paddingRight);
  const host = document.createElement("div");
  host.className = "viz-light";
  host.style.cssText = `position:fixed;left:-100000px;top:0;display:flow-root;width:${inner}px;color:var(--viz-ink)`;
  for (const child of Array.from(figure.children)) host.appendChild(child.cloneNode(true));
  host.querySelectorAll('[data-export="skip"]').forEach((n) => n.remove());
  document.body.appendChild(host);
  try {
    // widen to the widest table so nothing is cut off at a scroll edge
    const widest = Math.max(0, ...Array.from(host.querySelectorAll("table"), (t) => t.offsetWidth));
    if (widest > inner) host.style.width = `${widest}px`;
    const origin = host.getBoundingClientRect();
    const kids = Array.from(host.children, (c) => c.getBoundingClientRect());
    const top = Math.min(...kids.map((r) => r.top)) - origin.top;
    const bottom = Math.max(...kids.map((r) => r.bottom)) - origin.top;
    const parts: string[] = [];
    for (const child of Array.from(host.childNodes)) drawNode(child, origin, parts);
    const markup = parts.join("");
    return {
      width: origin.width,
      height: bottom - top,
      legend: [],
      markup: (x, y) => `<g transform="translate(${x} ${n(y - top)})">${markup}</g>`,
    };
  } finally {
    host.remove();
  }
}

function drawNode(node: Node, o: DOMRect, out: string[]) {
  if (node instanceof Text) {
    drawText(node, o, out);
    return;
  }
  if (!(node instanceof Element)) return;
  const cs = getComputedStyle(node);
  if (cs.display === "none" || cs.visibility === "hidden") return;
  const r = node.getBoundingClientRect();
  // screen-reader-only text
  if (cs.position === "absolute" && r.width <= 1 && r.height <= 1) return;
  if (node instanceof SVGSVGElement) {
    out.push(inlineSvg(node, r, o));
    return;
  }
  drawBox(cs, r, o, out);
  for (const child of Array.from(node.childNodes)) drawNode(child, o, out);
}

// background, solid ring shadow and borders of one element
function drawBox(cs: CSSStyleDeclaration, r: DOMRect, o: DOMRect, out: string[]) {
  const x = r.left - o.left;
  const y = r.top - o.top;
  const { width: w, height: h } = r;
  if (!w || !h) return;
  const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
  // e.g. the panel-colored halo around range dots
  const ring = cs.boxShadow.match(/^(.+?) 0px 0px 0px ([\d.]+)px$/);
  if (ring) {
    const s = Number(ring[2]);
    out.push(box(x - s, y - s, w + 2 * s, h + 2 * s, rad + s, `fill="${esc(ring[1])}"`));
  }
  if (!clear(cs.backgroundColor)) out.push(box(x, y, w, h, rad, `fill="${esc(cs.backgroundColor)}"`));

  const [t, rt, b, l] = ["top", "right", "bottom", "left"].map((side) => {
    const color = cs.getPropertyValue(`border-${side}-color`);
    const none = cs.getPropertyValue(`border-${side}-style`) === "none" || clear(color);
    return { width: none ? 0 : parseFloat(cs.getPropertyValue(`border-${side}-width`)) || 0, color: esc(color) };
  });
  const even = [rt, b, l].every((s) => s.width === t.width && s.color === t.color);
  if (rad > 0 && even && t.width) {
    // rounded outline, e.g. a hollow ring
    const bw = t.width;
    out.push(box(x + bw / 2, y + bw / 2, w - bw, h - bw, rad - bw / 2, `fill="none" stroke="${t.color}" stroke-width="${bw}"`));
    return;
  }
  if (t.width) out.push(box(x, y, w, t.width, 0, `fill="${t.color}"`));
  if (b.width) out.push(box(x, y + h - b.width, w, b.width, 0, `fill="${b.color}"`));
  if (l.width) out.push(box(x, y, l.width, h, 0, `fill="${l.color}"`));
  if (rt.width) out.push(box(x + w - rt.width, y, rt.width, h, 0, `fill="${rt.color}"`));
}

// one svg text per rendered line, so wrapped notes keep their breaks
function drawText(node: Text, o: DOMRect, out: string[]) {
  const el = node.parentElement;
  if (!el || !node.data.trim()) return;
  const cs = getComputedStyle(el);
  const range = document.createRange();
  const lines: { x: number; top: number; words: string[] }[] = [];
  for (const m of node.data.matchAll(/\S+/g)) {
    const at = m.index ?? 0;
    range.setStart(node, at);
    range.setEnd(node, at + m[0].length);
    const r = range.getBoundingClientRect();
    if (!r.width) continue;
    const line = lines[lines.length - 1];
    if (line && Math.abs(r.top - o.top - line.top) < 1) line.words.push(m[0]);
    else lines.push({ x: r.left - o.left, top: r.top - o.top, words: [m[0]] });
  }
  if (!lines.length) return;
  const ascent = ascentOf(`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`);
  const attrs = [
    `fill="${esc(cs.color)}"`,
    `font-family="${esc(cs.fontFamily)}"`,
    `font-size="${cs.fontSize}"`,
    `font-weight="${cs.fontWeight}"`,
    cs.fontStyle !== "normal" ? `font-style="${cs.fontStyle}"` : "",
    cs.letterSpacing !== "normal" ? `letter-spacing="${cs.letterSpacing}"` : "",
    cs.fontVariantNumeric !== "normal" ? `style="font-variant-numeric:${cs.fontVariantNumeric}"` : "",
  ]
    .filter(Boolean)
    .join(" ");
  for (const line of lines) {
    const s = line.words.join(" ");
    const shown = cs.textTransform === "uppercase" ? s.toUpperCase() : s;
    // range rects start at the font's ascent, so the baseline sits one ascent down
    out.push(`<text x="${n(line.x)}" y="${n(line.top + ascent)}" ${attrs}>${esc(shown)}</text>`);
  }
}

// a sparkline or bar strip inside a table, paint resolved to the light palette
function inlineSvg(svg: SVGSVGElement, r: DOMRect, o: DOMRect): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const from = Array.from(svg.querySelectorAll("*"));
  const to = Array.from(clone.querySelectorAll("*"));
  from.forEach((el, i) => {
    const cs = getComputedStyle(el);
    to[i].setAttribute("fill", cs.fill);
    to[i].setAttribute("stroke", cs.stroke);
    to[i].removeAttribute("class");
  });
  clone.querySelectorAll("title").forEach((t) => t.remove());
  for (const a of ["class", "role", "aria-label", "aria-hidden", "style"]) clone.removeAttribute(a);
  clone.setAttribute("x", String(n(r.left - o.left)));
  clone.setAttribute("y", String(n(r.top - o.top)));
  clone.setAttribute("width", String(n(r.width)));
  clone.setAttribute("height", String(n(r.height)));
  clone.setAttribute("overflow", "visible");
  return new XMLSerializer().serializeToString(clone);
}

function box(x: number, y: number, w: number, h: number, r: number, paint: string) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r > 0 ? ` rx="${n(r)}"` : ""} ${paint}/>`;
}

// two decimals keeps the markup small
function n(v: number) {
  return Math.round(v * 100) / 100;
}

// true for a fully transparent computed color
function clear(c: string) {
  return !c || c === "transparent" || /^rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
}

const ascents = new Map<string, number>();
function ascentOf(font: string): number {
  let a = ascents.get(font);
  if (a == null) {
    ctx ??= document.createElement("canvas").getContext("2d")!;
    ctx.font = font;
    a = ctx.measureText("Hg").fontBoundingBoxAscent;
    ascents.set(font, a);
  }
  return a;
}

// on-screen chart as standalone svg: inline type, no hover or drag overlays (a measured stretch stays)
function chartMarkup(chart: SVGSVGElement, x: number, y: number): string {
  const clone = chart.cloneNode(true) as SVGSVGElement;
  const from = chart.querySelectorAll("text");
  const to = clone.querySelectorAll("text");
  from.forEach((t, i) => {
    const cs = getComputedStyle(t);
    to[i].setAttribute("font-family", cs.fontFamily);
    to[i].setAttribute("font-size", cs.fontSize);
    to[i].setAttribute("font-weight", cs.fontWeight);
    if (cs.fontVariantNumeric !== "normal") to[i].setAttribute("style", `font-variant-numeric:${cs.fontVariantNumeric}`);
  });
  clone.querySelectorAll('[pointer-events="none"]:not([data-export="keep"])').forEach((n) => n.remove());
  clone.querySelectorAll("[data-export]").forEach((n) => n.removeAttribute("data-export"));
  for (const el of [clone, ...Array.from(clone.querySelectorAll("*"))]) el.removeAttribute("class");
  for (const a of ["tabindex", "role", "aria-label", "style", "data-chart", "data-legend"]) clone.removeAttribute(a);
  clone.setAttribute("x", String(x));
  clone.setAttribute("y", String(y));
  clone.setAttribute("width", String(chart.viewBox.baseVal.width));
  clone.setAttribute("height", String(chart.viewBox.baseVal.height));
  clone.setAttribute("overflow", "visible");
  return new XMLSerializer().serializeToString(clone);
}

interface TextStyle {
  family: string;
  size: number;
  weight: number;
  fill: string;
}

function text(s: string, x: number, y: number, st: TextStyle, dy?: string, anchor = "start") {
  return (
    `<text x="${x}" y="${y}"${dy ? ` dy="${dy}"` : ""} text-anchor="${anchor}" fill="${st.fill}" ` +
    `font-family="${esc(st.family)}" font-size="${st.size}" font-weight="${st.weight}">${esc(s)}</text>`
  );
}

let ctx: CanvasRenderingContext2D | null = null;
// text width in the page's loaded fonts
function measure(s: string, st: TextStyle): number {
  ctx ??= document.createElement("canvas").getContext("2d")!;
  ctx.font = `${st.weight} ${st.size}px ${st.family}`;
  return ctx.measureText(s).width;
}

function wrap(s: string, st: TextStyle, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of s.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, st) > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

// next/font family stacks from the root element
function families() {
  const cs = getComputedStyle(document.documentElement);
  const stack = (name: string, fallback: string) =>
    [cs.getPropertyValue(name).trim(), fallback].filter(Boolean).join(", ");
  return {
    display: stack("--font-bodoni", "Georgia, serif"),
    body: stack("--font-libre-caslon", "Georgia, serif"),
    mono: stack("--font-geist-mono", "ui-monospace, monospace"),
  };
}

// light palette even in dark mode, via the .viz-light class in globals.css
function lightPalette(): Record<string, string> {
  const probe = document.createElement("div");
  probe.className = "viz-light";
  probe.hidden = true;
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const out = Object.fromEntries(VIZ_VARS.map((v) => [v, cs.getPropertyValue(v).trim()]));
  probe.remove();
  return out;
}

// true when a css unicode-range covers the code point
function covers(range: string, code: number): boolean {
  return range.split(",").some((part) => {
    const m = part.trim().match(/^U\+([0-9a-f?]+)(?:-([0-9a-f]+))?$/i);
    if (!m) return false;
    const lo = parseInt(m[1].replace(/\?/g, "0"), 16);
    const hi = parseInt(m[2] ?? m[1].replace(/\?/g, "f"), 16);
    return code >= lo && code <= hi;
  });
}

let fontCss: Promise<string> | null = null;

// page @font-face rules with files inlined; an svg image can't load fonts
// latin upright only, cached
function embeddedFonts(): Promise<string> {
  fontCss ??= (async () => {
    const rules: { css: string; url: string }[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let list: CSSRuleList;
      try {
        list = sheet.cssRules;
      } catch {
        continue; // cross-origin sheet
      }
      for (const rule of Array.from(list)) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        const range = rule.style.getPropertyValue("unicode-range");
        if (range && !covers(range, 0x41)) continue;
        if (rule.style.getPropertyValue("font-style") === "italic") continue;
        const m = rule.style.getPropertyValue("src").match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
        if (!m) continue; // local() fallback face
        rules.push({ css: rule.cssText, url: new URL(m[1], sheet.href ?? location.href).href });
      }
    }
    const faces = await Promise.all(
      rules.map(async ({ css, url }) => {
        const blob = await (await fetch(url)).blob();
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
        return css.replace(/url\([^)]*\)/, `url("${data}")`);
      })
    );
    return faces.join("\n");
  })();
  fontCss.catch(() => {
    fontCss = null;
  });
  return fontCss;
}
