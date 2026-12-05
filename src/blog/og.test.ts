import { describe, expect, it } from 'vitest';
import { coverSvg, fitTitle, ogSvg, textWidth, wrap } from './og';

const post = {
  slug: 'what-trusted-types-stop',
  title: "Trusted Types: what they stop, and what they don't",
  tags: ['Security', 'Web Platform'] as const,
  date: '2026-11-24',
};

/** The text of an SVG, tags removed, spaces collapsed. */
const textOf = (svg: string) => svg.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('share image', () => {
  it('is a 1200 × 630 SVG with the cover, the title and the byline', () => {
    const svg = ogSvg({ ...post, tags: [...post.tags] });
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="1200" height="630"/);
    expect(textOf(svg)).toContain('Trusted Types: what they stop, and what they don&#39;t');
    expect(textOf(svg)).toContain('Security · Web Platform');
    expect(textOf(svg)).toContain('Sourav Sharma · 24 November 2026');
    // Colours are written in: no classes, no CSS, nothing a rasteriser can't see.
    expect(svg).not.toMatch(/\s(class|style)=/);
    expect(svg).not.toContain('var(');
    expect(svg).toBe(ogSvg({ ...post, tags: [...post.tags] }));
  });

  it('escapes the title', () => {
    const svg = ogSvg({ ...post, tags: ['AI'], title: 'Tom & Jerry <b> "quoted"' });
    expect(textOf(svg)).toContain('Tom &amp; Jerry &lt;b&gt; &quot;quoted&quot;');
    expect(svg).not.toContain('<b>');
  });

  it('draws the same art as the page, in the light colours', () => {
    const svg = coverSvg(
      { slug: post.slug, tags: ['AI'] },
      { x: 0, y: 0, width: 320, height: 180 },
    );
    expect(svg).toContain('stop-color="#');
    expect(svg).toContain('preserveAspectRatio="xMidYMid slice"');
    expect(svg).not.toContain('className');
  });
});

describe('title layout', () => {
  it('measures text with Inter’s widths', () => {
    expect(textWidth('')).toBe(0);
    expect(textWidth('ii')).toBeLessThan(textWidth('mm'));
    expect(textWidth('ab', -0.02)).toBeCloseTo(textWidth('ab') - 0.04);
  });

  it('wraps by words and marks a cut with an ellipsis', () => {
    expect(wrap('one two three', 100, 3)).toEqual(['one two three']);
    expect(wrap('one two three', 3, 3)).toEqual(['one', 'two', 'three']);
    const cut = wrap('one two three four five', 3, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1]?.endsWith('…')).toBe(true);
  });

  it('sets a short title large and a long one smaller, never past four lines', () => {
    const short = fitTitle('A short title', 480, -0.022);
    const long = fitTitle(
      'A very long title that goes on and on about many different things for ninety chars',
      480,
      -0.022,
    );
    expect(short.size).toBeGreaterThan(long.size);
    expect(long.lines.length).toBeLessThanOrEqual(4);
    expect(long.lines.join(' ')).toContain('A very long title');
  });
});
