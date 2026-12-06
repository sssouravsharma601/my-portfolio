import type { ReactNode } from 'react';
import { blogSite } from '../../blog/site';
import { BLOG_PATH, FEED_PATH } from '../../blog/schema';
import { profile } from '../../data/profile';
import { useNow } from '../../hooks/useNow';
import { Article, ArrowUpRight, GitHub, Rss } from '../Icons';
import styles from './Footer.module.css';

const SOURCE_URL = 'https://github.com/sssouravsharma601/my-portfolio';

interface LinkProps {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  /** Tints the icon on hover. */
  tone: 'blog' | 'rss' | 'code';
  external?: boolean;
  type?: string;
}

/** A small icon + label link; the pill shows on hover. */
function FooterLink({ href, icon, children, tone, external, type }: LinkProps) {
  return (
    <a
      className={styles.link}
      href={href}
      type={type}
      data-tone={tone}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      <span className={styles.icon}>{icon}</span>
      <span>{children}</span>
      {external && (
        <>
          <ArrowUpRight size={12} className={styles.out} />
          <span className="visually-hidden"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

export default function Footer() {
  const year = useNow().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`page ${styles.inner}`}>
        <div className={styles.row}>
          <p>
            © {year} {profile.name}
          </p>
          {blogSite.publishing && (
            <ul className={styles.links}>
              <li>
                <FooterLink href={BLOG_PATH} icon={<Article size={15} />} tone="blog">
                  Blog
                </FooterLink>
              </li>
              <li>
                <FooterLink
                  href={FEED_PATH}
                  type="application/rss+xml"
                  icon={<Rss size={15} />}
                  tone="rss"
                >
                  RSS
                </FooterLink>
              </li>
            </ul>
          )}
          <p className={styles.colophon}>
            <span>Set in Inter. Built with React and Vite.</span>
            <FooterLink href={SOURCE_URL} icon={<GitHub size={14} />} tone="code" external>
              Source
            </FooterLink>
          </p>
        </div>
      </div>
    </footer>
  );
}
