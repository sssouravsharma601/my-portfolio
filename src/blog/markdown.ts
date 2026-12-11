/**
 * Markdown → HTML for blog posts. Build time only: nothing here reaches the
 * browser bundle.
 *
 * Raw HTML is never passed through (`html: false` escapes it, and the content
 * check rejects it before that), bare URLs are not turned into links, images
 * are switched off (the CSP only allows same-origin images), and no element
 * gets a style attribute (the CSP would block it), so table alignment becomes
 * a class instead.
 *
 * A link to another site ends in a small arrow (an inline SVG, hidden from
 * assistive technology) that is kept on the same line as the link's last word.
 */
import MarkdownIt, { type StateCore, type Token } from 'markdown-it';
import { isExternal, isOffsite } from './schema';

/** Ids the page itself uses; a heading never takes one of these. */
const RESERVED_IDS = ['top', 'main', 'root', 'post-title', 'sources', 'palette-list'];

export function slugify(text: string): string {
  return (
    text
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64)
      .replace(/-+$/, '') || 'section'
  );
}

/**
 * An attribute as a string. markdown-it 15 types attribute values as
 * `string | number`; the parser only ever stores strings.
 */
const attr = (token: Token, name: string): string => String(token.attrGet(name) ?? '');

const inlineText = (token: Token | undefined): string =>
  (token?.children ?? [])
    .filter((c) => c.type === 'text' || c.type === 'code_inline')
    .map((c) => c.content)
    .join('');

function walk(tokens: Token[], visit: (t: Token) => void): void {
  for (const t of tokens) {
    visit(t);
    if (t.children) walk(t.children, visit);
  }
}

function create() {
  const md = new MarkdownIt({ html: false, linkify: false, typographer: true });
  md.disable(['image']);

  md.core.ruler.push('blog_headings_and_attrs', (state) => {
    const used = new Set(RESERVED_IDS);
    const tokens = state.tokens;
    tokens.forEach((t, i) => {
      if (t.type === 'heading_open') {
        // The post title is the page's only h1; a "# Heading" in the body becomes an h2.
        if (t.tag === 'h1') {
          t.tag = 'h2';
          const close = tokens.slice(i).find((c) => c.type === 'heading_close');
          if (close) close.tag = 'h2';
        }
        const base = slugify(inlineText(tokens[i + 1]));
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        t.attrSet('id', id);
      }
    });
    walk(tokens, (t) => {
      if (!t.attrs) return;
      const style = t.attrGet('style');
      if (style === null) return;
      t.attrs = t.attrs.filter(([name]) => name !== 'style');
      const align = /text-align:\s*(left|center|right)/.exec(String(style))?.[1];
      if (align) t.attrJoin('class', `align-${align}`);
    });
  });

  md.core.ruler.push('blog_offsite_links', (state) => {
    for (const block of state.tokens) {
      if (block.type === 'inline' && block.children) markOffsite(state, block.children);
    }
  });

  const renderLink = md.renderer.rules['link_open'];
  md.renderer.rules['link_open'] = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    if (token && isExternal(attr(token, 'href'))) {
      token.attrSet('rel', 'noopener noreferrer');
    }
    return renderLink
      ? renderLink(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
  };

  return md;
}

/** The "leaves the site" arrow; sized and coloured by the page's CSS. */
export const OFFSITE_ICON =
  '<svg class="ext-icon" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 8.5 8.5 3.5M4.75 3.5H8.5v3.75"/></svg>';

/** A last word longer than this keeps only its end on the arrow's line, so it can still wrap. */
const TAIL_MAX = 16;
const TAIL_KEEP = 8;

/**
 * Marks each link to another site (class "external") and appends the arrow.
 * The arrow and the end of the link's text sit in one `white-space: nowrap`
 * span, so a line never starts with a lone arrow. Inline formatting is kept:
 * the span goes inside the innermost element that holds the last word.
 */
function markOffsite(state: StateCore, children: Token[]): void {
  const html = (content: string): Token => {
    const t = new state.Token('html_inline', '', 0);
    t.content = content;
    return t;
  };
  const text = (content: string): Token => {
    const t = new state.Token('text', '', 0);
    t.content = content;
    return t;
  };

  for (let i = 0; i < children.length; i++) {
    const open = children[i];
    if (open?.type !== 'link_open' || !isOffsite(attr(open, 'href'))) continue;
    open.attrJoin('class', 'external');
    let close = i + 1;
    while (close < children.length && children[close]?.type !== 'link_close') close++;

    // The last piece of text, looking past closing tags (</em>, </strong>)
    // and the empty text a used-up delimiter leaves behind.
    let k = close - 1;
    const skip = (t?: Token) =>
      !!t && (t.type.endsWith('_close') || (t.type === 'text' && t.content === ''));
    while (k > i && skip(children[k])) k--;
    const last = children[k];

    let replacement: Token[] | undefined;
    if (k > i && last?.type === 'text') {
      const chars = Array.from(last.content);
      let start = chars.length;
      while (start > 0 && !/\s/.test(chars[start - 1] ?? '')) start--;
      if (start < chars.length) {
        if (chars.length - start > TAIL_MAX) start = chars.length - TAIL_KEEP;
        const head = chars.slice(0, start).join('');
        replacement = [
          ...(head ? [text(head)] : []),
          html('<span class="ext-tail">'),
          text(chars.slice(start).join('')),
          html(`${OFFSITE_ICON}</span>`),
        ];
      }
    } else if (k > i && last?.type === 'code_inline') {
      replacement = [html('<span class="ext-tail">'), last, html(`${OFFSITE_ICON}</span>`)];
    }

    if (replacement) {
      children.splice(k, 1, ...replacement);
      i = close + replacement.length - 1;
    } else {
      // Nothing to hold on to (an empty link, a trailing space): the arrow alone.
      children.splice(close, 0, html(OFFSITE_ICON));
      i = close + 1;
    }
  }
}

const md = create();

export function renderMarkdown(source: string): string {
  return md.render(source);
}

/** Every link target in the body, as markdown-it resolves them (inline and reference links). */
export function linkTargets(source: string): string[] {
  const hrefs: string[] = [];
  walk(md.parse(source, {}), (t) => {
    if (t.type === 'link_open') hrefs.push(attr(t, 'href'));
  });
  return hrefs;
}

/** The words a reader reads: text and code, not link targets or Markdown syntax. */
export function countWords(source: string): number {
  let text = '';
  walk(md.parse(source, {}), (t) => {
    if (t.type === 'text' || t.type === 'code_inline') text += ` ${t.content}`;
    else if (t.type === 'fence' || t.type === 'code_block') text += ` ${t.content}`;
    else if (t.type === 'softbreak' || t.type === 'hardbreak') text += ' ';
  });
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
