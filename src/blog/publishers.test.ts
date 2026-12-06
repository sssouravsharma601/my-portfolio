import { describe, expect, it } from 'vitest';
import { badgeTag, displayTitle, monogram, PUBLISHERS, publisherOf } from './publishers';
import { isOffsite, TAGS } from './schema';

describe('publisherOf', () => {
  it('names well-known publishers by their hostname', () => {
    const name = (url: string) => publisherOf(url).name;
    expect(name('https://developer.chrome.com/blog/x')).toBe('Chrome for Developers');
    expect(name('https://web.dev/baseline')).toBe('web.dev');
    expect(name('https://developer.mozilla.org/en-US/docs/Web')).toBe('MDN');
    expect(name('https://arxiv.org/abs/1706.03762')).toBe('arXiv');
    expect(name('https://en.wikipedia.org/wiki/EBPF')).toBe('Wikipedia');
    expect(name('https://github.com/a/b')).toBe('GitHub');
    expect(name('https://github.blog/changelog/x')).toBe('GitHub Blog');
    expect(name('https://www.anthropic.com/news/x')).toBe('Anthropic');
    expect(name('https://deepmind.google/x')).toBe('Google DeepMind');
    expect(name('https://blog.google/x')).toBe('Google');
    expect(name('https://hacks.mozilla.org/x')).toBe('Mozilla');
    expect(name('https://www.cisa.gov/x')).toBe('CISA');
    expect(name('https://www.cve.org/x')).toBe('CVE');
    expect(name('https://www.w3.org/TR/gpc/')).toBe('W3C');
    expect(name('https://security.googleblog.com/x')).toBe('Google Security Blog');
    expect(name('https://computerhistory.org/x')).toBe('Computer History Museum');
  });

  it('falls back to a parent domain, then to the hostname without "www."', () => {
    expect(publisherOf('https://de.wikipedia.org/wiki/X')).toEqual({
      name: 'Wikipedia',
      host: 'de.wikipedia.org',
    });
    expect(publisherOf('https://www.Example.co.uk/a')).toEqual({
      name: 'example.co.uk',
      host: 'example.co.uk',
    });
    expect(publisherOf('not a url').host).toBe('');
  });

  it('keeps every mapped name short and readable', () => {
    for (const [host, name] of Object.entries(PUBLISHERS)) {
      expect(host).toBe(host.toLowerCase());
      expect(host.startsWith('www.')).toBe(false);
      expect(name.length).toBeLessThanOrEqual(24);
    }
  });
});

describe('monogram and badge colour', () => {
  it('takes the first letter or digit, upper case', () => {
    expect(monogram('arXiv')).toBe('A');
    expect(monogram('web.dev')).toBe('W');
    expect(monogram('V8')).toBe('V');
    expect(monogram('3blue1brown.com')).toBe('3');
    expect(monogram('')).toBe('·');
  });

  it('picks the same tag palette for a publisher every time', () => {
    const first = TAGS.map((t) => badgeTag(t));
    expect(TAGS.map((t) => badgeTag(t))).toEqual(first);
    expect(badgeTag('MDN')).toBe(badgeTag('mdn'));
    expect(TAGS).toContain(badgeTag('Chrome for Developers'));
    // Spread across the palettes, not all the same colour.
    const names = ['MDN', 'Chrome for Developers', 'Wikipedia', 'arXiv', 'OpenAI', 'web.dev'];
    expect(new Set(names.map(badgeTag)).size).toBeGreaterThan(3);
  });
});

describe('displayTitle', () => {
  const at = (url: string) => publisherOf(url);
  it('drops a trailing publisher the card already shows', () => {
    expect(
      displayTitle('URL Pattern API, MDN Web Docs', at('https://developer.mozilla.org/')),
    ).toBe('URL Pattern API');
    expect(
      displayTitle(
        'Shipping JPEG XL in Chrome, Chrome for Developers',
        at('https://developer.chrome.com/'),
      ),
    ).toBe('Shipping JPEG XL in Chrome');
    expect(
      displayTitle(
        'Attention Is All You Need, Vaswani et al., arXiv',
        at('https://arxiv.org/abs/1'),
      ),
    ).toBe('Attention Is All You Need, Vaswani et al.');
    expect(
      displayTitle(
        'Accelerating the transition, The Mozilla Blog',
        at('https://blog.mozilla.org/'),
      ),
    ).toBe('Accelerating the transition');
    expect(
      displayTitle('Deprecating fragments, GitHub Changelog', at('https://github.blog/')),
    ).toBe('Deprecating fragments');
    expect(displayTitle('Baseline, web.dev', at('https://web.dev/baseline'))).toBe('Baseline');
    // Too little would be left: kept whole.
    expect(displayTitle('CSS, MDN', at('https://developer.mozilla.org/'))).toBe('CSS, MDN');
  });

  it('keeps anything else as written', () => {
    expect(displayTitle('Apples, oranges and pears', at('https://example.com/'))).toBe(
      'Apples, oranges and pears',
    );
    expect(displayTitle('Release notes', at('https://developer.mozilla.org/'))).toBe(
      'Release notes',
    );
  });
});

describe('isOffsite', () => {
  it('is true only for http(s) pages on other hosts', () => {
    expect(isOffsite('https://example.com/')).toBe(true);
    expect(isOffsite('http://example.com/')).toBe(true);
    expect(isOffsite('https://souravsharma.in/blog/')).toBe(false);
    expect(isOffsite('https://www.souravsharma.in/')).toBe(false);
    expect(isOffsite('https://notsouravsharma.in/')).toBe(true);
    expect(isOffsite('/blog/')).toBe(false);
    expect(isOffsite('#top')).toBe(false);
    expect(isOffsite('mailto:a@example.com')).toBe(false);
  });
});
