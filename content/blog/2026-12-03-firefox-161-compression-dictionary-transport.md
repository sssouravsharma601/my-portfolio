---
title: "Firefox 161 adds Compression Dictionary Transport: smaller bundle updates"
description: Firefox 161 supports Compression Dictionary Transport, letting a previous file shrink the next download. How it works, its limits, and what else shipped.
date: 2026-12-03
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 161 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/161
  - title: Compression Dictionary Transport, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Compression_dictionary_transport
  - title: "Shared dictionaries: how they work and how to try them, Chrome for Developers"
    url: https://developer.chrome.com/blog/shared-dictionary-compression
aiAssisted: true
---

Many frontend teams ship a new JavaScript bundle far more often than they rewrite it, so each release is mostly the same code as the last, yet users download the whole file again. Firefox 161, released on 24 November 2026 according to its [release notes on MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/161), adds support for a feature aimed at exactly that problem: Compression Dictionary Transport.

## What happened

The release notes describe the mechanism briefly. A server can mark a response as a dictionary using the `Use-As-Dictionary` header. The browser then lists the stored dictionary in the `Available-Dictionary` header of matching requests, and the server can reply with a response compressed against it, using the `dcb` (Brotli) or `dcz` (Zstandard) `Content-Encoding` values. MDN says this can greatly reduce the size of resources that change little between versions, such as JavaScript bundles.

Firefox 161 shipped several other changes in the same notes: the CSS `random()` function, nested functions in the first parameter of `var()`, `attr()` and `env()`, custom clipboard formats, and `NavigationTransition.to` from the Navigation API.

## Why it matters technically

MDN's [guide to Compression Dictionary Transport](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Compression_dictionary_transport) explains the idea. Algorithms such as Brotli and Zstandard already use a built-in dictionary of common strings. This feature lets you supply your own, so a compressed response can refer to bytes the browser already has. The most natural dictionary is the previous version of the same file: if `my-library.v1.js` is the dictionary for `my-library.v2.js`, the download is mostly the difference between the two. MDN says the approach can achieve an order of magnitude more compression than a default built-in dictionary.

Chrome's team showed the scale of the effect in a 2024 post. Angular 1.7.9, about 172 KiB uncompressed, compresses to about 53 KiB with Brotli's defaults. Compressing version 1.8.3 using 1.7.9 as the dictionary gave just over 4 KiB, a ratio of nearly 98%. That post warns that some syntax names changed during standardisation, so follow MDN for the current syntax. MDN adds that an earlier attempt, SDCH, was never widely supported and was removed in 2017, and describes this version as better specified and more robust, with broader industry consensus.

The flow has several moving parts, all described by MDN:

- The dictionary response carries `Use-As-Dictionary` with a `match` pattern, for example `/js/app.*.js`.
- Matching requests send the dictionary's SHA-256 hash in `Available-Dictionary`, and `dcb` or `dcz` in `Accept-Encoding`.
- Cacheable responses must include `Vary: accept-encoding, available-dictionary`, so caches do not serve the wrong encoding.
- Dictionary-compressed files need a magic header and an embedded dictionary hash, and for static assets it can be better to produce them at build time.

## What this means for frontend engineers

First, check the support picture. MDN's guide marks the feature as limited availability, not Baseline, and experimental, so treat it as progressive enhancement. Clients that do not advertise a dictionary get the normal compressed response.

- **Plan delta builds.** You must decide whether to create delta-compressed versions against only the last release or the last few. Each additional version you generate is another file to build and store, so weigh the saving against your traffic mix.
- **Mind cache freshness.** MDN explains that a dictionary is only used while its response is fresh. `no-store` or `no-cache` stops it being used, and an HTML document served with `no-cache` cannot offer itself as the dictionary for its next version. The browser silently drops it, so check developer tools for the reason.
- **Keep `Vary` correct.** A missing header risks serving a dictionary-compressed file to a client that cannot decode it.
- **Respect the restrictions.** Dictionaries must be same-origin with the resource using them, cross-origin use follows CORS, dictionaries are bound by cache partitioning, and your Content Security Policy must allow a separately loaded dictionary. MDN also notes browsers may restrict the feature when privacy protections are enabled, since dictionaries could become tracking vectors.
- **Measure real users.** Compression ratios depend on how much changes between releases. A refactor that reshuffles every module will help less than a small patch.

## Closing

Compression Dictionary Transport rewards teams that ship frequent, incremental updates, and Firefox 161 widens the set of browsers that can use it. It needs support from your build, CDN and cache headers, so start with a single high-traffic bundle, measure the transfer saved, and keep the normal compressed file as the fallback.
