---
title: "Chrome 157 text polish: text-decoration-inset and custom text-overflow strings"
description: "Chrome 157 adds text-decoration-inset and string values for text-overflow. What web.dev and MDN say, and where each helps in real interfaces."
date: 2026-12-27
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: "text-decoration-inset, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-decoration-inset
  - title: "text-overflow, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow
aiAssisted: true
---

Two small typography features sit in web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026): Chrome 157 adds the `text-decoration-inset` property, and a string value for `text-overflow`. Neither is a headline feature, but both are worth knowing about if you style text-heavy interfaces.

## What happened

web.dev says Chrome 157 adds `text-decoration-inset`, joining Firefox. It controls how far underlines, overlines and line-through decorations are inset from, or extended beyond, the edges of a text run. It accepts `auto`, a length or a percentage, in one-value or two-value syntax, so the start and end offsets can be set independently. web.dev's support table lists Chrome 157, Edge 157 and Firefox 146 for it.

For `text-overflow`, web.dev says Chrome 157 accepts a string value, again joining Firefox. Instead of only `clip` or `ellipsis`, you can supply a custom string, web.dev's example being "(more)", to mark where inline text is clipped. One caveat: web.dev's support table for this item shows Chrome as not supported, even though its text says Chrome 157 adds it. web.dev notes that the compatibility data it pulls from MDN may not yet reflect very recent releases, so treat that table as possibly stale and test in Chrome yourself.

## How the two properties work

MDN's page for `text-decoration-inset` says positive values inset a decoration, making it shorter, while negative values outset it, making it longer. With one value, both ends move; with two, the first applies to the start and the second to the end. MDN's examples include a lime-green underline outset by 10px on both sides, a white strike-through inset by 0.5em, and a wavy underline shifted right by using opposite signs on the two values.

The `auto` keyword is the interesting one. MDN says the browser then chooses insets so that, when two decorated text boxes sit side by side, a gap appears between their decorations and they do not read as one line. MDN says this matters particularly for Chinese text, where underlines mark proper nouns and adjacent names should have separate underlines. MDN also notes that `auto` is not the same as `0`: setting `0` means no space between decorations. The property is not inherited and, per MDN, is not part of the `text-decoration` shorthand, so you set it separately.

On `text-overflow`, MDN describes the string value as the text used to represent clipped content, displayed inside the content area, which shortens the visible text. If there is not enough space for the string itself, it is clipped. MDN's syntax examples include `ellipsis " [..]"`. The property does not force overflow by itself: you still need `overflow` and `white-space`, for example `overflow: hidden` and `white-space: nowrap`. It also only affects overflow along the inline direction, not text running out of the bottom of a box. MDN adds that on editable elements such as text inputs, `ellipsis` generally behaves like `clip`, with details varying by browser.

## What this means for frontend engineers

- **Suggestion: use it where a design needs underlines that stop short of the text edges or extend past them.** MDN's examples show both. Since MDN says `text-decoration-inset` is not part of the `text-decoration` shorthand, this post's reading is that resetting the shorthand would not clear it, so set it explicitly.
- **Suggestion: use `auto` for adjacent decorated spans.** Where inline elements with underlines sit next to each other, `auto` is the behaviour MDN describes for keeping them visually separate; MDN's own example is adjacent Chinese proper nouns.
- **Treat custom overflow strings as an enhancement.** web.dev's support table and its text disagree about Chrome, so write the rule so that a browser that ignores the string still gets a sensible result. Suggestion: test it in a browser that lacks the string value.
- **Feature-detect where it matters.** MDN's own demo uses `@supports not (text-decoration-inset: auto)` to show a notice, which is a simple pattern for progressive enhancement.

## Closing

Both features are small and both are documented on MDN. If your design system has custom underline code or a truncation helper, they are worth a look, with the support caveat above in mind.
