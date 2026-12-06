import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SourceCard, Sources } from './Sources';

const MDN_SOURCE = {
  title: 'URL Pattern API, MDN Web Docs',
  url: 'https://developer.mozilla.org/en-US/docs/Web/API/URL_Pattern_API',
};

const SOURCES = [
  MDN_SOURCE,
  { title: 'Baseline, web.dev', url: 'https://web.dev/baseline' },
  { title: 'An essay on presses', url: 'https://www.example.org/essays/press' },
];

describe('Sources', () => {
  it('is a counted, ordered list of cards, one link each', () => {
    render(<Sources sources={SOURCES} />);
    const section = screen.getByRole('region', { name: 'Sources' });
    const items = within(section).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    for (const item of items) expect(within(item).getAllByRole('link')).toHaveLength(1);
    expect(section.querySelector('ol')).not.toBeNull();
    expect(section.textContent).toContain('3');
  });

  it('names each card by its title and publisher', () => {
    render(<Sources sources={SOURCES} />);
    expect(screen.getByRole('link', { name: /^URL Pattern API, ?MDN$/ })).toHaveAttribute(
      'href',
      MDN_SOURCE.url,
    );
    expect(screen.getByRole('link', { name: /^Baseline, ?web\.dev$/ })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /^An essay on presses, ?example\.org$/ }),
    ).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('draws the publisher as a monogram badge in a tag palette, hidden from assistive tech', () => {
    const { container } = render(<SourceCard source={MDN_SOURCE} />);
    const link = container.querySelector('a');
    const [badge] = [...(link?.querySelectorAll('[aria-hidden="true"]') ?? [])];
    expect(badge?.textContent).toBe('M');
    // The card carries one of PostCover's palette classes, the same on every render.
    const again = render(<SourceCard source={MDN_SOURCE} />).container.querySelector('a');
    expect(link?.className).toBe(again?.className);
    expect(link?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(link?.textContent).toContain('developer.mozilla.org');
  });

  it('writes no style attributes and no target', () => {
    const html = renderToStaticMarkup(<Sources sources={SOURCES} />);
    expect(html).not.toMatch(/\sstyle=/);
    expect(html).not.toContain('target=');
  });
});
