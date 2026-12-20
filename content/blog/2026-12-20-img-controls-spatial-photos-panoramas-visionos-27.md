---
title: "The controls attribute on img: spatial photos and panoramas in visionOS 27"
description: "visionOS 27 enables a controls attribute on img by default, giving spatial photos and panoramas a native viewing button without script. Usage and fallbacks."
date: 2026-12-20
tags: [Frontend, Web Platform]
sources:
  - title: Introducing img controls for Spatial Photos and Panoramas, WebKit
    url: https://webkit.org/blog/18691/introducing-img-controls-for-spatial-photos-and-panoramas/
  - title: "img element, controls attribute, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img
  - title: "Element: requestFullscreen() method, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen
aiAssisted: true
---

On 18 December 2026 the WebKit team published [Introducing img controls for Spatial Photos and Panoramas](https://webkit.org/blog/18691/introducing-img-controls-for-spatial-photos-and-panoramas/), describing how visionOS 27 lets a page offer spatial photos and immersive panoramas with one HTML attribute. It is a narrow feature, but it shows a pattern worth knowing: declarative controls that do nothing where they are not supported.

## What happened

WebKit explains the starting point. When a spatial photo is placed on a web page in visionOS, it appears as a regular 2D image inline, which WebKit says is largely for visual comfort and consistent with the rest of the platform. To get the spatial presentation, the image element has to enter fullscreen. Once it does, a spatial photo shows its spatial properties and a panorama can wrap around the user.

Until now, WebKit says, offering this meant building your own button, instructions and JavaScript that calls `requestFullscreen()`, which left users on platforms without spatial support looking at a button promising something that would not happen for them.

The new piece is a `controls` attribute on the image element. WebKit says it works like `controls` on video or audio. On visionOS, the user gets a label saying the image is a spatial photo or panorama and a button to view it in its spatial or immersive presentation. On any other platform, or for an image that is neither, WebKit says nothing visible happens, so you can include it everywhere. MDN's page for the image element describes the attribute as enabling user-agent-defined control widgets on the image, such as a button for viewing in fullscreen, and notes that the forms of control are implementation-defined and may include built-in interfaces for spatial and panorama images.

WebKit adds three more points:
- **Status.** It shipped behind an experimental flag in visionOS 2.4, is enabled by default in visionOS 27, and, in WebKit's wording, has been standardised into HTML (the article does not link a specification).
- **Panoramas go straight to immersive.** Calling `requestFullscreen()` on a panorama now attempts to enter the immersive presentation directly, saving a step. If the full-resolution asset takes too long to arrive, the panorama stays in standard fullscreen and the immersive button appears when the asset is ready.
- **Any web view.** The capabilities are WebKit features and work in any visionOS app that shows web content through a web view with element fullscreen enabled.

## Why it matters technically

This is effectively progressive enhancement, in this post's framing, built into the browser. A button you write yourself appears on every device, and the fullscreen call does something different, or less, on devices without spatial support. The `controls` attribute shifts that decision to the user agent, which only shows controls when there is something to do.

WebKit gives practical guidance on assets. Panoramas are displayed large in the immersive presentation, so you want a high-quality asset, but not every visitor should download it. WebKit says you can use `srcset` or `picture` and `source` to offer several sizes, and that visionOS will reach for the widest available asset when the panorama is viewed immersively. Spatial photos use the HEIC format. Safari supports HEIC, but WebKit notes that not all browsers do, so it suggests a `picture` element with a HEIC source and a fallback image, with `controls` on the image element, not on the `picture` or `source`.

For validity, WebKit says an image with `controls` must also have a non-empty `alt` attribute. If you want custom buttons and labels, you can still use the element fullscreen API, which MDN documents as `requestFullscreen()`, but WebKit warns your UI will then appear on all platforms. It also says the image element itself must go fullscreen, not a wrapping `div`, `figure` or `picture`.

## What this means for frontend engineers

- **Prefer the attribute over a custom button** if you only need the standard experience. It avoids showing a spatial affordance to people who cannot use it.
- **Write meaningful alt text**, since WebKit says a non-empty value is required for validity, and, for panoramas, supply a `srcset` that includes a wide asset, so the immersive view looks sharp without making every page load heavy.
- **Provide a fallback format for spatial photos.** Use `picture` with a HEIC source and a widely supported fallback, as WebKit suggests.
- **Test where you can.** WebKit's examples are described as working on a Vision Pro running visionOS 27 or later. Suggestion: if you cannot test on a headset, confirm at least that the page degrades to a normal image in your other browsers.
- **Check browser support before relying on it.** MDN lists `controls` as an attribute of the image element and calls the behaviour implementation-defined, which suggests other engines may show different controls, or none. The MDN text this post used does not show cross-browser status, so check the compatibility table.

## Closing

The attribute is small, but it is also a template for how new media capabilities can ship without script: a declarative hint, a browser-chosen interface and silence where the feature does not apply. If your site shows spatial photography, it is worth testing.
