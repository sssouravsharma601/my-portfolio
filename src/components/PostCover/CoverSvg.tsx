import { createElement, type ReactNode } from 'react';
import type { Tag } from '../../blog/schema';
import { COVER_H, COVER_W, TAG_KEY, type ArtNode, type Cover } from './types';
import styles from './PostCover.module.css';

const cls = (...names: (string | false | undefined)[]): string | undefined =>
  names.filter(Boolean).join(' ') || undefined;

function draw(item: ArtNode, key: number): ReactNode {
  return createElement(
    item.el,
    {
      key,
      ...item.at,
      className: cls(
        item.fill && styles[`fill-${item.fill}`],
        item.stroke && styles[`stroke-${item.stroke}`],
        item.stop && styles[`stop-${item.stop}`],
        item.part && styles[item.part],
      ),
    },
    item.kids?.map(draw),
  );
}

/**
 * Draws a generated cover (./art.ts): decorative inline SVG that fills its
 * box (cropping, never stretching) and follows the theme through CSS classes.
 * Only draws; the home page gets its covers generated at build time.
 */
export default function CoverSvg({ art, className }: { art: Cover; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${COVER_W} ${COVER_H}`}
      preserveAspectRatio="xMidYMid slice"
      className={cls(
        styles.cover,
        styles[TAG_KEY[art.tag]],
        art.swap && styles.swap,
        art.accent !== art.tag && styles[`x-${TAG_KEY[art.accent]}`],
        className,
      )}
      data-motif={art.motif}
      aria-hidden="true"
      focusable="false"
    >
      {art.nodes.map(draw)}
    </svg>
  );
}

/** A small dot in a tag's main hue, for tag chips. */
export function TagDot({ tag }: { tag: Tag }) {
  return <span className={cls(styles.dot, styles[TAG_KEY[tag]])} aria-hidden="true" />;
}
