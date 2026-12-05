import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TAGS, type Tag } from '../../blog/schema';
import PostCover, { TagDot } from '.';
import { coverArt, hashString, MOTIFS, PALETTES, TAG_KEY } from './art';

const markup = (slug: string, tags: Tag[]) =>
  renderToStaticMarkup(<PostCover slug={slug} tags={tags} />);
const slugs = (count: number) => Array.from({ length: count }, (_, i) => `a-post-about-thing-${i}`);
const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

describe('coverArt', () => {
  it('is the same for the same post, every time', () => {
    const post = { slug: 'how-attention-replaced-recurrence', tags: ['AI', 'Research'] as Tag[] };
    expect(coverArt(post)).toEqual(coverArt({ ...post }));
    expect(markup(post.slug, post.tags)).toBe(markup(post.slug, post.tags));
    expect(hashString('abc')).toBe(hashString('abc'));
  });

  it('differs from post to post', () => {
    const all = slugs(30).map((s) => markup(s, ['Frontend']));
    expect(new Set(all).size).toBe(all.length);
    // Same slug, other tag: other motif family and palette.
    expect(markup('same-slug', ['AI'])).not.toBe(markup('same-slug', ['Security']));
  });

  it('gives every tag a motif family and uses all of it', () => {
    for (const tag of TAGS) {
      expect(MOTIFS[tag].length).toBeGreaterThan(0);
      expect(PALETTES[tag]).toBeDefined();
      const used = new Set(slugs(60).map((s) => coverArt({ slug: s, tags: [tag] }).motif));
      expect([...used].sort()).toEqual([...MOTIFS[tag]].sort());
    }
  });

  it('takes the motif and palette from the first tag and the accent from the second', () => {
    const art = coverArt({ slug: 'x', tags: ['Security', 'AI'] });
    expect(art.tag).toBe('Security');
    expect(art.accent).toBe('AI');
    expect(MOTIFS.Security).toContain(art.motif);
    expect(coverArt({ slug: 'x', tags: ['History'] }).accent).toBe('History');
  });
});

describe('PostCover', () => {
  it('is decorative inline SVG with no style attributes', () => {
    for (const tag of TAGS) {
      for (const slug of slugs(12)) {
        const svg = markup(slug, [tag, tag === 'AI' ? 'Security' : 'AI']);
        expect(svg).toMatch(/^<svg [^>]*aria-hidden="true"[^>]*focusable="false"/);
        expect(svg).not.toMatch(/\sstyle=/);
        expect(svg).not.toMatch(/<(script|foreignObject|image|use)\b/);
        expect(svg).not.toContain('NaN');
        expect(svg).not.toContain('undefined');
      }
    }
  });

  it('keeps its ids to itself, so many covers can share a page', () => {
    const seen = new Set<string>();
    for (const slug of slugs(40)) {
      const svg = markup(slug, ['AI']);
      const own = ids(svg);
      const prefix = coverArt({ slug, tags: ['AI'] }).id;
      expect(own.length).toBeGreaterThan(0);
      expect(new Set(own).size).toBe(own.length);
      for (const id of own) {
        expect(id.startsWith(prefix)).toBe(true);
        expect(seen.has(id ?? '')).toBe(false);
        seen.add(id ?? '');
      }
      // Every reference points at an id in the same cover.
      for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(own).toContain(ref);
    }
  });

  it('stays small: under 4 KB of markup, with room for longer class names', () => {
    for (const tag of TAGS) {
      for (const slug of slugs(25)) {
        expect(markup(slug, [tag, 'Web Platform']).length).toBeLessThan(3900);
      }
    }
  });

  it('draws a dot in the tag colour for chips', () => {
    const dot = renderToStaticMarkup(<TagDot tag="Security" />);
    expect(dot).toMatch(/^<span [^>]*aria-hidden="true"/);
    expect(dot).not.toMatch(/\sstyle=/);
  });
});

describe('palettes', () => {
  const css = readFileSync(resolve(__dirname, 'PostCover.module.css'), 'utf8');
  const block = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect(start, `${selector} in PostCover.module.css`).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf('}', start));
  };

  it('keeps the light theme in the stylesheet in step with the share image', () => {
    for (const tag of TAGS) {
      const key = TAG_KEY[tag];
      const p = PALETTES[tag];
      const light = block(`.${key}`);
      expect(light).toContain(`--cv-1: ${p.a};`);
      expect(light).toContain(`--cv-2: ${p.b};`);
      expect(light).toContain(`--cv-c: ${p.c};`);
      expect(light).toContain(`--cv-bg1: ${p.bg1};`);
      expect(light).toContain(`--cv-bg2: ${p.bg2};`);
      expect(block(`.x-${key}`)).toContain(`--cv-c: ${p.a};`);
      // And every tag has its dark theme.
      expect(block(`:root[data-theme="dark"] .${key}`)).toContain('--cv-bg1:');
      expect(block(`:root[data-theme="dark"] .x-${key}`)).toContain('--cv-c:');
    }
  });
});
