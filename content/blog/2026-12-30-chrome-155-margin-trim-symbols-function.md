---
title: "Chrome 155 CSS: margin-trim for container edges and inline counter styles with symbols()"
description: "Chrome 155 adds margin-trim and the symbols() function. What web.dev and MDN say about trimming child margins and defining list markers inline."
date: 2026-12-30
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in October, web.dev
    url: https://web.dev/blog/web-platform-10-2026
  - title: "margin-trim, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/margin-trim
  - title: "symbols(), MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/symbols
aiAssisted: true
---

Two small CSS additions from Chrome 155 appear in web.dev's [New to the web platform in October](https://web.dev/blog/web-platform-10-2026): the `margin-trim` property and the `symbols()` function. Neither is large, and both target spacing and list-marker patterns that stylesheets often write by hand.

## What happened

web.dev says Chrome 155 adds support for `margin-trim` on block containers and multi-column containers. You can use it on a container to omit the margins of its child elements where they meet the container's edges, which avoids extra spacing before the first child or after the last child without `:first-child` or `:last-child` overrides.

web.dev also says Chrome 155 introduces the `symbols()` function. It lets you define an anonymous counter style directly within `list-style-type`, the `list-style` shorthand, `counter()` or `counters()`, without declaring a separate named `@counter-style` rule. web.dev's support tables show more than Chrome. For `margin-trim` they list Chrome 155, Edge 155, Firefox Technology Preview and Safari 16.4. For `symbols()` they list Chrome 155, Edge 155, Firefox 35 and Safari Technology Preview. The Firefox 35 value sits oddly against MDN's limited-availability label for `symbols()`, and web.dev itself warns that its MDN-derived data may be stale, so treat these cells with care.

## What MDN documents

MDN describes `margin-trim` as letting a container trim the block-axis margins of its children where they adjoin the container's edges. It accepts `none`, which is the initial value, `block`, and `block-start` and `block-end`, alone or together. The page says margins are often wanted between siblings but not between the first or last child and the container's edges, and that without `margin-trim` removing them takes extra rules such as `:first-child`. MDN's example sets `margin-trim: block-start` on a section so that the first paragraph's top margin is trimmed while the margins between paragraphs remain. It applies to block containers and multi-column containers, is not inherited, and animates discretely. MDN labels the property as limited availability, not Baseline, because it does not work in some of the most widely used browsers.

For `symbols()`, MDN describes it as a way to define counter styles inline, as a simpler and less powerful alternative to `@counter-style`. The function is anonymous, so it can only be used once, and it accepts strings and images, whereas the `symbols` descriptor of `@counter-style` also accepts identifiers. The type keywords are `cyclic`, `numeric`, `alphabetic`, `symbolic` and `fixed`. MDN's example sets `list-style: symbols(cyclic "*" "†" "‡")` on an ordered list. MDN also labels `symbols()` limited availability.

## Why it matters technically

This post's reading is that both features move logic from selectors and at-rules into properties and values. `margin-trim` puts edge-spacing decisions on the container, which MDN describes as the element that trims its children's margins. `symbols()` suits a one-off list style that does not deserve a named rule. MDN describes `@counter-style` as defining a reusable counter style and `symbols()` as single-use, so a style you want to reuse is a better fit for `@counter-style`.

The caveat is support. MDN labels both features limited availability and not Baseline, while web.dev's table cells show a mixed picture, as described above. web.dev also notes that the compatibility data it pulls from MDN may not yet reflect very recent releases. Suggestion: treat both as progressive enhancements until you have checked your target browsers.

## What this means for frontend engineers

- **Suggestion: use `margin-trim` where a `:first-child` or `:last-child` margin override exists today.** Keep the old rule as the fallback until the browsers you target support the property.
- **Check the value you need.** Per MDN, `block-start` trims the margin of the first block child where it meets the container's edge, and `block` trims margins at both ends. Trimming applies to margins where children adjoin the container's edges, not between siblings.
- **Prefer `@counter-style` for reuse.** MDN says `symbols()` is anonymous and single-use, so use it for a one-off list marker.
- **Test in more than Chrome.** MDN lists both features as not Baseline, so check the browsers you ship to rather than relying on any single table.

## Closing

Both features are documented on MDN and, in this post's view, easy to try behind a fallback. This post's view is that they mainly remove repeated boilerplate rather than add big new capabilities. If your stylesheets contain many first-child and last-child margin resets, or several one-off counter styles, they are worth trying where Chrome is a target.
