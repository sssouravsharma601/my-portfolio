---
title: "SVG updates in Chrome 158 and Firefox 161: textPath side and referrer policy"
description: "Chrome 158 adds the side attribute for SVG text paths and Firefox 161 adds referrer policy on SVG images. What web.dev and MDN say, and how to use them."
date: 2026-12-28
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: "side attribute, SVG, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/side
  - title: "referrerpolicy attribute, SVG, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/referrerpolicy
aiAssisted: true
---

SVG rarely makes headlines, but web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026) has a short SVG section that is useful if your product draws charts, badges, maps or circular text. Chrome 158 and Firefox 161 each add small capabilities, and the details differ in how well they are documented.

## What happened

According to web.dev, Chrome 158 adds support for the `side` attribute on SVG `textPath` elements, joining Firefox. Setting `side="right"` reverses the direction the text follows along a path without reversing the path data. web.dev adds that the same Chrome release applies `object-fit` and `object-position` to SVG documents embedded in `object` and `embed` elements.

For Firefox 161, web.dev says the browser adds the `referrerpolicy` attribute on SVG `image`, `script` and `feImage` elements, along with the matching DOM properties on `SVGImageElement`, `SVGScriptElement` and `SVGFEImageElement`. It describes this as joining Chrome for attribute support on `image`, and ties the attribute's job of controlling referrer information on resource fetches to `image`. web.dev's support table for `image` lists Chrome 113 and Firefox 161.

One caveat applies to the first item. web.dev's own table for `textPath` `side` still shows Chrome as not supported, even though its text says Chrome 158 adds it. web.dev carries a general note that the compatibility data it pulls from MDN may not yet reflect very recent releases. This post's reading is that the table is stale, so test in Chrome yourself.

## What MDN documents

MDN's page for the `side` attribute says it determines the side of a path the text is placed on, relative to the path direction. The allowed values are `left`, which is the default, and `right`. MDN says `right` places the text on the right side of the path, and that this effectively reverses the path direction. Its example draws two circular paths, one with `side="left"` and one with `side="right"`, so that text sits outside the first circle and inside the second. The attribute is animatable, per MDN. MDN also labels the feature as limited availability and experimental, with a note to check the browser compatibility table carefully before using it in production. The page was last modified on 14 August 2026, before this Chrome release.

MDN's `referrerpolicy` page for SVG is scoped differently. It labels the attribute Baseline Widely available, with a note that some parts of the feature have varying support, but that label sits on a page whose usage text on the page says the attribute indicates which referrer information to send when fetching resources or navigating using an SVG `a` element's link, and its example uses `a`. The page's list of elements shows only `a`. So the Baseline label says nothing about the `image`, `script` and `feImage` support that web.dev reports, and MDN's page, as read for this post, does not describe that support. For `a`, it lists values from `no-referrer` to `unsafe-url` and names `strict-origin-when-cross-origin` as the default.

## Why it matters technically

web.dev's description of `side` is that it reverses the text direction without reversing the path data, so the path stays as drawn and the text placement is a separate attribute. Because MDN says it is animatable, it could also be changed over time, though that is for your own testing to confirm.

Referrer policy matters for privacy and for third-party asset hosts. Per web.dev, Firefox 161 adds the attribute on `image`, `script` and `feImage`. MDN lists the policy values only for the `a` element; this post expects the same familiar set to apply to the new elements, but that is unverified, so test it.

## What this means for frontend engineers

- **Suggestion: use `side="right"` where you would have reversed a path.** Test it in Chrome 158 and Firefox, and keep the old approach for Safari, since web.dev's table lists Safari as not supported for this attribute.
- **Treat compatibility tables as possibly dated.** web.dev's `side` table disagrees with its own text. For features this new, test in the browsers you target rather than relying on a table.
- **Audit SVG image fetches.** If inline SVG pulls images or scripts from other origins, consider whether the referrer policy you intend actually applies to those requests. This post's reading is that an explicit policy on the element is clearer than relying on the page-level default, but check the support for your target browsers first.
- **Do not rely on MDN alone for the new elements.** At the time of reading, MDN's SVG `referrerpolicy` page describes only the `a` element, so confirm behaviour for `image`, `script` and `feImage` with the web.dev note and your own tests.

## Closing

These are small changes. The practical lesson from this roundup is about documentation lag: web.dev's text, its support table and MDN's `referrerpolicy` page do not fully agree, so verify new SVG features in a real browser before shipping them.
