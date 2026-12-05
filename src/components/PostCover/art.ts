/**
 * Generative cover art for a blog post, drawn from what every post already
 * has: its slug (the seed) and its tags (the motif and the palette). Nothing
 * is stored or hand-made, so a new post gets its cover on the next build, and
 * the same post always gets the same cover.
 *
 * The result is a small tree of SVG elements. Colours are not written into it;
 * each painted element names a role (the tag's hues, the "ink" of the line
 * work, frosted "glass"), which PostCover turns into CSS classes so the art
 * follows the light and dark themes, and the share image (blog/og.ts) turns
 * into the light palette's hex values. No `style` attributes, ever: the CSP
 * allows none.
 */
import { TAGS, type Tag } from '../../blog/schema';
import {
  COVER_H,
  COVER_W,
  TAG_KEY,
  type ArtNode,
  type Cover,
  type Motif,
  type Role,
} from './types';

export { COVER_H, COVER_W, TAG_KEY };
export type { ArtNode, Cover, Motif, Role };

/** Each tag's family of motifs; the seed picks one. */
export const MOTIFS: Record<Tag, readonly Motif[]> = {
  AI: ['network', 'matrix'],
  Research: ['matrix', 'scatter'],
  Frontend: ['windows', 'bento', 'controls'],
  'Web Platform': ['bezier', 'controls', 'windows'],
  Security: ['rings', 'lattice'],
  History: ['timeline'],
  Future: ['orbits'],
  Inventions: ['blueprint'],
};

export interface Palette {
  a: string;
  b: string;
  c: string;
  bg1: string;
  bg2: string;
}

/**
 * The light theme's palettes: soft, two to three hues per tag. The dark
 * theme's live in PostCover.module.css (a test keeps the light values there
 * in step with these). The share image uses these.
 */
export const PALETTES: Record<Tag, Palette> = {
  AI: { a: '#8b7cf6', b: '#f19ccc', c: '#7cc8f8', bg1: '#f4f1ff', bg2: '#fdf0f7' },
  Research: { a: '#6a8af4', b: '#4fcdbd', c: '#b9a8fb', bg1: '#eef3ff', bg2: '#ecfbf8' },
  Frontend: { a: '#4b8ef5', b: '#5ccfee', c: '#8de6c4', bg1: '#edf5ff', bg2: '#edfbf7' },
  'Web Platform': { a: '#ff9466', b: '#f088b4', c: '#ffcd6e', bg1: '#fff4ec', bg2: '#fff0f5' },
  Security: { a: '#2fbf94', b: '#5a9fe6', c: '#a6e3c2', bg1: '#eafaf2', bg2: '#edf4fd' },
  History: { a: '#ee9d48', b: '#df7666', c: '#f3cf94', bg1: '#fff7ea', bg2: '#fdeee9' },
  Future: { a: '#6d78f6', b: '#45bfe4', c: '#c193f4', bg1: '#eef0ff', bg2: '#ebf8ff' },
  Inventions: { a: '#3f7cf0', b: '#f0bd45', c: '#78bdf4', bg1: '#edf3fd', bg2: '#fdf7e8' },
};

/** Light theme values of the neutral roles, for the share image. */
export const NEUTRALS = {
  ink: '#1e2440',
  glass: '#ffffff',
  glassOpacity: 0.7,
  paper: '#ffffff',
  paperOpacity: 0.94,
  edge: '#ffffff',
} as const;

/** FNV-1a, 32 bit: a stable number for a string. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: small, fast, good enough for art. */
function random(seed: number) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo: number, hi: number) => lo + (hi - lo) * next(),
    int: (lo: number, hi: number) => lo + Math.floor((hi - lo + 1) * next()),
    pick: <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)],
    chance: (p: number) => next() < p,
  };
}
type Rand = ReturnType<typeof random>;

/** Whole units (1/320 of the width): precise enough at any size, short markup. */
const n = (v: number): number => Math.round(v);
/** One decimal place, for values between 0 and 1. */
const n1 = (v: number): number => Math.round(v * 10) / 10;

const node = (el: string, at: ArtNode['at'], paint: Omit<ArtNode, 'el' | 'at'> = {}): ArtNode => ({
  el,
  at,
  ...paint,
});

/** A path of round dots (zero-length segments with round caps): one element for many dots. */
const dots = (points: [number, number][]): string =>
  points.map(([x, y]) => `M${n(x)} ${n(y)}h.01`).join('');

/** Ids for the defs: unique per post, so many covers can share a page. */
interface Ids {
  bg: string;
  a: string;
  b: string;
  c: string;
  /** a → b, for highlighted strokes and fills. */
  line: string;
}

interface Ctx {
  r: Rand;
  ids: Ids;
  url: (id: string) => string;
}

// ── Motifs ────────────────────────────────────────────────────

function network({ r, ids, url }: Ctx): ArtNode[] {
  const cols = r.int(3, 5);
  const span = r.range(150, 200);
  const x0 = 160 - span / 2 + r.range(-12, 12);
  const layers: [number, number][][] = [];
  for (let i = 0; i < cols; i++) {
    const count = i === 0 || i === cols - 1 ? r.int(2, 3) : r.int(3, 4);
    const gap = r.range(24, 30);
    const cy = 90 + r.range(-8, 8);
    const x = x0 + (span * i) / (cols - 1);
    layers.push(
      Array.from({ length: count }, (_, j): [number, number] => [
        x,
        cy + (j - (count - 1) / 2) * gap,
      ]),
    );
  }
  const curve = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => {
    const m = (x1 + x2) / 2;
    return `M${n(x1)} ${n(y1)}C${n(m)} ${n(y1)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}`;
  };
  let edges = '';
  for (let i = 0; i + 1 < cols; i++) {
    for (const p of layers[i] ?? []) {
      for (const q of layers[i + 1] ?? []) if (r.chance(0.6)) edges += curve(p, q);
    }
  }
  const active = layers.map((l) => r.pick(l));
  let hot = '';
  for (let i = 0; i + 1 < active.length; i++)
    hot += curve(active[i] ?? [0, 0], active[i + 1] ?? [0, 0]);

  const out: ArtNode[] = [
    node(
      'path',
      { d: edges, fill: 'none', strokeWidth: 0.8, strokeOpacity: 0.28 },
      { stroke: 'ink' },
    ),
    node('path', {
      d: hot,
      fill: 'none',
      stroke: url(ids.line),
      strokeWidth: 2.4,
      strokeLinecap: 'round',
    }),
  ];
  // Resting nodes as round dots (two paths: rim, then fill), lit ones as circles.
  const rest = layers.flat().filter((p) => !active.includes(p));
  const round = { fill: 'none', strokeLinecap: 'round' };
  out.push(
    node(
      'path',
      { d: dots(rest), strokeWidth: 11, strokeOpacity: 0.3, ...round },
      { stroke: 'ink' },
    ),
    node('path', { d: dots(rest), strokeWidth: 9, ...round }, { stroke: 'paper' }),
    node('path', { d: dots(active), strokeWidth: 24, opacity: 0.22, ...round }, { stroke: 'a' }),
  );
  for (const [x, y] of active)
    out.push(node('circle', { cx: n(x), cy: n(y), r: 6, fill: url(ids.line) }));
  return out;
}

function matrix({ r, ids, url }: Ctx): ArtNode[] {
  const size = r.int(7, 9);
  const total = r.range(118, 134);
  const cell = total / size;
  const inner = cell * 0.78;
  const x0 = 160 - total / 2 + r.range(-30, 30);
  const y0 = 96 - total / 2;
  const shift = r.int(-1, 1);
  const spots = Array.from({ length: r.int(2, 4) }, () => [r.int(0, size - 1), r.int(0, size - 1)]);
  const buckets = ['', '', '', ''];
  let base = '';
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const d = i - j - shift;
      let w = Math.exp(-(d * d) / 2.2) * 0.85 + r.range(0, 0.25);
      if (j > i + 2) w *= 0.35;
      for (const [si, sj] of spots) if (si === i && sj === j) w = Math.max(w, 0.8);
      const sq = `M${n(x0 + j * cell)} ${n(y0 + i * cell)}h${n(inner)}v${n(inner)}h-${n(inner)}z`;
      const k = w > 0.78 ? 0 : w > 0.55 ? 1 : w > 0.32 ? 2 : -1;
      if (k >= 0) buckets[k] += sq;
      else base += sq;
    }
  }
  const round = { strokeWidth: 1.6, strokeLinejoin: 'round' };
  // Token bars along the top and the side: the queries and the keys.
  let bars = '';
  for (let i = 0; i < size; i++) {
    const len = r.range(0.35, 0.8) * inner;
    const cx = n(x0 + i * cell + inner / 2);
    bars += `M${cx} ${n(y0 - 9)}v-${n(len * 0.6)}`;
    bars += `M${n(x0 - 9)} ${n(y0 + i * cell + inner / 2)}h-${n(len)}`;
  }
  return [
    node('path', { d: base, opacity: 0.9, ...round }, { fill: 'glass', stroke: 'glass' }),
    node('path', { d: buckets[2] ?? '', opacity: 0.45, ...round }, { fill: 'b', stroke: 'b' }),
    node('path', { d: buckets[1] ?? '', opacity: 0.7, ...round }, { fill: 'a', stroke: 'a' }),
    node('path', { d: buckets[0] ?? '', fill: url(ids.line), stroke: url(ids.line), ...round }),
    node(
      'path',
      { d: bars, fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeOpacity: 0.3 },
      { stroke: 'ink' },
    ),
  ];
}

function scatter({ r, ids, url }: Ctx): ArtNode[] {
  const x0 = r.range(58, 78);
  const x1 = 320 - x0;
  const yb = r.range(140, 150);
  const yt = 30;
  const k = r.range(0.6, 1.4);
  const curveY = (t: number) => yb - (yb - yt) * (1 - Math.exp(-3 * k * t)) * 0.92;
  const pts: [number, number][][] = [[], []];
  for (let i = 0; i < 34; i++) {
    const t = r.next();
    const x = x0 + 8 + t * (x1 - x0 - 16);
    const y = curveY(t) + r.range(-16, 16) * (1 - t * 0.4);
    pts[i % 3 === 0 ? 1 : 0]?.push([x, y]);
  }
  let fit = '';
  const steps = 16;
  const upper: string[] = [];
  const lower: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = n(x0 + 8 + t * (x1 - x0 - 16));
    fit += `${i ? 'L' : 'M'}${x} ${n(curveY(t))}`;
    upper.push(`${x} ${n(curveY(t) - 13 * (1 - t * 0.4))}`);
    lower.unshift(`${x} ${n(curveY(t) + 13 * (1 - t * 0.4))}`);
  }
  const band = `M${upper.join('L')}L${lower.join('L')}z`;
  let grid = '';
  for (let i = 1; i <= 4; i++) grid += `M${n(x0)} ${n(yb - ((yb - yt) * i) / 4)}H${n(x1)}`;
  return [
    node(
      'path',
      { d: grid, fill: 'none', strokeWidth: 0.6, strokeOpacity: 0.16 },
      { stroke: 'ink' },
    ),
    node(
      'path',
      {
        d: `M${n(x0)} ${n(yt - 6)}V${n(yb)}H${n(x1)}`,
        fill: 'none',
        strokeWidth: 1,
        strokeOpacity: 0.4,
      },
      { stroke: 'ink' },
    ),
    node('path', { d: band, opacity: 0.18 }, { fill: 'a' }),
    node('path', {
      d: fit,
      fill: 'none',
      stroke: url(ids.line),
      strokeWidth: 2.6,
      strokeLinecap: 'round',
    }),
    node(
      'path',
      { d: dots(pts[0] ?? []), strokeWidth: 5, strokeLinecap: 'round' },
      { stroke: 'a' },
    ),
    node(
      'path',
      { d: dots(pts[1] ?? []), strokeWidth: 5, strokeLinecap: 'round', opacity: 0.85 },
      { stroke: 'b' },
    ),
  ];
}

/** A browser window: frame, title bar, and one of a few page layouts. */
function browser(r: Rand, x: number, y: number, w: number, h: number, ctx: Ctx, front: boolean) {
  const out: ArtNode[] = [
    node(
      'rect',
      { x: n(x), y: n(y), width: n(w), height: n(h), rx: 8, strokeWidth: 1 },
      { fill: front ? 'paper' : 'glass', stroke: 'edge' },
    ),
    node(
      'path',
      { d: `M${n(x)} ${n(y + 15)}h${n(w)}`, strokeWidth: 0.8, strokeOpacity: 0.12 },
      { stroke: 'ink' },
    ),
    node(
      'path',
      {
        d: dots([
          [x + 9, y + 7.5],
          [x + 16, y + 7.5],
          [x + 23, y + 7.5],
        ]),
        strokeWidth: 3.6,
        strokeLinecap: 'round',
        opacity: 0.8,
      },
      { stroke: front ? 'a' : 'ink' },
    ),
  ];
  const px = x + 10;
  const pw = w - 20;
  let lines = '';
  const line = (lx: number, ly: number, len: number) => {
    lines += `M${n(lx)} ${n(ly)}h${n(len)}`;
  };
  const layout = front ? r.int(0, 2) : 3;
  if (layout === 0) {
    // Hero, then three cards.
    out.push(
      node('rect', {
        x: n(px),
        y: n(y + 23),
        width: n(pw),
        height: n(h * 0.36),
        rx: 5,
        fill: ctx.url(ctx.ids.line),
      }),
    );
    const cy = y + 23 + h * 0.36 + 8;
    const cw = (pw - 12) / 3;
    for (let i = 0; i < 3; i++) {
      out.push(
        node(
          'rect',
          {
            x: n(px + i * (cw + 6)),
            y: n(cy),
            width: n(cw),
            height: n(h - (cy - y) - 10),
            rx: 4,
            opacity: 0.55,
          },
          { fill: i === 1 ? 'c' : 'b', part: 'tint' },
        ),
      );
    }
  } else if (layout === 1) {
    // Sidebar and text.
    out.push(
      node(
        'rect',
        { x: n(px), y: n(y + 23), width: n(pw * 0.28), height: n(h - 33), rx: 4, opacity: 0.5 },
        { fill: 'b', part: 'tint' },
      ),
    );
    const tx = px + pw * 0.28 + 9;
    out.push(
      node('rect', {
        x: n(tx),
        y: n(y + 23),
        width: n(pw * 0.72 - 9),
        height: n(h * 0.3),
        rx: 5,
        fill: ctx.url(ctx.ids.line),
      }),
    );
    for (let i = 0; i < 4; i++)
      line(tx + 2, y + 31 + h * 0.3 + i * 9, (pw * 0.72 - 13) * r.range(0.45, 0.95));
  } else if (layout === 2) {
    // Heading, text and a chart.
    line(px + 2, y + 27, pw * 0.5);
    for (let i = 0; i < 2; i++) line(px + 2, y + 38 + i * 8, pw * r.range(0.6, 0.9));
    const by = y + h - 10;
    const bw = pw / 9;
    for (let i = 0; i < 7; i++) {
      const bh = r.range(0.2, 0.42) * h;
      out.push(
        node(
          'rect',
          {
            x: n(px + i * bw * 1.28),
            y: n(by - bh),
            width: n(bw),
            height: n(bh),
            rx: 2.5,
            opacity: i % 3 === 1 ? 1 : 0.55,
          },
          i % 3 === 1 ? {} : { fill: i % 2 ? 'b' : 'a' },
        ),
      );
      const last = out[out.length - 1];
      if (last && i % 3 === 1) last.at['fill'] = ctx.url(ctx.ids.line);
    }
  } else {
    for (let i = 0; i < 5; i++) line(px + 2, y + 27 + i * 9, pw * r.range(0.35, 0.85));
  }
  if (lines) {
    out.push(
      node(
        'path',
        { d: lines, fill: 'none', strokeWidth: 3.2, strokeLinecap: 'round', strokeOpacity: 0.16 },
        { stroke: 'ink' },
      ),
    );
  }
  return out;
}

function windows(ctx: Ctx): ArtNode[] {
  const { r } = ctx;
  const w = r.range(150, 172);
  const h = w * 0.64;
  const dx = r.range(26, 40) * (r.chance(0.5) ? 1 : -1);
  const dy = r.range(-26, -18);
  const fx = 160 - w / 2 + dx * 0.45 + r.range(-6, 6);
  const fy = 90 - h / 2 - dy * 0.45;
  return [
    ...browser(r, fx - dx, fy + dy, w, h, ctx, false),
    ...browser(r, fx, fy, w, h, ctx, true),
  ];
}

function bento({ r, ids, url }: Ctx): ArtNode[] {
  const cols = 4;
  const rows = 3;
  const gw = r.range(200, 232);
  const gh = gw * 0.56;
  const gap = 6;
  const cw = (gw - gap * (cols - 1)) / cols;
  const ch = (gh - gap * (rows - 1)) / rows;
  const x0 = 160 - gw / 2 + r.range(-10, 10);
  const y0 = 90 - gh / 2;
  const used = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const out: ArtNode[] = [];
  let lines = '';
  let hero = false;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (used[row]?.[col]) continue;
      let sw = 1;
      let sh = 1;
      if (col + 1 < cols && !used[row]?.[col + 1] && r.chance(0.45)) sw = 2;
      if (row + 1 < rows && r.chance(0.3)) sh = 2;
      for (let i = row; i < row + sh; i++)
        for (let j = col; j < col + sw; j++) {
          const rowCells = used[i];
          if (rowCells) rowCells[j] = true;
        }
      const x = x0 + col * (cw + gap);
      const y = y0 + row * (ch + gap);
      const w = sw * cw + (sw - 1) * gap;
      const h = sh * ch + (sh - 1) * gap;
      const kind = !hero && sw * sh >= 2 ? 0 : r.int(1, 4);
      if (kind === 0) hero = true;
      const box = { x: n(x), y: n(y), width: n(w), height: n(h), rx: 6 };
      if (kind === 0) out.push(node('rect', { ...box, fill: url(ids.line) }));
      else if (kind === 1) {
        // Tinted over paper, so a warm hue on a cool ground stays clean.
        out.push(node('rect', box, { fill: 'paper' }));
        out.push(
          node(
            'rect',
            { ...box, opacity: 0.6 },
            { fill: r.pick(['b', 'c'] as const), part: 'tint' },
          ),
        );
      } else {
        out.push(node('rect', { ...box, strokeWidth: 1 }, { fill: 'glass', stroke: 'edge' }));
        if (kind === 2) {
          out.push(
            node('circle', { cx: n(x + 11), cy: n(y + 11), r: 5, opacity: 0.8 }, { fill: 'a' }),
          );
        }
        const lx = x + 7;
        for (let i = 0; i < Math.min(3, Math.floor((h - 16) / 7)); i++) {
          lines += `M${n(lx)} ${n(y + h - 8 - i * 7)}h${n((w - 14) * (i ? 0.55 : 0.85))}`;
        }
      }
    }
  }
  out.push(
    node(
      'path',
      { d: lines, fill: 'none', strokeWidth: 2.6, strokeLinecap: 'round', strokeOpacity: 0.16 },
      { stroke: 'ink' },
    ),
  );
  // The 12-column guides behind it all.
  let guides = '';
  for (let i = 0; i <= 12; i++) guides += `M${n(x0 - 14 + ((gw + 28) * i) / 12)} 0V180`;
  return [
    node('path', { d: guides, strokeWidth: 0.6, strokeOpacity: 0.07 }, { stroke: 'ink' }),
    ...out,
  ];
}

/** A panel of UI controls (switch, slider, checkboxes, button), swatches and a pointer. */
function controls({ r, ids, url }: Ctx): ArtNode[] {
  const pw = r.range(128, 140);
  const ph = 104;
  const flip = r.chance(0.5);
  const px = flip ? 160 - pw / 2 + r.range(14, 28) : 160 - pw / 2 - r.range(14, 28);
  const py = 90 - ph / 2;
  const x = px + 14;
  const out: ArtNode[] = [
    node(
      'rect',
      { x: n(px), y: n(py), width: n(pw), height: ph, rx: 10, strokeWidth: 1 },
      { fill: 'paper', stroke: 'edge' },
    ),
  ];
  let lines = `M${n(x)} ${n(py + 16)}h${n(pw * 0.36)}`;
  // Switch.
  const on = r.chance(0.7);
  const sy = py + 32;
  const sx = px + pw - 40;
  lines += `M${n(x)} ${n(sy)}h${n(pw * 0.4)}`;
  out.push(
    node(
      'rect',
      {
        x: n(sx),
        y: n(sy - 7),
        width: 26,
        height: 14,
        rx: 7,
        ...(on ? { fill: url(ids.line) } : { opacity: 0.18 }),
      },
      on ? {} : { fill: 'ink' },
    ),
    node('circle', { cx: n(on ? sx + 19 : sx + 7), cy: n(sy), r: 5 }, { fill: 'paper' }),
  );
  // Slider.
  const ly = py + 54;
  const lw = pw - 28;
  const v = r.range(0.35, 0.8);
  out.push(
    node(
      'path',
      {
        d: `M${n(x)} ${n(ly)}h${n(lw)}`,
        strokeWidth: 4,
        strokeLinecap: 'round',
        strokeOpacity: 0.12,
      },
      { stroke: 'ink' },
    ),
    node('path', {
      d: `M${n(x)} ${n(ly)}h${n(lw * v)}`,
      stroke: url(ids.line),
      strokeWidth: 4,
      strokeLinecap: 'round',
    }),
    node(
      'circle',
      { cx: n(x + lw * v), cy: n(ly), r: 6.5, strokeWidth: 1.5 },
      { fill: 'paper', stroke: 'a' },
    ),
  );
  // Checkboxes.
  const cy = py + 72;
  const checked = r.int(0, 1);
  for (let i = 0; i < 2; i++) {
    const bx = x + i * (pw / 2 - 8);
    const box = { x: n(bx), y: n(cy - 5), width: 10, height: 10, rx: 3 };
    out.push(
      i === checked
        ? node('rect', box, { fill: 'a' })
        : node(
            'rect',
            { ...box, strokeWidth: 1.2, fill: 'none', strokeOpacity: 0.3 },
            { stroke: 'ink' },
          ),
    );
    if (i === checked) {
      out.push(
        node(
          'path',
          {
            d: `M${n(bx + 2.5)} ${n(cy)}l2 2 3.5-4`,
            fill: 'none',
            strokeWidth: 1.6,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          },
          { stroke: 'paper' },
        ),
      );
    }
    lines += `M${n(bx + 16)} ${n(cy)}h${n(pw * 0.2)}`;
  }
  // Button.
  const by = py + 84;
  const bw = r.range(50, 64);
  out.push(
    node('rect', { x: n(x), y: n(by), width: n(bw), height: 13, rx: 6.5, fill: url(ids.line) }),
  );
  out.push(
    node(
      'path',
      { d: lines, fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeOpacity: 0.16 },
      { stroke: 'ink' },
    ),
  );
  // Swatches beside the panel, and a pointer on the button.
  const wx = flip ? px - 30 : px + pw + 30;
  const wy = py + r.range(18, 40);
  out.push(
    node('circle', { cx: n(wx), cy: n(wy), r: 11, strokeWidth: 2 }, { fill: 'a', stroke: 'paper' }),
    node(
      'circle',
      { cx: n(wx), cy: n(wy + 18), r: 11, strokeWidth: 2 },
      { fill: 'b', stroke: 'paper' },
    ),
    node(
      'circle',
      { cx: n(wx), cy: n(wy + 36), r: 11, strokeWidth: 2 },
      { fill: 'c', stroke: 'paper' },
    ),
  );
  const cx0 = x + bw * 0.8;
  const cy0 = by + 8;
  out.push(
    node(
      'path',
      {
        d: `M${n(cx0)} ${n(cy0)}l0 17 4.6-4.4 3.4 7.6 3.2-1.4-3.3-7.4 6.4-.4z`,
        strokeWidth: 1.4,
        strokeLinejoin: 'round',
      },
      { fill: 'ink', stroke: 'paper' },
    ),
  );
  return out;
}

function bezier({ r, ids, url }: Ctx): ArtNode[] {
  const s = r.range(104, 118);
  const left = r.chance(0.5);
  const fx = left ? r.range(44, 60) : 320 - r.range(44, 60) - s;
  const fy = 90 - s / 2;
  const easings: [number, number, number, number][] = [
    [0.42, 0, 0.58, 1],
    [0.22, 1, 0.36, 1],
    [0.65, 0, 0.35, 1],
    [0.34, 1.4, 0.64, 1],
    [0.16, 1, 0.3, 1],
  ];
  const [ax, ay, bx, by] = r.pick(easings);
  const P = (x: number, y: number): [number, number] => [fx + x * s, fy + s - y * s];
  const [p1x, p1y] = P(ax, ay);
  const [p2x, p2y] = P(bx, by);
  const [sx, sy] = P(0, 0);
  const [ex, ey] = P(1, 1);
  const curve = `M${n(sx)} ${n(sy)}C${n(p1x)} ${n(p1y)} ${n(p2x)} ${n(p2y)} ${n(ex)} ${n(ey)}`;
  let ghosts = '';
  for (const [gx1, gy1, gx2, gy2] of easings.filter((e) => e[0] !== ax).slice(0, 2)) {
    const [g1x, g1y] = P(gx1, gy1);
    const [g2x, g2y] = P(gx2, gy2);
    ghosts += `M${n(sx)} ${n(sy)}C${n(g1x)} ${n(g1y)} ${n(g2x)} ${n(g2y)} ${n(ex)} ${n(ey)}`;
  }
  let grid = '';
  for (let i = 1; i < 4; i++) {
    grid += `M${n(fx + (s * i) / 4)} ${n(fy)}v${n(s)}M${n(fx)} ${n(fy + (s * i) / 4)}h${n(s)}`;
  }
  // The timeline: tracks with keyframes and the spans between them.
  const tx = left ? fx + s + 26 : r.range(40, 52);
  const tw = left ? 320 - tx - r.range(34, 46) : fx - 26 - tx;
  const tracks = 4;
  const gapY = s / (tracks + 0.6);
  let rails = '';
  const spans: ArtNode[] = [];
  const keys: [number, number][][] = [[], [], []];
  for (let i = 0; i < tracks; i++) {
    const y = fy + gapY * (i + 0.8);
    rails += `M${n(tx)} ${n(y)}h${n(tw)}`;
    const a = tx + r.range(0.02, 0.4) * tw;
    const b = Math.min(tx + tw, a + r.range(0.3, 0.6) * tw);
    spans.push(
      node(
        'rect',
        { x: n(a), y: n(y - 4), width: n(b - a), height: 8, rx: 4, opacity: i === 1 ? 1 : 0.45 },
        i === 1 ? {} : { fill: (['a', 'b', 'c'] as const)[i % 3] },
      ),
    );
    if (i === 1) {
      const span = spans[spans.length - 1];
      if (span) span.at['fill'] = url(ids.line);
    }
    keys[i % 3]?.push([a, y], [b, y]);
  }
  const diamond = (pts: [number, number][]) =>
    pts.map(([x, y]) => `M${n(x)} ${n(y - 4.5)}l4.5 4.5-4.5 4.5-4.5-4.5z`).join('');
  return [
    node(
      'rect',
      { x: n(fx), y: n(fy), width: n(s), height: n(s), rx: 10, strokeWidth: 1 },
      { fill: 'glass', stroke: 'edge' },
    ),
    node('path', { d: grid, strokeWidth: 0.6, strokeOpacity: 0.12 }, { stroke: 'ink' }),
    node(
      'path',
      { d: ghosts, fill: 'none', strokeWidth: 1, strokeOpacity: 0.22, strokeDasharray: '3 3' },
      { stroke: 'ink' },
    ),
    node(
      'path',
      {
        d: `M${n(sx)} ${n(sy)}L${n(p1x)} ${n(p1y)}M${n(ex)} ${n(ey)}L${n(p2x)} ${n(p2y)}`,
        strokeWidth: 1,
        strokeOpacity: 0.45,
      },
      { stroke: 'ink' },
    ),
    node('path', {
      d: curve,
      fill: 'none',
      stroke: url(ids.line),
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    node(
      'circle',
      { cx: n(p1x), cy: n(p1y), r: 4.5, strokeWidth: 2 },
      { fill: 'glass', stroke: 'a' },
    ),
    node(
      'circle',
      { cx: n(p2x), cy: n(p2y), r: 4.5, strokeWidth: 2 },
      { fill: 'glass', stroke: 'b' },
    ),
    node('path', { d: rails, strokeWidth: 1, strokeOpacity: 0.16 }, { stroke: 'ink' }),
    ...spans,
    node('path', { d: diamond(keys[0] ?? []), strokeWidth: 1.2 }, { fill: 'a', stroke: 'edge' }),
    node(
      'path',
      { d: diamond([...(keys[1] ?? []), ...(keys[2] ?? [])]), strokeWidth: 1.2 },
      { fill: 'b', stroke: 'edge' },
    ),
  ];
}

const SHIELD = 'M0-21L17-14.5V-1C17 10 9 17.5 0 21C-9 17.5-17 10-17-1V-14.5Z';

function rings({ r, ids, url }: Ctx): ArtNode[] {
  const cx = 160 + r.range(-40, 40);
  const cy = 90 + r.range(-6, 6);
  const count = r.int(4, 5);
  const out: ArtNode[] = [];
  const knots: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const rad = 34 + i * r.range(15, 19);
    const circ = 2 * Math.PI * rad;
    const dash = r.range(0.25, 0.6) * circ;
    const strong = i === 1;
    out.push(
      node(
        'circle',
        {
          cx: n(cx),
          cy: n(cy),
          r: n(rad),
          fill: 'none',
          strokeWidth: strong ? 3 : i % 2 ? 1.6 : 1,
          strokeLinecap: 'round',
          strokeDasharray: i === count - 1 ? '1 5' : `${n(dash)} ${n(r.range(10, 26))}`,
          transform: `rotate(${r.int(0, 359)} ${n(cx)} ${n(cy)})`,
          ...(strong ? { stroke: url(ids.line) } : { strokeOpacity: i % 2 ? 0.5 : 0.28 }),
        },
        strong ? {} : { stroke: i % 2 ? 'a' : 'ink' },
      ),
    );
    const t = r.range(0, Math.PI * 2);
    knots.push([cx + rad * Math.cos(t), cy + rad * Math.sin(t)]);
  }
  return [
    node('circle', { cx: n(cx), cy: n(cy), r: 26, opacity: 0.5 }, { fill: 'glass' }),
    ...out,
    node('path', { d: dots(knots), strokeWidth: 6, strokeLinecap: 'round' }, { stroke: 'b' }),
    node('path', { d: SHIELD, transform: `translate(${n(cx)} ${n(cy)})`, fill: url(ids.line) }),
    node(
      'path',
      {
        d: 'M0-5.5a4 4 0 0 1 2.2 7.3L3.2 8H-3.2l1-6.2A4 4 0 0 1 0-5.5z',
        transform: `translate(${n(cx)} ${n(cy)})`,
      },
      { fill: 'glass' },
    ),
  ];
}

function lattice({ r, ids, url }: Ctx): ArtNode[] {
  const angle = r.range(-0.5, 0.5);
  const step = r.range(25, 30);
  const skew = r.range(0.35, 0.6);
  const ox = 160 + r.range(-20, 20);
  const oy = 92;
  const ux: [number, number] = [step * Math.cos(angle), step * Math.sin(angle)];
  const vx: [number, number] = [
    step * (skew * Math.cos(angle) - 0.92 * Math.sin(angle)),
    step * (skew * Math.sin(angle) + 0.92 * Math.cos(angle)),
  ];
  const at = (i: number, j: number): [number, number] => [
    ox + i * ux[0] + j * vx[0],
    oy + i * ux[1] + j * vx[1],
  ];
  // The lattice's points, fading with distance from the origin.
  const rings: [number, number][][] = [[], [], []];
  for (let i = -9; i <= 9; i++) {
    for (let j = -6; j <= 6; j++) {
      const [x, y] = at(i, j);
      if (x < -6 || x > 326 || y < -6 || y > 186) continue;
      const d = Math.hypot(x - ox, y - oy);
      rings[d < 72 ? 0 : d < 130 ? 1 : 2]?.push([x, y]);
    }
  }
  // A basis, its cell, and a target off the lattice with its closest point.
  const [b1x, b1y] = at(1, 0);
  const [b2x, b2y] = at(0, 1);
  const [cx, cy] = at(1, 1);
  const ti = r.pick([-2, 2]);
  const tj = r.pick([-1, 1]);
  const [px, py] = at(ti, tj);
  const tx = px + r.range(-9, 9);
  const ty = py + r.range(6, 10) * (r.chance(0.5) ? 1 : -1);
  const cell = `M${n(ox)} ${n(oy)}L${n(b1x)} ${n(b1y)}L${n(cx)} ${n(cy)}L${n(b2x)} ${n(b2y)}Z`;
  const fade = [0.6, 0.38, 0.2];
  return [
    node('circle', { cx: n(ox), cy: n(oy), r: 70, opacity: 0.35 }, { fill: 'glass' }),
    ...rings.map((pts, k) =>
      node(
        'path',
        {
          d: dots(pts),
          strokeWidth: 3.6 - k * 0.4,
          strokeLinecap: 'round',
          strokeOpacity: fade[k] ?? 0.14,
        },
        { stroke: 'ink' },
      ),
    ),
    node('path', { d: cell, fill: url(ids.line), fillOpacity: 0.28 }),
    node('path', {
      d: `M${n(ox)} ${n(oy)}L${n(b1x)} ${n(b1y)}M${n(ox)} ${n(oy)}L${n(b2x)} ${n(b2y)}`,
      stroke: url(ids.line),
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    node(
      'path',
      {
        d: dots([
          [b1x, b1y],
          [b2x, b2y],
          [ox, oy],
        ]),
        strokeWidth: 8,
        strokeLinecap: 'round',
      },
      { stroke: 'a' },
    ),
    node(
      'path',
      {
        d: `M${n(tx)} ${n(ty)}L${n(px)} ${n(py)}`,
        fill: 'none',
        strokeWidth: 1.4,
        strokeDasharray: '2 3',
      },
      { stroke: 'b' },
    ),
    node('circle', { cx: n(px), cy: n(py), r: 9, fill: 'none', strokeWidth: 1.4 }, { stroke: 'b' }),
    node('path', { d: dots([[tx, ty]]), strokeWidth: 6, strokeLinecap: 'round' }, { stroke: 'b' }),
  ];
}

function timeline({ r, ids, url }: Ctx): ArtNode[] {
  const y = r.range(118, 132);
  const x0 = 28;
  const x1 = 292;
  let ticks = '';
  for (let x = x0, i = 0; x <= x1; x += 8, i++) ticks += `M${x} ${n(y)}v${i % 5 ? 4 : 9}`;
  const count = r.int(6, 8);
  const xs = Array.from(
    { length: count },
    (_, i) => x0 + 14 + ((x1 - x0 - 28) * (i + r.range(-0.3, 0.3))) / (count - 1),
  ).sort((a, b) => a - b);
  let arcs = '';
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      if (!r.chance(j === i + 1 ? 0.6 : 0.18)) continue;
      const a = xs[i] ?? 0;
      const b = xs[j] ?? 0;
      const rad = (b - a) / 2;
      arcs += `M${n(a)} ${n(y)}A${n(rad)} ${n(rad)} 0 0 1 ${n(b)} ${n(y)}`;
    }
  }
  const ia = r.int(0, count - 3);
  const ib = Math.min(count - 1, ia + r.int(2, 4));
  const a = xs[ia] ?? 0;
  const b = xs[ib] ?? 0;
  const rad = (b - a) / 2;
  return [
    node(
      'path',
      { d: `M${n(a)} ${n(y)}A${n(rad)} ${n(rad)} 0 0 1 ${n(b)} ${n(y)}Z`, opacity: 0.16 },
      { fill: 'a' },
    ),
    node('path', { d: arcs, fill: 'none', strokeWidth: 1, strokeOpacity: 0.32 }, { stroke: 'ink' }),
    node('path', {
      d: `M${n(a)} ${n(y)}A${n(rad)} ${n(rad)} 0 0 1 ${n(b)} ${n(y)}`,
      fill: 'none',
      stroke: url(ids.line),
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    node(
      'path',
      { d: `M${x0} ${n(y)}H${x1}`, strokeWidth: 1.2, strokeOpacity: 0.45 },
      { stroke: 'ink' },
    ),
    node('path', { d: ticks, strokeWidth: 1, strokeOpacity: 0.3 }, { stroke: 'ink' }),
    node(
      'path',
      { d: dots(xs.map((x): [number, number] => [x, y])), strokeWidth: 7, strokeLinecap: 'round' },
      { stroke: 'glass' },
    ),
    node(
      'path',
      { d: dots(xs.map((x): [number, number] => [x, y])), strokeWidth: 4, strokeLinecap: 'round' },
      { stroke: 'b' },
    ),
    node(
      'path',
      {
        d: dots([
          [a, y],
          [b, y],
        ]),
        strokeWidth: 8,
        strokeLinecap: 'round',
      },
      { stroke: 'a' },
    ),
  ];
}

function orbits({ r, ids, url }: Ctx): ArtNode[] {
  const cx = 160 + r.range(-50, 50);
  const cy = 90 + r.range(-8, 8);
  const tilt = r.range(-24, -8);
  const ratio = r.range(0.34, 0.46);
  const count = r.int(3, 4);
  const rad = (tilt * Math.PI) / 180;
  const out: ArtNode[] = [];
  const planets: ArtNode[] = [];
  for (let i = 0; i < count; i++) {
    const rx = 46 + i * r.range(30, 38);
    const ry = rx * ratio;
    out.push(
      node(
        'ellipse',
        {
          cx: n(cx),
          cy: n(cy),
          rx: n(rx),
          ry: n(ry),
          fill: 'none',
          strokeWidth: i === 1 ? 1.6 : 1,
          strokeOpacity: i === 1 ? 0.55 : 0.28,
          transform: `rotate(${n(tilt)} ${n(cx)} ${n(cy)})`,
          ...(i === count - 1 ? { strokeDasharray: '2 4' } : {}),
        },
        { stroke: i === 1 ? 'a' : 'ink' },
      ),
    );
    const t = r.range(0, Math.PI * 2);
    const px = rx * Math.cos(t);
    const py = ry * Math.sin(t);
    const x = cx + px * Math.cos(rad) - py * Math.sin(rad);
    const y = cy + px * Math.sin(rad) + py * Math.cos(rad);
    const size = r.range(3.5, 7);
    planets.push(
      node(
        'circle',
        { cx: n(x), cy: n(y), r: n(size), strokeWidth: 1.2 },
        { fill: (['b', 'c', 'a', 'b'] as const)[i] ?? 'b', stroke: 'edge' },
      ),
    );
  }
  const stars: [number, number][] = Array.from({ length: 16 }, () => [
    r.range(8, 312),
    r.range(8, 172),
  ]);
  return [
    node(
      'path',
      { d: dots(stars), strokeWidth: 1.8, strokeLinecap: 'round', strokeOpacity: 0.35 },
      { stroke: 'ink' },
    ),
    ...out,
    node('circle', { cx: n(cx), cy: n(cy), r: 28, opacity: 0.35 }, { fill: 'a' }),
    node('circle', { cx: n(cx), cy: n(cy), r: 16, fill: url(ids.line) }),
    ...planets,
  ];
}

function blueprint({ r, ids, url }: Ctx): ArtNode[] {
  let grid = '';
  for (let x = 10; x < 320; x += 10) grid += `M${x} 0V180`;
  for (let y = 10; y < 180; y += 10) grid += `M0 ${y}H320`;
  const cx = 160 + r.range(-40, 40);
  const cy = 88;
  const R = r.range(44, 52);
  const teeth = r.int(10, 14);
  let gear = '';
  for (let i = 0; i < teeth * 2; i++) {
    const t0 = (Math.PI * i) / teeth;
    const t1 = (Math.PI * (i + 1)) / teeth;
    const rr = i % 2 ? R * 0.72 : R * 0.86;
    gear += `${i ? 'L' : 'M'}${n(cx + rr * Math.cos(t0))} ${n(cy + rr * Math.sin(t0))}L${n(cx + rr * Math.cos(t1))} ${n(cy + rr * Math.sin(t1))}`;
  }
  gear += 'Z';
  const a1 = r.range(0, Math.PI);
  const cross = [a1, a1 + Math.PI / 2]
    .map((t) => {
      const dx = (R + 24) * Math.cos(t);
      const dy = (R + 24) * Math.sin(t);
      return `M${n(cx - dx)} ${n(cy - dy)}L${n(cx + dx)} ${n(cy + dy)}`;
    })
    .join('');
  const yd = cy + R + 16;
  const dim = `M${n(cx - R)} ${n(yd)}H${n(cx + R)}M${n(cx - R)} ${n(yd - 5)}v10M${n(cx + R)} ${n(yd - 5)}v10`;
  const side = cx < 160 ? 1 : -1;
  const hx = cx + side * (R + r.range(48, 62));
  const hy = cy + r.range(-20, 10);
  let hex = '';
  for (let i = 0; i < 6; i++) {
    const t = (Math.PI / 3) * i + Math.PI / 6;
    hex += `${i ? 'L' : 'M'}${n(hx + 22 * Math.cos(t))} ${n(hy + 22 * Math.sin(t))}`;
  }
  return [
    node('path', { d: grid, strokeWidth: 0.5, strokeOpacity: 0.1 }, { stroke: 'ink' }),
    node(
      'path',
      { d: cross, strokeWidth: 0.8, strokeOpacity: 0.35, strokeDasharray: '6 3 1 3' },
      { stroke: 'ink' },
    ),
    node(
      'circle',
      { cx: n(cx), cy: n(cy), r: n(R + 12), fill: 'none', strokeWidth: 1, strokeOpacity: 0.4 },
      { stroke: 'ink' },
    ),
    node(
      'path',
      { d: gear, strokeWidth: 1.4, strokeLinejoin: 'round', fill: url(ids.line), fillOpacity: 0.9 },
      { stroke: 'edge' },
    ),
    node(
      'circle',
      { cx: n(cx), cy: n(cy), r: n(R * 0.3), strokeWidth: 1.4 },
      { fill: 'glass', stroke: 'edge' },
    ),
    node('path', {
      d: `M${n(cx + R + 12)} ${n(cy)}A${n(R + 12)} ${n(R + 12)} 0 0 1 ${n(cx)} ${n(cy + R + 12)}`,
      fill: 'none',
      stroke: url(ids.line),
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    node('path', { d: dim, strokeWidth: 1, strokeOpacity: 0.5 }, { stroke: 'ink' }),
    node('path', { d: `${hex}Z`, strokeWidth: 1.4, opacity: 0.9 }, { fill: 'glass', stroke: 'b' }),
    node('circle', { cx: n(hx), cy: n(hy), r: 6, opacity: 0.8 }, { fill: 'b' }),
  ];
}

const DRAW: Record<Motif, (ctx: Ctx) => ArtNode[]> = {
  network,
  matrix,
  scatter,
  windows,
  bento,
  controls,
  bezier,
  rings,
  lattice,
  timeline,
  orbits,
  blueprint,
};

// ── The cover ─────────────────────────────────────────────────

export interface CoverInput {
  slug: string;
  tags: readonly Tag[];
}

export function coverArt({ slug, tags }: CoverInput): Cover {
  const tag = tags[0] ?? TAGS[0];
  const accent = tags[1] ?? tag;
  const seed = hashString(slug);
  const r = random(seed);
  const motif = r.pick(MOTIFS[tag]);
  const swap = r.chance(0.5);
  const id = `cv${seed.toString(36)}`;
  const ids: Ids = { bg: `${id}k`, a: `${id}a`, b: `${id}b`, c: `${id}c`, line: `${id}l` };
  const url = (x: string) => `url(#${x})`;

  // Light from one corner, two more soft glows: placed by the seed.
  const flip = r.chance(0.5);
  const glow = (gid: string, cx: number, cy: number, rad: number) =>
    node('circle', { cx: n(cx), cy: n(cy), r: n(rad), fill: url(gid) });
  const radial = (gid: string, role: Role) =>
    node(
      'radialGradient',
      { id: gid },
      {
        kids: [
          node('stop', { offset: 0, stopOpacity: 0.85 }, { stop: role }),
          node('stop', { offset: 1, stopOpacity: 0 }, { stop: role }),
        ],
      },
    );
  const angle = r.range(0, Math.PI * 2);
  const defs = node(
    'defs',
    {},
    {
      kids: [
        node(
          'linearGradient',
          { id: ids.bg, x2: 1, y2: 1 },
          {
            kids: [
              node('stop', { offset: 0 }, { stop: 'bg1' }),
              node('stop', { offset: 1 }, { stop: 'bg2' }),
            ],
          },
        ),
        radial(ids.a, 'a'),
        radial(ids.b, 'b'),
        radial(ids.c, 'c'),
        node(
          'linearGradient',
          {
            id: ids.line,
            x1: n1(0.5 - Math.cos(angle) / 2),
            y1: n1(0.5 - Math.sin(angle) / 2),
            x2: n1(0.5 + Math.cos(angle) / 2),
            y2: n1(0.5 + Math.sin(angle) / 2),
          },
          {
            kids: [
              node('stop', { offset: 0 }, { stop: 'a' }),
              node('stop', { offset: 1 }, { stop: 'b' }),
            ],
          },
        ),
      ],
    },
  );

  const ax = flip ? r.range(250, 310) : r.range(10, 70);
  const nodes: ArtNode[] = [
    defs,
    node('rect', { width: COVER_W, height: COVER_H, fill: url(ids.bg) }),
    node(
      'g',
      { opacity: 0.75 },
      {
        part: 'glow',
        kids: [
          glow(ids.a, ax, r.range(0, 60), r.range(130, 170)),
          glow(ids.b, 320 - ax + r.range(-30, 30), r.range(120, 180), r.range(120, 160)),
          glow(ids.c, r.range(110, 210), r.range(50, 130), r.range(60, 90)),
        ],
      },
    ),
    node('g', {}, { kids: DRAW[motif]({ r, ids, url }) }),
  ];
  return { tag, accent, motif, swap, id, nodes };
}
