---
title: "Firefox 162 adds headingoffset, headingreset and the :heading() selector"
description: "Firefox 162 lets components keep one heading level in markup while the page computes the real level. What MDN says, and what to test for accessibility."
date: 2026-12-31
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 162 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/Firefox/Releases/162
  - title: "headingoffset, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/headingoffset
  - title: "headingreset, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/headingreset
  - title: ":heading(), MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:heading_function
aiAssisted: true
---

Heading levels in reusable components are awkward, in this post's view: a card that hardcodes an `h2` for its title is the wrong level when it is nested one level deeper. The [Firefox 162 release notes for developers](https://developer.mozilla.org/en-US/Firefox/Releases/162) on MDN describe three related additions that target it, the `headingoffset` and `headingreset` attributes and the `:heading` pseudo-classes. The notes say Firefox 162 was released on 8 December 2026.

## What happened

Per the release notes, the `headingoffset` and `headingreset` global attributes are now supported, along with the matching `HTMLElement.headingOffset` and `HTMLElement.headingReset` properties. The notes say `headingoffset` increases the computed heading level of the headings inside an element, using the example of a reusable card with an `h1` title placed inside a section with `headingoffset="1"`, which makes the title a level 2 heading without changing the card's markup. They also say the `:heading` and `:heading()` pseudo-classes are supported, and that `:heading()` uses the computed heading level, so it takes the two attributes into account. The same notes list the `sectionheader` and `sectionfooter` ARIA roles as newly supported.

## How the attributes work, per MDN

MDN's page on `headingoffset` says the value is a non-negative integer from 0 to 8, and that a value which cannot be parsed counts as 0. Assistive technologies expose a heading's `aria-level` value if it has one, and its computed heading level otherwise. To find the offset, MDN's `headingoffset` page says the browser starts at the heading itself, walks up through its ancestors, crossing shadow boundaries into the shadow host, and adds every `headingoffset` it finds, stopping at the first element with `headingreset` after adding that element's own offset. Offsets accumulate, so an `h1` inside an element with offset 1 that is itself inside an element with offset 2 has a computed level of 4. MDN says the computed level never exceeds 9, so levels 7 to 9 can only come from offsets, since HTML has no heading above `h6`.

The attribute affects only the computed level. MDN says it does not change the element name, so selectors such as `h1` still match, nor the ARIA role, nor an explicit `aria-level`, which assistive technologies report instead. It does change default styling, since MDN says the browser's default heading styles use the computed level, so an `h1` computed as level 2 looks like an `h2`.

`headingreset`, per MDN, is a boolean attribute that stops ancestor offsets from applying to headings inside the element it is set on. MDN suggests it for content that is not part of the surrounding structure, such as a dialog, a popover, or markup inserted from another source. If an element has both attributes, its own offset applies and everything above it is discarded.

For `:heading()`, MDN says it matches headings by computed level from a comma-separated list of integers from 1 to 9, and that elements with `role="heading"` are not matched, nor does `aria-level` change the level it matches. So `h1:heading(3)` matches an `h1` inside an element with `headingoffset="2"`. MDN notes it has the specificity of a class selector.

## Why it matters technically

This post's reading is that the attributes separate the element chosen for semantics from the level that results from where it sits. MDN's own description is that a reusable component can use the same heading markup at any depth of a page, and that this avoids the accessibility problem of picking a heading element for its font size.

At the time of writing, MDN's `headingoffset`, `headingreset` and `:heading()` pages each label the feature limited availability and not Baseline, and the `:heading()` page also marks it experimental. The `headingoffset` page adds that in browsers without support, headings keep the level of their element name, so the markup must still make sense without the offset.

## What this means for frontend engineers

- **Suggestion: prototype with a component that currently takes a heading-level prop.** `headingoffset` addresses the same need natively, in this post's view, but only where the browsers you target support it.
- **Keep a sensible fallback.** MDN says that in unsupported browsers headings keep the level of their element name, so a component's default level should still produce an acceptable outline.
- **Test with assistive technology.** MDN's accessibility note says to check the result with a screen reader or the browser's accessibility inspector, because heading levels guide navigation.
- **Mind styling side effects.** MDN says default heading styles follow the computed level, so offsets can change font size and margins. Check your own heading styles.
- **Use `headingreset` for dialogs and injected content.** MDN names dialogs, popovers and markup from another source as the intended cases.
- **Remember selector differences.** `h1` and `:heading(1)` do not always match the same element, per MDN, so audit selectors before adopting offsets.

## Closing

The `headingoffset` page includes an accessibility note about testing, because screen reader users rely on heading levels. Treat these additions as early: documented on MDN, but not yet Baseline.
