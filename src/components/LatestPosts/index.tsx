import { BLOG_PATH, type LatestCovers, type PostTeaser } from '../../blog/schema';
import { ArrowRight } from '../Icons';
import PostCard from '../PostCard';
import Section from '../Section';
import styles from './LatestPosts.module.css';

interface Props {
  posts: PostTeaser[];
  /** Their covers, generated at build time, by slug. */
  covers: LatestCovers;
}

/** The newest posts, near the end of the home page. Nothing at all when there are none. */
export default function LatestPosts({ posts, covers }: Props) {
  if (posts.length === 0) return null;
  return (
    <Section id="blog" title="Latest from the blog">
      <ul className={styles.grid}>
        {posts.map((p) => (
          <PostCard key={p.slug} post={p} art={covers[p.slug]} heading="h3" className="reveal" />
        ))}
      </ul>
      <p className={styles.more}>
        <a className="go-link" href={BLOG_PATH}>
          <span>All posts</span>
          <ArrowRight size={15} />
        </a>
      </p>
    </Section>
  );
}
