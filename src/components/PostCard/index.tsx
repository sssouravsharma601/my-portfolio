import type { ReactNode } from 'react';
import { formatDate, postPath, type PostTeaser } from '../../blog/schema';
import CoverSvg from '../PostCover/CoverSvg';
import type { Cover } from '../PostCover/types';
import styles from './PostCard.module.css';

interface Props {
  post: PostTeaser & { readingMinutes?: number };
  /** The post's generated cover (PostCover/art.ts); without one, the card is text only. */
  art?: Cover;
  /** The title's heading level where the card sits. */
  heading: 'h2' | 'h3';
  /** The newest post at the top of the list: a large cover beside the text. */
  featured?: boolean;
  /** Under the text: the tag links, on the blog's own pages. */
  footer?: ReactNode;
  className?: string;
}

/**
 * A post as a card: its generated cover, then date, title and description.
 * The whole card opens the post; the footer (tag links) stays clickable.
 * Used by the blog list and by the home page's latest posts.
 */
export default function PostCard({
  post,
  art,
  heading: Heading,
  featured,
  footer,
  className,
}: Props) {
  return (
    <li
      className={[styles.card, featured && styles.featured, className].filter(Boolean).join(' ')}
      data-spot
    >
      {art && (
        <div className={styles.art}>
          <CoverSvg art={art} className={styles.cover} />
        </div>
      )}
      <div className={styles.body}>
        <p className={`label ${styles.meta}`}>
          {featured && (
            <>
              <span className={styles.latest}>Latest</span>
              <span aria-hidden="true"> · </span>
            </>
          )}
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.readingMinutes ? (
            <>
              <span aria-hidden="true"> · </span>
              <span>{post.readingMinutes} min read</span>
            </>
          ) : null}
        </p>
        <Heading className={styles.title}>
          <a href={postPath(post.slug)} className={styles.link}>
            {post.title}
          </a>
        </Heading>
        <p className={styles.text}>{post.description}</p>
        {footer}
      </div>
    </li>
  );
}
