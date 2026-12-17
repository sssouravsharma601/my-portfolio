---
title: "Safari 27.3 CSS: custom functions, if(), attr() and corner-shape"
description: "Safari 27.3 adds @function, if(), full attr(), corner-shape and random-item() in CSS. What each does, and which parts are still limited availability."
date: 2026-12-17
tags: [Frontend, Web Platform]
sources:
  - title: WebKit Features for Safari 27.3, WebKit
    url: https://webkit.org/blog/18661/webkit-features-for-safari-27-3/
  - title: "@function CSS at-rule, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/@function
  - title: if() CSS function, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/if
  - title: corner-shape CSS property, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/corner-shape
  - title: attr() CSS function, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/attr
aiAssisted: true
---

The WebKit team's [WebKit Features for Safari 27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/), published on 14 December 2026, says the release brings 87 new features and 435 bug fixes. WebKit lists Temporal first, but the CSS section is the part this post covers.

## What happened

WebKit says Safari 27.3 adds support for `@function`, `if()` and the full `attr()` function, which together let you write more complex logic in CSS. It also adds `corner-shape`, and says Safari is the first browser to ship `random-item()`.

**Custom functions.** MDN describes `@function` as an at-rule for defining custom functions that can be called within any property value. WebKit's example defines a `--tint()` function that mixes a colour with white using `color-mix()`, with a second parameter that defaults to 10 per cent, so one accent colour can produce a set of matching shades.

**Conditionals.** WebKit says `if()` puts the conditional inside the declaration. You list conditions, each followed by a value, and end with an `else` fallback. MDN says the test can be based on a style query, a media query or a feature query. In WebKit's examples, a padding value switches on a width media condition, and a background switches on whether a custom property is set to a given value.

**`attr()` everywhere.** WebKit says `attr()` now works in any property, not just `content`, and that adding a type, such as a colour, number or length, makes Safari read the attribute as that kind of value, falling back to the value after the comma when the attribute is missing or does not match. A colour can then live in a `data-` attribute with no inline style or script copying it over.

**Corner shapes.** `border-radius` sets the size of a corner, while `corner-shape` sets its shape. WebKit lists six keywords: `round` (the default), `square`, `squircle`, `bevel`, `scoop` and `notch`, plus `superellipse()` for any point on the same scale. MDN describes `corner-shape` as specifying the shape of a box's corners within the area set by `border-radius`. WebKit says that because all shapes share one scale, you can animate between them.

**Random choices.** WebKit says `random-item()` picks one value from a list, and that a shared name makes several uses pick the same position, so a background and its matching text colour stay in sync.

## Why it matters technically

WebKit presents these features as ways to write more complex logic directly in CSS. A custom function can replace a repeated formula, and WebKit notes that `style()` checks the element's own custom properties. `if()` can replace separate media or `@supports` blocks for a single value, and `attr()` with a type lets markup hand values straight to CSS with no JavaScript.

Support is the catch. As MDN's pages stood when checked on 17 December 2026, `@function`, `if()` and `corner-shape` are each marked limited availability, meaning not Baseline. MDN also notes that `attr()` as a whole is widely available, but that support for properties other than `content` is experimental. WebKit's post says Safari is first to ship `random-item()`, and MDN had no page for it on that date (the URL returned not found).

## What this means for frontend engineers

Treat these as progressive enhancement. Suggestion: write a plain value first, then layer the new feature on top. A browser that cannot parse a declaration drops it and keeps the earlier one. For larger blocks, consider gating them with `@supports`, which WebKit says can now test for `@function`.

Start with the lowest-risk uses. `corner-shape` on decorative elements looks like the lowest risk, since `border-radius` sets the corner area it works within (per MDN) and, in this post's reading, would still apply on its own in a browser without support. Custom functions are worth trying in a design-token layer, but check how your build tooling and linters handle the new syntax before committing to it.

Be more cautious with `if()` and typed `attr()` for anything that carries meaning, such as layout or colour contrast. In a browser that cannot parse them, the whole declaration is dropped, so the earlier plain value (or the default) applies. The fallback inside `if()` or after the comma in `attr()` is used only by browsers that support the feature. Test those paths in a non-supporting browser as well as in Safari.

## Closing

Safari 27.3 adds functions, conditions and typed attributes to the stylesheet itself. MDN marks several of them as not Baseline, so for now they are features to learn and use behind fallbacks.
