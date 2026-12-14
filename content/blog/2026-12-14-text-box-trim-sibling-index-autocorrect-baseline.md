---
title: "text-box-trim, sibling-index() and autocorrect: three features that reached Baseline"
description: web.dev reports three features reaching Baseline Newly available in August 2026. What text-box-trim, sibling-index() and autocorrect do, per MDN.
date: 2026-12-14
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in August, web.dev
    url: https://web.dev/blog/web-platform-08-2026
  - title: text-box-trim, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-box-trim
  - title: sibling-index(), MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index
  - title: autocorrect, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocorrect
aiAssisted: true
---

web.dev's roundup [New to the web platform in August](https://web.dev/blog/web-platform-08-2026), published on 28 August 2026, opens by calling it an excellent month for features becoming Baseline Newly available. Three of them cover layout, animation and forms: the `text-box` properties, the `sibling-index()` and `sibling-count()` functions, and the global `autocorrect` attribute.

## What happened

According to web.dev:

- **The `text-box` properties** became Baseline once Firefox 154 added `text-box-trim`, `text-box-edge` and the `text-box` shorthand. Safari 18.2 and Chrome 133 already supported them.
- **`sibling-count()` and `sibling-index()`** became Baseline once Firefox 154 added them. web.dev's browser support table for these functions lists the numbers 138, 138, 154 and 26.2, without naming the browsers in the text, so this post does not assign them.
- **The `autocorrect` attribute** became Baseline after Chrome 152 added it and reflected it on `HTMLElement.prototype.autocorrect`, with Safari and Firefox already supporting it.

## Why it matters technically

**Trimming text boxes.** MDN explains that font files include extra vertical space above and below glyphs, and that different fonts have different base line heights, so lines with the same font size can have line boxes of different heights. It says `text-box-trim` specifies which of the over and under edges of a text element's block container to trim, and `text-box-edge` specifies how much, for example to the top of capital letters and the baseline. MDN's [`text-box-trim` page](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-box-trim) accepts `none`, `trim-start`, `trim-end` and `trim-both`, and notes the shorthand can set both at once.

**Counting siblings in CSS.** MDN's page on [`sibling-index()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index) says it returns an integer for the element's position among its siblings, starting at 1 like `:nth-child()`. web.dev says `sibling-count()` returns the total number of sibling elements in the parent, including the element itself. MDN notes that `counter()` returns a string, while `sibling-index()` returns an integer that can be used in calculations. MDN's examples widen each list item in proportion to its index and set an `animation-delay` from each item's position. web.dev says the functions allow layout sizes, staggered animation delays and colour variations to be calculated in CSS without JavaScript or utility classes.

**Controlling autocorrection.** MDN's page on [`autocorrect`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocorrect) describes it as an enumerated attribute that controls whether autocorrection of editable text is enabled for spelling and punctuation errors. It accepts `on` and `off`. It is relevant to `input` elements and any element with `contenteditable`. MDN says `password`, `email` and `url` inputs do not support autocorrection and are always off, that autocorrection is on by default for editable elements (inside a form the default may be inherited from the form), and that the specific behaviour depends on the user agent and the device's services.

## What this means for frontend engineers

Baseline Newly available is a statement about browser support, and the MDN banners add that the features might not work in older devices or browsers. These points restate the sources unless marked as suggestions.

- **Check the support banners.** MDN's pages for `text-box-trim` and `sibling-index()` say the features have worked across the latest browsers since August 2026, and the `autocorrect` page says since September 2026, which is later than the August date on web.dev's roundup.
- **Pick the trim edges deliberately.** MDN's example uses `cap alphabetic` to trim to the top of capital letters and the baseline, and web.dev also names `ex alphabetic` as a value. web.dev says the extra space can cause uneven alignment around headings or icons.
- **Use `sibling-index()` for decoration, not meaning.** The position is a CSS calculation, so content that must be ordered for assistive technology still needs ordering in the document. This is a suggestion, not a statement from the sources.
- **Suggestion: do not rely on `autocorrect` for specific behaviour.** MDN says some input types never autocorrect, and that the exact behaviour depends on the browser and device.
- **Suggestion: feature-query where it matters.** A fallback layout for older browsers is cheap insurance.
- **Suggestion: add a visual regression test for typography.** Trimming text boxes changes spacing across a design system, so catch regressions early.

## Closing

These are modest features. As with all newly available features, adopt them where your support targets allow, and keep a sensible fallback for visitors on older browsers.
