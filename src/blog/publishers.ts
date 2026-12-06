/**
 * Who published a source, read from its URL: a readable name for the source
 * cards at the end of a post, a one-letter monogram and a palette for its
 * badge. Build time only, and pure: the same URL always gives the same card.
 *
 * No favicons: the CSP allows no third-party requests, so a publisher is
 * drawn, not fetched.
 */
import { TAGS, type Tag } from './schema';
import { hashString } from '../components/PostCover/art';

/** Hostnames (without "www.", unless the site needs it) → the name a reader knows. */
export const PUBLISHERS: Readonly<Record<string, string>> = {
  'developer.chrome.com': 'Chrome for Developers',
  'web.dev': 'web.dev',
  'developer.mozilla.org': 'MDN',
  'arxiv.org': 'arXiv',
  'en.wikipedia.org': 'Wikipedia',
  'wikipedia.org': 'Wikipedia',
  'github.com': 'GitHub',
  'github.blog': 'GitHub Blog',
  'openai.com': 'OpenAI',
  'anthropic.com': 'Anthropic',
  'blog.google': 'Google',
  'deepmind.google': 'Google DeepMind',
  'webkit.org': 'WebKit',
  'hacks.mozilla.org': 'Mozilla',
  'blog.mozilla.org': 'Mozilla',
  'mozilla.org': 'Mozilla',
  'react.dev': 'React',
  'nodejs.org': 'Node.js',
  'nvd.nist.gov': 'NVD',
  'cisa.gov': 'CISA',
  'cve.org': 'CVE',
  'huggingface.co': 'Hugging Face',
  'mistral.ai': 'Mistral AI',
  'ai.meta.com': 'Meta AI',
  'security.googleblog.com': 'Google Security Blog',
  'msrc.microsoft.com': 'Microsoft Security',
  'w3.org': 'W3C',
  'whatwg.org': 'WHATWG',
  'caniuse.com': 'Can I use',
  'v8.dev': 'V8',
  'chromestatus.com': 'Chrome Platform Status',
  'computerhistory.org': 'Computer History Museum',
};

export interface Publisher {
  /** "Chrome for Developers"; for an unknown site, its hostname. */
  name: string;
  /** "developer.chrome.com": the hostname without "www.". */
  host: string;
}

/**
 * The publisher of a URL: the exact hostname first, then without "www.",
 * then each parent domain ("de.wikipedia.org" → "wikipedia.org"); otherwise
 * the hostname itself.
 */
export function publisherOf(url: string): Publisher {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return { name: url, host: '' };
  }
  const host = hostname.replace(/^www\./, '');
  const parts = host.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    const name = PUBLISHERS[parts.slice(i).join('.')];
    if (name) return { name, host };
  }
  return { name: host, host };
}

/** The badge's letter: the publisher's first letter or digit, upper case. */
export function monogram(name: string): string {
  const first = /[\p{L}\p{N}]/u.exec(name)?.[0] ?? '·';
  return first.toLocaleUpperCase('en');
}

/**
 * The badge's palette: one of the blog's tag palettes (PostCover), picked by
 * the publisher's name, so a publisher has the same colour on every post.
 */
export function badgeTag(name: string): Tag {
  return TAGS[hashString(name.toLowerCase()) % TAGS.length] ?? 'AI';
}

const squash = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * A source's title without the publisher the post's author appended to it
 * ("URL Pattern API, MDN Web Docs" → "URL Pattern API"), since the card shows
 * the publisher on its own line. Only a trailing ", …" that names the
 * publisher goes; anything else is kept as written.
 */
export function displayTitle(title: string, publisher: Publisher): string {
  const at = title.lastIndexOf(', ');
  if (at < 0) return title;
  const head = title.slice(0, at).trim();
  const tail = squash(title.slice(at + 2));
  const names = [squash(publisher.name), squash(publisher.host)].filter((n) => n.length >= 2);
  const firstWord = squash(publisher.name.split(/\s+/)[0] ?? '');
  const named =
    names.some((n) => tail.includes(n) || n.startsWith(tail)) ||
    (firstWord.length >= 3 && tail.startsWith(firstWord));
  return named && tail.length >= 2 && head.length >= 8 ? head : title;
}
