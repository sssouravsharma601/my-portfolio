---
title: "Safari Technology Preview 258 adds the integrity() URL modifier inside stylesheets"
description: Safari Technology Preview 258 lists support for CSS URL request modifiers such as integrity(). What the draft spec defines, and how it relates to SRI.
date: 2026-12-11
tags: [Frontend, Web Platform, Security]
sources:
  - title: Release Notes for Safari Technology Preview 258, WebKit
    url: https://webkit.org/blog/18658/release-notes-for-safari-technology-preview-258/
  - title: CSS Values and Units Module Level 5, W3C Working Draft
    url: https://www.w3.org/TR/css-values-5/
  - title: Subresource Integrity, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
aiAssisted: true
---

Subresource Integrity (SRI) lets a page give the browser a hash that a fetched script or stylesheet must match. The release notes for [Safari Technology Preview 258](https://webkit.org/blog/18658/release-notes-for-safari-technology-preview-258/), published on 10 December 2026, list WebKit adding support for `integrity()`, a CSS URL request modifier from a W3C draft specification that sets integrity metadata on a request made through a CSS `url()` value.

## What happened

WebKit's notes list several additions among the changes in this preview release:

- Support for the `integrity()` CSS URL request modifier.
- Support for request URL modifiers on `@import`.
- Support for CSS URL request modifiers on SVG filter URLs.
- Support for `background-clip: text border-area`, for `white-space-trim: discard-inner` on block containers and for the `half-border-box` reference box.

The same release also lists many bug fixes and, under Deprecations, removes the `scroll-snap-margin-*` property aliases, which WebKit says no other browser supports. The notes describe a Safari Technology Preview release. They say nothing about whether or when any of these changes will reach a stable Safari release.

## Why it matters technically

The relevant specification text is in the [CSS Values and Units Module Level 5](https://www.w3.org/TR/css-values-5/), which the W3C currently publishes at that address as a Working Draft dated 11 November 2024. Section 4.1.1, Request URL Modifiers, defines request URL modifiers as functions that can be attached to a CSS `url()` value to change the resource request. Three are defined:

- `crossorigin()`, which takes `anonymous` or `use-credentials`. It sets the request mode to CORS and, for `use-credentials`, sets the credentials mode to include.
- `integrity()`, which takes a string. Per the draft, it sets the request's integrity metadata to that string.
- `referrerpolicy()`, which takes one of the standard referrer policy values and sets the request's referrer policy.

MDN's page on [Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity) explains why that matters. It describes SRI as letting browsers verify that fetched resources, for example from a CDN, have not been manipulated, by giving a cryptographic hash that the resource must match. It calls the risk it addresses a supply chain attack, where an attacker who controls a third-party host injects malicious content. MDN lists the elements SRI can be used with as `script` elements and `link` elements whose `rel` is `stylesheet`, `preload` or `modulepreload`, using an `integrity` attribute whose hashes use the `sha256`, `sha384` or `sha512` prefixes.

The WebKit notes do not describe how the new modifier behaves beyond the list above. They name `@import` and SVG filter URLs, but give no further detail on which other CSS resources it covers. The post's suggestion is to check the behaviour against the specification and test it in the preview rather than assume it.

## What this means for frontend engineers

- **Suggestion: treat it as experimental.** The feature is listed in a preview release, and the specification it comes from is a Working Draft, so syntax and behaviour could still change.
- **Suggestion: keep using SRI on elements.** MDN documents SRI for `script` elements and stylesheet `link` elements, and none of the three sources says the CSS modifier replaces that.
- **Suggestion: do not feature-detect by user agent.** If you experiment with the modifier, test whether the declaration is supported rather than sniffing for Safari Technology Preview.
- **Suggestion: inventory what your CSS pulls from third parties.** Fonts, background images and imported stylesheets on CDNs are the places where a stylesheet-level hash would matter most.
- **Suggestion: plan for hash maintenance.** Any pinned hash must be updated when the resource changes, so decide who owns that before adding hashes to shared CSS.
- **Suggestion: test with a Content Security Policy in place.** Integrity features and policies interact in ways that are easiest to find early.

## Closing

In this post's reading, the Safari Technology Preview notes are one data point: a feature from a draft specification now appears in a browser preview. The post's view is that it is a feature to watch rather than to ship. The practical work is the same as for existing SRI: know which third-party resources your pages load, and decide which of them deserve a pinned hash.
