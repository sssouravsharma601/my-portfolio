/**
 * Each post's link-preview image: its generated cover beside its title, as a
 * standalone 1200 × 630 SVG. scripts/prerender.mjs rasterises it to
 * dist/blog/<slug>/og.png with resvg, using the Inter instances in
 * scripts/og-fonts. Build time only.
 */
import {
  COVER_H,
  COVER_W,
  coverArt,
  NEUTRALS,
  PALETTES,
  type ArtNode,
  type Role,
} from '../components/PostCover/art';
import { escapeHtml } from './head';
import { AUTHOR, formatDate, type Post } from './schema';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_FONT_FAMILY = 'Inter';

/** SVG attribute names that keep their capitals. */
const CAMEL = new Set(['viewBox', 'preserveAspectRatio', 'gradientTransform', 'gradientUnits']);
const attrName = (key: string) =>
  CAMEL.has(key) ? key : key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

type Paint = Record<Role, { color: string; opacity?: number }>;

function paintFor(cover: ReturnType<typeof coverArt>): Paint {
  const p = PALETTES[cover.tag];
  const [a, b] = cover.swap ? [p.b, p.a] : [p.a, p.b];
  return {
    a: { color: a },
    b: { color: b },
    c: { color: cover.accent === cover.tag ? p.c : PALETTES[cover.accent].a },
    ink: { color: NEUTRALS.ink },
    glass: { color: NEUTRALS.glass, opacity: NEUTRALS.glassOpacity },
    paper: { color: NEUTRALS.paper, opacity: NEUTRALS.paperOpacity },
    edge: { color: NEUTRALS.edge },
    bg1: { color: p.bg1 },
    bg2: { color: p.bg2 },
  };
}

function serialise(item: ArtNode, paint: Paint): string {
  const at: Record<string, string | number> = { ...item.at };
  if (item.fill) {
    at['fill'] = paint[item.fill].color;
    const o = paint[item.fill].opacity;
    if (o !== undefined) at['fillOpacity'] = o;
  }
  if (item.stroke) {
    at['stroke'] = paint[item.stroke].color;
    const o = paint[item.stroke].opacity;
    if (o !== undefined) at['strokeOpacity'] = o;
  }
  if (item.stop) at['stopColor'] = paint[item.stop].color;
  const attrs = Object.entries(at)
    .map(([k, v]) => ` ${attrName(k)}="${escapeHtml(String(v))}"`)
    .join('');
  const kids = item.kids?.map((k) => serialise(k, paint)).join('') ?? '';
  return `<${item.el}${attrs}${kids ? `>${kids}</${item.el}>` : '/>'}`;
}

/** A post's cover as a nested <svg> in the light theme's colours, filling the given box. */
export function coverSvg(
  post: Pick<Post, 'slug' | 'tags'>,
  box: { x: number; y: number; width: number; height: number },
): string {
  const cover = coverArt(post);
  const paint = paintFor(cover);
  const body = cover.nodes.map((nd) => serialise(nd, paint)).join('');
  return `<svg x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" viewBox="0 0 ${COVER_W} ${COVER_H}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
}

/**
 * Advance widths of Inter SemiBold in 1/1000 em, for the characters a title
 * usually has (from the font's hmtx table); anything else counts as 0.6 em.
 */
const CHARS =
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~’‘“”—–…';
const WIDTHS = [
  252, 321, 523, 644, 650, 1004, 663, 326, 373, 373, 540, 673, 319, 465, 319, 379, 660, 423, 623,
  636, 666, 612, 640, 576, 640, 640, 319, 329, 673, 673, 673, 543, 999, 728, 659, 737, 722, 605,
  588, 749, 746, 277, 580, 703, 565, 922, 759, 769, 645, 773, 652, 650, 660, 736, 728, 1020, 720,
  713, 652, 373, 379, 373, 481, 469, 351, 574, 624, 583, 624, 591, 389, 625, 612, 262, 262, 569,
  262, 900, 612, 609, 624, 624, 397, 549, 353, 612, 587, 839, 569, 588, 566, 455, 359, 455, 673,
  294, 294, 507, 501, 1000, 500, 956,
];

/** The width of a line of text, in em, at the given letter spacing (em). */
export function textWidth(text: string, tracking = 0): number {
  let w = 0;
  for (const ch of text) {
    const i = CHARS.indexOf(ch);
    w += (i === -1 ? 600 : (WIDTHS[i] ?? 600)) / 1000 + tracking;
  }
  return w;
}

/** Greedy word wrap to `max` em per line; the last allowed line ends in an ellipsis if cut. */
export function wrap(text: string, max: number, lines: number, tracking = 0): string[] {
  const out: string[] = [];
  let line = '';
  const words = text.split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? '';
    const next = line ? `${line} ${word}` : word;
    if (!line || textWidth(next, tracking) <= max) {
      line = next;
      continue;
    }
    out.push(line);
    line = word;
    if (out.length === lines) {
      line = '';
      break;
    }
  }
  if (line) out.push(line);
  if (out.length > lines || (out.length === lines && words.join(' ') !== out.join(' '))) {
    out.length = lines;
    let last = out[lines - 1] ?? '';
    while (last && textWidth(`${last}…`, tracking) > max) last = last.replace(/\s*\S+$/, '');
    out[lines - 1] = `${last.replace(/[\s,:;.–—-]+$/, '')}…`;
  }
  return out;
}

/**
 * The title's size and lines: as large as fits in three lines (down to 48px),
 * else in four (down to 40px), else four lines at 40px ending in an ellipsis.
 */
export function fitTitle(title: string, max: number, tracking: number) {
  const whole = title.split(/\s+/).filter(Boolean).join(' ');
  const tries: [number, number, number][] = [
    [3, 64, 48],
    [4, 54, 40],
  ];
  for (const [count, from, to] of tries) {
    for (let size = from; size >= to; size -= 2) {
      const lines = wrap(whole, max / size, count, tracking);
      if (lines.join(' ') === whole) return { size, lines };
    }
  }
  return { size: 40, lines: wrap(whole, max / 40, 4, tracking) };
}

/** The share image of a post, as SVG. */
export function ogSvg(post: Pick<Post, 'slug' | 'tags' | 'title' | 'date'>): string {
  const W = OG_WIDTH;
  const H = OG_HEIGHT;
  const pad = 72;
  const art = { x: 640, y: 36, width: W - 640 - 36, height: H - 72 };
  const textMax = art.x - pad - 48;
  const tracking = -0.022;

  const { size, lines } = fitTitle(post.title, textMax, tracking);
  const lead = size * 1.12;
  const blockH = lead * lines.length;
  const top = (H - blockH) / 2 + size * 0.8;
  const palette = PALETTES[post.tags[0] ?? 'AI'];

  const title = lines
    .map((l, i) => `<tspan x="${pad}" y="${Math.round(top + i * lead)}">${escapeHtml(l)}</tspan>`)
    .join('');
  const font = `font-family="${OG_FONT_FAMILY}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    `<clipPath id="art"><rect x="${art.x}" y="${art.y}" width="${art.width}" height="${art.height}" rx="32"/></clipPath>`,
    `<g clip-path="url(#art)">${coverSvg(post, art)}</g>`,
    `<circle cx="${pad + 7}" cy="${pad + 3}" r="7" fill="${palette.a}"/>`,
    `<text x="${pad + 24}" y="${pad + 12}" ${font} font-weight="500" font-size="26" fill="#6e6e73">${escapeHtml(post.tags.join(' · '))}</text>`,
    `<text ${font} font-weight="600" font-size="${size}" letter-spacing="${(tracking * size).toFixed(2)}" fill="#1d1d1f">${title}</text>`,
    `<text x="${pad}" y="${H - pad}" ${font} font-weight="600" font-size="26" fill="#1d1d1f">${escapeHtml(AUTHOR)}</text>`,
    `<text x="${Math.round(pad + textWidth(AUTHOR) * 26 + 12)}" y="${H - pad}" ${font} font-weight="500" font-size="26" fill="#6e6e73">· ${escapeHtml(formatDate(post.date))}</text>`,
    '</svg>',
  ].join('');
}
