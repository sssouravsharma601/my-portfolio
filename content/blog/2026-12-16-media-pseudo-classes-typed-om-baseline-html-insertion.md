---
title: "Media pseudo-classes and CSS Typed OM reach Baseline; safer HTML insertion lands in Chrome"
description: "November roundup: media state pseudo-classes and CSS Typed OM reach Baseline Newly available, and Chrome 157 adds sanitising HTML insertion methods."
date: 2026-12-16
tags: [Frontend, Web Platform, Security]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: ":playing CSS pseudo-class, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/:playing
  - title: ":buffering CSS pseudo-class, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/:buffering
  - title: CSS Typed Object Model API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/CSS_Typed_OM_API
  - title: "Element: appendHTML() method, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Element/appendHTML
aiAssisted: true
---

web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026), published on 14 December 2026, covers what landed in Chrome 157 and 158 and Firefox 160 and 161 during the month. This post picks three items relevant to day-to-day frontend work: two features reaching Baseline Newly available, and a family of HTML insertion methods that sanitise by default.

## What happened

**Media element pseudo-classes.** web.dev says Chrome 158 adds `:playing`, `:paused`, `:seeking`, `:buffering`, `:stalled`, `:muted` and `:volume-locked`. They match audio and video elements by playback and volume state, so you can style custom media indicators in CSS without JavaScript event listeners toggling classes. With Chrome joining Firefox and Safari, web.dev says they are now Baseline Newly available, and MDN's pages for `:playing` and `:buffering` carry the same Baseline 2026 label, "since November 2026".

MDN adds useful semantics. An element counts as playing if it is playing the resource, or has temporarily stopped for reasons other than user intent, such as buffering or stalling. So when `:buffering` matches, `:playing` matches too.

**CSS Typed Object Model.** web.dev says Firefox 161 adds the API and the numeric factory functions such as `CSS.px()` and `CSS.em()`, which with Chrome and Safari makes them Baseline Newly available. The API exposes CSS values as typed JavaScript objects through `computedStyleMap()` and `attributeStyleMap`, instead of strings. MDN says this avoids string building and parsing and can be faster than working through `HTMLElement.style`. web.dev adds a caveat: the colour value interfaces, such as `CSSColorValue` and `CSSRGB`, are not yet supported in any browser.

**Sanitising insertion methods.** web.dev says Chrome 157 adds `beforeHTML()`, `afterHTML()`, `appendHTML()`, `prependHTML()` and `replaceWithHTML()` on Element. It describes them as sanitising markup by default and replacing `insertAdjacentHTML()`. It also lists streaming variants, `streamHTML()` and `streamAppendHTML()`, which return a writable stream, plus a `runScripts` option for `setHTMLUnsafe()` and Trusted Types support through `createParserOptions`.

## Why it matters technically

The first two are straightforward quality-of-life gains. The pseudo-classes remove a category of glue code, and a typed API reduces string building and parsing for style changes. Both are newly Baseline, which MDN says means they may not work in older devices or browsers, so check your own browser support targets before dropping fallbacks.

The insertion methods matter for security. MDN describes `appendHTML()` as an XSS-safe way to parse and sanitise a string using the HTML Sanitizer API before inserting it. If you omit the options, the default sanitiser configuration applies, and you can pass a custom Sanitizer or configuration. MDN says to use it instead of `appendHTMLUnsafe()` unless you specifically need unsafe elements and attributes. It also notes that it does nothing on a script element, and for template elements it inserts into the template contents.

MDN currently marks the method as experimental and not Baseline, and web.dev's support tables, as of 14 December, show Chrome only. web.dev also warns that its compatibility data may lag very recent releases, so check current support before relying on these.

## What this means for frontend engineers

For the pseudo-classes and Typed OM, adopt them where your support policy allows, starting with custom media controls. Keep `:playing` semantics in mind, because a buffering video still matches it.

For HTML insertion, the practical suggestion from this post is to audit existing `innerHTML` and `insertAdjacentHTML` calls that handle untrusted strings and note which could move to the sanitising methods as support widens. In the meantime, feature-detect before use and keep your current sanitiser as the fallback, since web.dev's tables list only Chrome for them. Suggestion: treat sanitising as one layer of defence, alongside your existing Content Security Policy and Trusted Types usage, not a replacement for them.

## Closing

web.dev and MDN both label the media pseudo-classes and Typed OM as Baseline Newly available, though the Typed OM colour interfaces are still unsupported everywhere. Sanitising insertion is worth learning now and, per the support data above, shipping only behind feature detection.
