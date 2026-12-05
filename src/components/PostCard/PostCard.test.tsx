import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PostCard from '.';
import type { PostTeaser } from '../../blog/schema';
import { coverArt } from '../PostCover/art';

const post: PostTeaser & { readingMinutes: number } = {
  slug: 'a-post',
  title: 'A post about something',
  description: 'What the post is about, in a sentence or two for the card.',
  date: '2026-11-20',
  tags: ['Security', 'AI'],
  readingMinutes: 4,
};

const renderCard = (props: Partial<Parameters<typeof PostCard>[0]> = {}) =>
  render(
    <ul>
      <PostCard post={post} art={coverArt(post)} heading="h2" {...props} />
    </ul>,
  );

describe('PostCard', () => {
  it('shows the cover, the date, the reading time, the title link and the description', () => {
    const { container } = renderCard();
    const link = screen.getByRole('link', { name: 'A post about something' });
    expect(link).toHaveAttribute('href', '/blog/a-post/');
    expect(screen.getByRole('heading', { level: 2 })).toContainElement(link);
    expect(screen.getByText('20 November 2026')).toHaveAttribute('datetime', '2026-11-20');
    expect(screen.getByText('4 min read')).toBeInTheDocument();
    expect(screen.getByText(post.description)).toBeInTheDocument();
    const cover = container.querySelector('svg');
    expect(cover).toHaveAttribute('aria-hidden', 'true');
    expect(cover).toHaveAttribute('focusable', 'false');
    expect(container.innerHTML).not.toMatch(/\sstyle=/);
    expect(screen.queryByText('Latest')).toBeNull();
  });

  it('marks the featured post as the latest', () => {
    renderCard({ featured: true });
    expect(screen.getByText('Latest')).toBeInTheDocument();
  });

  it('leaves out the reading time when it is not known, and renders a footer', () => {
    const teaser: PostTeaser = { ...post };
    delete (teaser as Partial<typeof post>).readingMinutes;
    render(
      <ul>
        <PostCard post={teaser} art={coverArt(teaser)} heading="h3" footer={<p>Footer here</p>} />
      </ul>,
    );
    expect(screen.queryByText(/min read/)).toBeNull();
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(screen.getByText('Footer here')).toBeInTheDocument();
  });
});
