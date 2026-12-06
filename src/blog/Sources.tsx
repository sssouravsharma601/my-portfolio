/**
 * The sources at the end of a post, as cards: a drawn monogram for the
 * publisher, the title, who published it and where. Static markup, rendered
 * at build time; the whole card is one link.
 */
import { ArrowUpRight } from '../components/Icons';
import coverStyles from '../components/PostCover/PostCover.module.css';
import { TAG_KEY } from '../components/PostCover/types';
import { badgeTag, displayTitle, monogram, publisherOf } from './publishers';
import { isExternal, type Source } from './schema';
import styles from './Blog.module.css';

export function SourceCard({ source }: { source: Source }) {
  const publisher = publisherOf(source.url);
  const title = displayTitle(source.title, publisher);
  // The badge and the card's hover ring take one of the tag palettes.
  const palette = coverStyles[TAG_KEY[badgeTag(publisher.name)]];
  return (
    <a
      className={`${styles.source} ${palette}`}
      href={source.url}
      rel={isExternal(source.url) ? 'noopener noreferrer' : undefined}
      data-spot
    >
      <span className={styles.badge} aria-hidden="true">
        {monogram(publisher.name)}
      </span>
      <span className={styles.sourceText}>
        <span className={styles.sourceTitle}>{title}</span>
        <span className={styles.sourceMeta}>
          {/* Named by its content, read as "Title, Publisher"; the host is only for the eye. */}
          <span className="visually-hidden">, </span>
          <span className={styles.publisher}>{publisher.name}</span>
          {publisher.host && publisher.host !== publisher.name ? (
            <span className={styles.sourceHost} aria-hidden="true">
              {publisher.host}
            </span>
          ) : null}
        </span>
      </span>
      <ArrowUpRight size={16} className={styles.sourceArrow} />
    </a>
  );
}

export function Sources({ sources }: { sources: Source[] }) {
  return (
    <section className={styles.sources} aria-labelledby="sources">
      <h2 id="sources" className={styles.sourcesTitle}>
        Sources
        <span className={styles.sourcesCount} aria-hidden="true">
          {sources.length}
        </span>
      </h2>
      <ol className={styles.sourceList}>
        {sources.map((s) => (
          <li key={s.url}>
            <SourceCard source={s} />
          </li>
        ))}
      </ol>
    </section>
  );
}
