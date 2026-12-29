---
title: "Text module imports and retryable module loads: Chrome 155 and 156 explained"
description: Chrome 155 adds text module imports, joining Firefox, and Chrome 156 no longer permanently caches failed module loads. What web.dev and MDN say.
date: 2026-12-29
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in October, web.dev
    url: https://web.dev/blog/web-platform-10-2026
  - title: "import attributes (with), MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with
  - title: "import() operator, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import
aiAssisted: true
---

Two module-loading changes are easy to miss in web.dev's [New to the web platform in October](https://web.dev/blog/web-platform-10-2026). Chrome 155 adds text module imports, joining Firefox, and Chrome 156 changes how failed module loads are cached so that applications can retry them. Both touch everyday build and resilience concerns.

## What happened

According to web.dev, Chrome 155 adds support for text module imports using `import ... with { type: "text" }`, and the `type: "text"` import attribute loads the target module's contents as a JavaScript string. web.dev says this joins Firefox.

web.dev adds that Chrome 156 updates module loading so failed module loads are no longer permanently cached. Applications can now retry a failed load, for example by calling `import()` again after a temporary network failure.

## What MDN documents

MDN's page on import attributes says the `type` attribute lets you specify that modules are served as JSON, CSS or plain text, and that the HTML specification defines the values `json`, `text` and `css`. For text modules, MDN says the file is requested with an `Accept: text/plain` header, the response's `Content-Type` is ignored, and all files are parsed as UTF-8. The content can be any textual data, even JavaScript code, which is then treated as plain text.

MDN also attaches two cautions to text modules. It says that if possible you should prefer `import source` to obtain a compiled module, or `import defer` to defer synchronous evaluation. It adds that a text module cannot reuse the cache if it was imported somewhere else, and that evaluating string sources in userland may be incompatible with strict CSP settings. MDN explains the wider point of the `type` attribute too: because modules are identified by their served media type, the attribute lets the browser validate that a file is served with the type you expect and fail the import if not.

On failure behaviour, MDN's `import()` page describes loading, linking and evaluating as separate steps. It says evaluation failures are cached, so later imports of the same module propagate the error without executing it again. For loading, it says caching depends on the host and the kind of failure. In browsers, MDN says the HTML specification requires failed fetches, including HTTP error responses, to be removed from the module map so a later import can retry, though the HTTP cache may still supply a cached error response. Parse errors are retained in the module map, so retrying the same module does not fetch corrected source.

## Why it matters technically

Per web.dev, text imports load a module's contents as a string. MDN's own recommendation to prefer `import source` or `import defer` where possible is worth taking seriously, since it names cache reuse and CSP as costs of text modules.

The retry change is about resilience. web.dev frames it as a change in Chrome 156. Separately, MDN describes the spec-level behaviour of the module map, and it draws a line that matters for your error handling. This post does not claim how it relates to the Chrome 156 change, which only web.dev describes: a network or HTTP failure can be retried, but a parse error cannot be fixed by retrying, and an evaluation error is cached. This post's reading is that a retry wrapper should therefore be limited to loading failures.

## What this means for frontend engineers

- **Suggestion: pilot text imports where a build step currently inlines strings.** web.dev's support table for this feature lists Chrome 155, Edge 155, Firefox 153 and Safari 27.3, but check the browsers you ship to.
- **Weigh the CSP and cache notes.** MDN says text modules cannot reuse the cache if imported elsewhere and string evaluation may conflict with strict CSP, so decide where the string will go before adopting them.
- **Add bounded retries around dynamic imports.** web.dev says calling `import()` again after a temporary network failure is now possible in Chrome. A small retry with a limit is one way to use it; keep in mind MDN's point that the HTTP cache may still return a cached error.
- **Do not retry parse or evaluation errors.** Per MDN, they stay in the module map or are cached, so a retry will not help.
- **Test on your target browsers.** web.dev ties the retry change to Chrome 156, and this post does not claim anything about other engines.

## Closing

Neither change is dramatic. This post's view is that the useful habit is to read the MDN notes on caching and failure before relying on either, since they describe where the behaviour has sharp edges.
