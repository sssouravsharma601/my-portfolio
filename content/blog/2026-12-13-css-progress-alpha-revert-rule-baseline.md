---
title: "CSS progress(), alpha(), revert-rule and image light-dark() reached Baseline in September"
description: Four CSS features became Baseline Newly available in September 2026. What progress(), alpha(), revert-rule and image light-dark() do, with MDN's caveats.
date: 2026-12-13
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in September, web.dev
    url: https://web.dev/blog/web-platform-09-2026
  - title: progress(), MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/progress
  - title: alpha(), MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/alpha
  - title: revert-rule, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/revert-rule
  - title: light-dark(), MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark
aiAssisted: true
---

The web.dev roundup [New to the web platform in September](https://web.dev/blog/web-platform-09-2026), published on 2 October 2026, lists a large number of features that reached Baseline Newly available that month. Four of them are CSS: `progress()`, `alpha()`, `revert-rule` and image values in `light-dark()`. MDN's pages for the first three carry a Baseline 2026 Newly available banner saying the feature works across the latest browsers since September 2026, with a warning that it might not work in older ones. The `light-dark()` page documents the image form, but its banner is the older Baseline Widely available one, which dates the colour form to May 2024.

## What happened

According to web.dev, the following reached Baseline Newly available:

- **`progress()`**, once Firefox 155 added it. Firefox 155 and Safari 27 also added the `no-clamp` option.
- **`alpha()`**, with support in Chrome 151, Firefox 155 and Safari 27.
- **`revert-rule`**, once Safari 27 added it to Chrome and Firefox.
- **Image values in `light-dark()`**, with support across Chrome, Firefox and Safari 27.

The same roundup lists other items, such as scroll anchoring with `overflow-anchor` and the `font-width` property.

## Why it matters technically

**`progress()`.** MDN describes it as returning a number for the position of one value relative to a start and an end value, calculated as the progress minus the start, divided by the end minus the start. By default the result is clamped to the range 0 to 1, and the `no-clamp` keyword lets it extrapolate beyond that. web.dev's example drives an effect from the viewport width:

```css
opacity: progress(100vw, 320px, 1200px);
```

MDN lists uses such as progress bar animations and boxes that fade in as they become wider.

**`alpha()`.** MDN says it takes an origin colour and returns the same colour with a changed alpha channel, preserving the colour components and the colour space. Inside it, the `alpha` keyword refers to the origin colour's alpha, so `calc(alpha * 0.5)` halves it. MDN notes it does not expose individual colour channels the way general relative colour syntax does. MDN calls it particularly useful for deriving a semi-transparent variant of a design token or custom property colour without maintaining a separate value.

**`revert-rule`.** MDN explains that `revert` rolls back to the previous origin, `revert-layer` rolls back to the previous cascade layer, and `revert-rule` removes only the declarations from the current style rule, so other rules in the same layer still apply. It adds that a `revert-rule` in a `style` attribute behaves as if the attribute were absent, and that inside a CSS animation it behaves like `revert-layer`.

**`light-dark()` with images.** MDN says `light-dark()` accepts two colours or two images and returns one based on the active colour scheme, without a `prefers-color-scheme` media query. The page notes that colours need a `color-scheme` value of `light dark`, usually set on the root element, and that the `none` keyword gives a transparent image. web.dev says the function was previously limited to colour values.

## What this means for frontend engineers

The first three points below restate MDN or web.dev; the rest are marked as the post's own suggestions.

- **Check your support targets.** MDN's banners on the `progress()`, `alpha()` and `revert-rule` pages warn that the feature might not work in older devices or browsers.
- **Suggestion: guard `revert-rule`.** MDN's own examples use `@supports not (color: revert-rule)` to show a message in unsupported browsers; a feature query like that is one possible guard.
- **Keep `light-dark()` prerequisites in mind.** MDN says `color-scheme` must have a value of `light dark`, usually set on the root element, to enable the colour form.
- **Use `no-clamp` deliberately.** Without it, MDN says `progress()` is clamped to 0 to 1; with it, the result can be any number.
- **Suggestion: use `alpha()` for tokens.** Deriving translucent variants from one source colour reduces duplicated values.
- **Suggestion: write fallbacks for important styles.** A plain declaration before the new one gives older browsers something reasonable.
- **Suggestion: test both colour schemes when using images.** Check that each image variant looks right.

## Closing

These are modest features individually. In this post's view they could simplify some patterns, such as fluid values, translucent variants of a colour and dark-mode image switching, though the sources do not claim that. Adopt them where your support targets allow, and keep fallbacks for visitors on older browsers.
