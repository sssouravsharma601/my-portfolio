---
title: "Firefox 162 beta: cross-document view transitions and streaming uploads"
description: Firefox 162 beta enables cross-document view transitions, streaming request bodies and multiple import maps. What each does and how to adopt it safely.
date: 2026-12-05
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 162 release notes for developers (Beta), MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162
  - title: Cross-document view transitions for multi-page applications, Chrome for Developers
    url: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
  - title: Streaming requests with the fetch API, Chrome for Developers
    url: https://developer.chrome.com/docs/capabilities/web-apis/fetch-streaming-requests
  - title: Script type importmap, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap
aiAssisted: true
---

Firefox 162 is the current beta and, according to its [developer release notes on MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162), ships on 8 December 2026. The notes were still marked as a work in progress when this was written, so the list may change. Three items in it, listed below, affect how multi-page navigation, uploads and module loading can work in Firefox, so they are worth planning for now.

## What happened

MDN's notes say the following are enabled by default on all channels in Firefox 162:

- **Cross-document view transitions.** When two pages opt in by declaring `@view-transition { navigation: auto; }` in their CSS, navigating between them plays a view transition animation.
- **Streaming request bodies.** You can pass a `ReadableStream` as the body of a `Request`, so an upload can start without buffering the whole payload first.
- **Multiple import maps.** More than one `script` element with the `importmap` type is supported. The maps are merged in document order, and later entries override earlier ones for the same specifier.

The same notes list other changes, including the CSS Typed Object Model, the `headingoffset` attribute, the `\A` and `\z` regular expression assertions, and a `document.loaded` promise.

## Why it matters technically

**Cross-document view transitions.** Chrome's documentation says these have been supported in Chrome since version 126 and rely on the same building blocks as same-document transitions: the browser snapshots elements with a `view-transition-name` on both pages, updates the DOM while rendering is suppressed, and drives the effect with CSS animations. There is no API to call. Instead the trigger is a same-origin navigation, usually a link click, and both pages must opt in with the `@view-transition` at-rule. Chrome notes that navigations excluded from `auto` include using the address bar or a bookmark, and any reload. Chrome also says a navigation that takes more than four seconds causes the transition to be skipped with a `TimeoutError`. For finer control, the HTML specification adds `pageswap` and `pagereveal` events, which expose the `ViewTransition` object when one is about to run.

**Streaming requests.** Chrome's guide, which describes support from Chromium 105, lists several restrictions, and they are the part to read carefully:

- You must set `duplex: 'half'` on a request with a stream body.
- Each chunk must be a `Uint8Array`, so text needs a `TextEncoderStream`.
- If the response is a redirect other than 303, the fetch rejects, because following it would require buffering the stream.
- These requests have no `Content-Length`, require CORS and always trigger a preflight. Streaming `no-cors` requests are not allowed.
- The fetch is rejected over HTTP/1.x, so your connection needs HTTP/2 or HTTP/3.
- Chrome warns that some app servers do not support streaming requests and wait for the whole body.

Those notes come from Chrome's documentation. Whether Firefox 162 has identical limits is not covered by the sources used here, so test it rather than assuming.

**Import maps.** MDN's import map page explains that browsers keep a single global import map and merge each map into it when registered. For a given specifier, the most specific matching key wins. That page also says specifiers already resolved or already mapped are dropped from later maps, so the earlier mapping prevails, which sits awkwardly with the Firefox notes saying later entries override earlier ones. MDN marks import maps Baseline widely available since March 2023, but the Firefox notes describe multiple maps as newly supported in Firefox 162.

## What this means for frontend engineers

- **Treat view transitions as progressive enhancement.** The opt-in is a CSS at-rule that both pages must declare, and Chrome's documentation says certain navigations, such as address bar use and reloads, are excluded. Check current browser support before relying on the animation.
- **Keep navigations fast.** Chrome skips the transition if a navigation takes more than four seconds, so do not rely on the animation to cover a slow page.
- **Audit streaming upload endpoints.** Check that your servers and proxies accept a request body without a `Content-Length`, that clients connect over HTTP/2 or HTTP/3, that any front-end server or CDN does not buffer the request (Chrome's guide warns this removes the benefit), and that CORS preflights are handled. A fallback to a normal buffered body is sensible where the stream is rejected.
- **Do not rely on redirects with streamed bodies.** Per Chrome's guide, a redirect other than 303 makes the fetch reject, so uploads that may be redirected need care.
- **Review import map generation.** If a build tool or CMS injects a second import map, it now participates in merging. Given the differing descriptions of override behaviour above, test which mapping wins.
- **Wait for the final notes.** Because the page is still being edited, verify each feature against the stable Firefox 162 notes after release.

## Closing

Chrome's documentation shows the first two features have shipped there for some time. If the beta notes hold, Firefox 162 enables all three by default. Start with the opt-in CSS rule, and treat streaming uploads as a change that needs server and proxy testing.
