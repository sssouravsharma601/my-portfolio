/**
 * The shape of a generated cover (./art.ts) and the few constants its
 * renderer needs. Kept apart from the generator so the browser bundle can
 * draw a cover that was generated at build time without shipping the
 * generator itself.
 */
import type { Tag } from '../../blog/schema';

export const COVER_W = 320;
export const COVER_H = 180;

/** What a painted element is filled or stroked with. */
export type Role = 'a' | 'b' | 'c' | 'ink' | 'glass' | 'paper' | 'edge' | 'bg1' | 'bg2';

export interface ArtNode {
  /** SVG element name. */
  el: string;
  /** Attributes, React-style names (strokeWidth, stopColor …). */
  at: Record<string, string | number>;
  fill?: Role;
  stroke?: Role;
  /** For <stop>: its colour. */
  stop?: Role;
  /** A part whose opacity the theme sets (background glows, tinted blocks). */
  part?: 'glow' | 'tint';
  kids?: ArtNode[];
}

export type Motif =
  | 'network'
  | 'matrix'
  | 'scatter'
  | 'windows'
  | 'bento'
  | 'controls'
  | 'bezier'
  | 'rings'
  | 'lattice'
  | 'timeline'
  | 'orbits'
  | 'blueprint';

/** Short, stable keys for the palettes (CSS classes, share-image colours). */
export const TAG_KEY: Record<Tag, string> = {
  AI: 'ai',
  Research: 'research',
  Frontend: 'frontend',
  'Web Platform': 'web',
  Security: 'security',
  History: 'history',
  Future: 'future',
  Inventions: 'inventions',
};

export interface Cover {
  /** The tag that sets the motif and the palette: the post's first. */
  tag: Tag;
  /** The tag whose hue is the third colour: the post's second, if any. */
  accent: Tag;
  motif: Motif;
  /** Whether the tag's two hues trade places (half the covers). */
  swap: boolean;
  /** Prefix of every id in the art. */
  id: string;
  /** The art, 320 × 180, without the <svg> element. */
  nodes: ArtNode[];
}
