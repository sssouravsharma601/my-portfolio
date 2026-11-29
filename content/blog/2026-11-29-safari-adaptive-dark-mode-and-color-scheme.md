---
title: "Safari's Adaptive Dark Mode: what it changes for your site"
description: Safari 27.3 beta can turn light sites dark when users ask. How it decides, what it leaves alone, and why the color-scheme property is your control.
date: 2026-11-29
tags: [Frontend, Web Platform]
sources:
  - title: Introducing Adaptive Dark Mode, WebKit
    url: https://webkit.org/blog/18541/introducing-adaptive-dark-mode/
  - title: color-scheme, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme
aiAssisted: true
---

On 3 November 2026 the WebKit team [announced Adaptive Dark Mode](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/) in Safari 27.3 beta. When a user turns it on, Safari takes a website that was designed light and presents it as dark. For anyone who ships a website, the feature is worth understanding now, because it changes what some of your visitors may see even if you never wrote a dark theme.

## What happened

WebKit's reasoning starts with a gap in the numbers. The post says almost 40% of web page loads come from users in dark mode, yet only 10% of page loads support it. Adaptive Dark Mode is meant to close that gap.

It is opt-in on the user's side. According to the post, the user first sets the system appearance to dark, then visits a bright site, and Safari offers a preview that they can accept with "Try".

Crucially, Safari does not touch pages that already say they support dark mode. A site that signals support with a color-scheme meta tag set to `light dark`, or with `color-scheme: light dark` in CSS, is left alone. For other pages Safari analyses the colours and estimates whether the page is mainly light or dark. A page that already has a dark background with light text is unchanged; a light page is adapted.

## Why it matters technically

The mechanism is more careful than a simple filter that inverts everything. WebKit describes a colour matrix that inverts the luminosity of colours while preserving hue, applied so that light backgrounds become dark and dark text becomes light. When transforming text colour it aims for the WCAG 4.5:1 contrast ratio, and light CSS gradients are transformed to dark.

Images get specific treatment. Most are left unchanged, but because icons and logos can lose contrast once the background behind them is inverted, Safari inspects SVG images and transforms their colours when needed. For bitmap images it analyses pixel histograms and inverts simple black-and-white logos. Some effects, such as masks and `mix-blend-mode`, can give poor results on transformed elements, so in some cases the feature turns them off. Canvas content is left unchanged because it is hard to predict.

There is also a privacy decision worth noting. WebKit says that if sites could detect the feature, it would add fingerprintable information, so Safari prevents websites from detecting it. JavaScript that queries CSS colours receives the original authored colours, and images drawn into a canvas render in their original form. In practice that means you cannot branch on whether the transformation is active, so your design has to hold up either way.

## What this means for frontend engineers

The WebKit post is explicit that pages built with good modern practice tend to work well, and it gives a short list of habits that help:

- Swap bitmap logos and icons for SVG.
- Use solid or gradient colours in CSS rather than tiled background images.
- Replace image sprites with modern CSS for rounded corners, shadows and button states.
- Give content images transparent backgrounds rather than baking the page colour into the image.
- Add padding to containers to avoid crowding.

Beyond that, you have three choices, and `color-scheme` is the lever for the second and third. MDN documents the [`color-scheme` property](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme) as Baseline Widely available, in browsers since January 2022. It tells the browser which colour schemes an element can be rendered in, and affects the canvas colour, scrollbars, form controls and other browser-provided UI.

1. **Do nothing.** Safari will adapt your light pages for users who opt in while their system is in dark mode. Test your key templates with the feature on, especially logos, icons and anything using masks or blend modes.
2. **Declare support and build your own dark theme.** WebKit says this is a terrific time to do so, and that the web technology needed is widely available: the meta tag, `color-scheme: light dark` on the root, the `prefers-color-scheme` media query and the `light-dark()` function. WebKit also recommends declaring support in the HTML head or in CSS rather than injecting it later with JavaScript, so the page renders correctly as early as possible. MDN adds that the meta tag should come before any CSS, to help prevent screen flashes during load.
3. **Opt out.** If you do not want your page transformed, use the `only` keyword. WebKit says `color-scheme: light only` in CSS, or the equivalent meta tag, tells the browser the page should be shown only in light mode, and that support for `only` arrived in Safari 27.3 beta 2. MDN describes `only` as forbidding the user agent from overriding the colour scheme and notes it can also turn off Chrome's Auto Dark Theme. You can apply it to a specific element rather than the whole page.

```css
:root {
  color-scheme: light dark;
}

.legacy-widget {
  color-scheme: only light;
}
```

The example above declares dark support for the page but protects one component that has not been redesigned. Treat opting out with care: it is a legitimate choice for something like a print-style document or a product photograph viewer, but a blanket `only light` on an ordinary site removes a preference your users have chosen.

## Closing

Adaptive Dark Mode is still in a beta release, so details may change before it reaches everyone. The durable lesson is simple. Browsers can adapt pages on the user's behalf (MDN notes Chrome's Auto Dark Theme does something similar), and the clearest way to stay in control is to state your intent with `color-scheme`. Check your site with the feature enabled, decide which of the three routes suits each part of it, and write that decision into your CSS.
