import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import LatestPosts from '.';
import type { PostTeaser } from '../../blog/schema';
import { coverArt } from '../PostCover/art';

const post = (n: number): PostTeaser => ({
  slug: `post-${n}`,
  title: `Post number ${n}`,
  description: `What post ${n} is about, in a sentence or two.`,
  date: `2026-11-0${n}`,
  tags: ['Frontend'],
});

const covers = Object.fromEntries(
  [1, 2, 3].map((n) => [`post-${n}`, coverArt({ slug: `post-${n}`, tags: ['Frontend'] })]),
);

describe('LatestPosts', () => {
  it('renders nothing without posts', () => {
    const { container } = render(<LatestPosts posts={[]} covers={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('links to each post and to the list', () => {
    render(<LatestPosts posts={[post(3), post(2), post(1)]} covers={covers} />);
    const section = screen.getByRole('region', { name: 'Latest from the blog' });
    const links = within(section).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/blog/post-3/',
      '/blog/post-2/',
      '/blog/post-1/',
      '/blog/',
    ]);
    expect(within(section).getByText('3 November 2026')).toHaveAttribute('datetime', '2026-11-03');
  });

  it('gives each post its own generated cover', () => {
    const { container } = render(
      <LatestPosts posts={[post(3), post(2), post(1)]} covers={covers} />,
    );
    const svgs = [...container.querySelectorAll('li svg[aria-hidden="true"]')];
    expect(svgs).toHaveLength(3);
    expect(new Set(svgs.map((c) => c.innerHTML)).size).toBe(3);
  });
});
