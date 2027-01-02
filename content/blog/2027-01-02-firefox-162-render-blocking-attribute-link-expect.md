---
title: "Firefox 162 supports blocking=render on link, script and style elements"
description: "Firefox 162 lets you hold first render until a stylesheet, script or named element is ready. What MDN says about the blocking token and its defaults."
date: 2027-01-02
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 162 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/Firefox/Releases/162
  - title: "link element, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link
  - title: "script element, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script
  - title: "style element, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/style
aiAssisted: true
---

The `blocking="render"` attribute lets a page hold the first render until something is ready. The [Firefox 162 release notes for developers](https://developer.mozilla.org/en-US/Firefox/Releases/162) on MDN say it is now supported, and they give the release date as 8 December 2026.

## What happened

Per the release notes, the `blocking="render"` attribute of the `link`, `script` and `style` elements is now supported. They say this lets you block rendering of the page until the marked stylesheet has loaded or script has run, so the page does not first appear unstyled or incomplete. They add that you can also use `link rel="expect"` with `blocking="render"` to block rendering until a particular element in the document has been parsed.

## What MDN documents

MDN's page for the `link` element describes the `blocking` attribute as indicating that certain operations should be blocked until specific conditions are met, and says it must only be used when `rel` contains `expect` or `stylesheet`. With `rel="expect"`, operations are blocked until a specific DOM node has been parsed. With `rel="stylesheet"`, they are blocked until the external stylesheet and its critical subresources have been fetched and applied. MDN says there is currently only one token, `render`, meaning the rendering of content on the screen is blocked. Its example is a stylesheet link with `blocking="render"`.

Two details on the `link` page are easy to miss. MDN says only `link` elements in the document's head can possibly block rendering. It also says a `link` with `rel="stylesheet"` in the head already blocks rendering by default when the browser discovers it during parsing, so the attribute matters when such a link is added dynamically by script, where you must set `blocking="render"` for it to block rendering.

The `script` page has a parallel note. MDN says scripts are not render-blocking by default: a script without `type="module"`, `async` or `defer` blocks parsing, not rendering. Only head scripts can block rendering, and such a script, if added dynamically, needs `blocking="render"` to do so. The `style` page adds that `@import`ed stylesheets are generally considered critical subresources, whereas background images and fonts are not, and repeats the head and dynamic-insertion rules.

## Why it matters technically

The release notes give the purpose: the page does not first appear unstyled or incomplete. This post's reading is that holding back rendering has a cost, since the sources describe blocking as holding back what appears on screen, and that the attribute should therefore be used sparingly. None of the four sources states that cost or gives a warning. The `rel="expect"` form is notable because MDN ties it to a document node rather than a resource, blocking until a specific DOM node has been parsed.

## What this means for frontend engineers

- **Check whether you need it at all.** MDN says a head stylesheet link already blocks rendering when found during parsing, and that a dynamically added `link`, `style` or script needs the attribute to block. For `rel="expect"`, the attribute is how you ask for blocking.
- **Use it only on what the first paint depends on.** Holding back rendering means users see the page later, in this post's view, so reserve it for a small, critical resource. This is a suggestion, not a claim from MDN.
- **Keep blockers in the head.** MDN says only head elements can block rendering for `link`, `script` and `style`.
- **Know what counts as critical for styles.** Per the `style` page, `@import`ed stylesheets are generally critical, and background images and fonts are not.
- **Test in the browsers you target.** The release notes describe Firefox 162 support, and this post does not say which other engines support the attribute.
- **Try `rel="expect"` carefully.** MDN says it blocks until a specific DOM node has been parsed. This post's reading is that if the element never appears or arrives late, rendering waits, so test for it; MDN does not describe that case.

## Closing

In this post's view, render blocking is a tool to use with care. The MDN pages are clear about where it applies, which is the main thing to get right before adopting it.
