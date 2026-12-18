---
title: "Safari 27.3 Threaded Animations: more animations stay smooth off the main thread"
description: WebKit's new Threaded Animations system accelerates offset, playbackRate, add and accumulate composition, and out-of-range cubic-bezier easing in Safari 27.3.
date: 2026-12-18
tags: [Frontend, Web Platform]
sources:
  - title: Threaded Animations in Safari 27.3, WebKit
    url: https://webkit.org/blog/18684/threaded-animations-in-safari-27-3/
  - title: CSS scroll-driven animations, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations
  - title: animation-timeline CSS property, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline
aiAssisted: true
---

WebKit's post [Threaded Animations in Safari 27.3](https://webkit.org/blog/18684/threaded-animations-in-safari-27-3/), published on 17 December 2026, explains a change in how Safari runs CSS Animations, CSS Transitions and the Web Animations API. The pitch is that more animations keep running smoothly when the page is busy, with no changes to your code.

## What happened

WebKit describes two long-standing modes. Animations of properties that affect layout run as main-thread animations: the browser repeatedly schedules rendering updates on the web process's main thread and resolves style each time. Animations of properties that do not affect layout, such as `transform`, `opacity`, `filter`, `backdrop-filter`, `rotate`, `scale`, `translate` and `offset`, get their own layer and run as accelerated animations, which WebKit says are more power-efficient, keep running if JavaScript makes the page unresponsive, and can update at 120Hz on ProMotion displays when warranted, where the main thread updates at 60Hz in Safari.

For 18 years, WebKit says, accelerated animations were delegated to Apple's Core Animation framework. That fit poorly with newer features: playback-rate control, composition, the `offset` property for motion paths, easing functions such as `linear()` and `steps()`, which have no direct Core Animation equivalent, and `cubic-bezier()` values outside the 0 to 1 range, which Core Animation restricts. WebKit says scroll-driven animations were the hardest case, because Core Animation leaves scrolling to higher-level frameworks and its animation model is time-based.

The answer is Threaded Animations. WebKit says the remote layer tree now keeps an accelerated animation stack per layer, analogous to the Web Animations effect stack, and WebKit itself computes the animated properties on a UI process thread, still using Core Animation to set layer properties and composite. It shipped in two steps: first for scroll-driven animations in Safari 26.4, then for all accelerated animations in Safari 27.3.

## Why it matters technically

WebKit says that in Safari 27.3, with no website code changes, it now accelerates animations that:
- target an element using the `offset` property,
- use a `playbackRate` other than 1,
- use a composite operation of `add` or `accumulate`,
- use `cubic-bezier()` easing with values outside the 0 to 1 range.

It adds that Safari Technology Preview further lifts limitations by accelerating animations that use `linear()` or `steps()` easing. WebKit also says it now accelerates animations even when scroll-driven and time-based animations are mixed on the same element, without tying that to a specific release.

For context, MDN describes scroll-driven animations as animating property values along a scroll-based timeline rather than the default time-based document timeline. As of 18 December 2026, MDN's page for `animation-timeline` carries a Baseline 2026 Newly available label, since October 2026. WebKit names scroll-driven animations as the hardest of several challenges that led to the rebuild.

## What this means for frontend engineers

First, nothing needs to change. WebKit's summary is that more of your animations stay smooth, even when the page is busy, and that previously some animations fell back to the main thread and could cause dropped frames or stuttering. The listed cases include out-of-range `cubic-bezier()` easings and animations that use `offset`, so those are the ones to watch.

Second, WebKit asks people to test. It says great care was taken that animation content only changes for the better, but it recommends checking that your content works as expected and filing bugs if not. Suggestion: add Safari 27.3 to your visual regression runs for animation-heavy pages, since replacing the underlying system is a large change.

Third, WebKit says animations of properties that do not affect layout, such as `transform` and `opacity`, are the ones that can be accelerated. Suggestion: favour them for motion, and measure on real devices rather than assume a given animation is accelerated.

Fourth, do not rely on the Technology Preview extras yet. WebKit describes `linear()` and `steps()` acceleration only for Technology Preview, so do not assume it in 27.3.

## Closing

This is a platform-level change you will mostly notice by not noticing it: fewer stutters for the animation features listed above. WebKit also says the new system unifies the logic between main-thread and accelerated animations, which it says makes changes to animation-related web technologies easier than ever.
