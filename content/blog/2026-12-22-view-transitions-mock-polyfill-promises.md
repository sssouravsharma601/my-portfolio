---
title: "view-transitions-mock: using the View Transition API without feature checks"
description: "view-transitions-mock polyfills the View Transition JavaScript API, not the visuals, so startViewTransition code needs no guards. A Chrome post on its limits."
date: 2026-12-22
tags: [Frontend, Web Platform]
sources:
  - title: Polyfill view transitions with view-transitions-mock, Chrome for Developers
    url: https://developer.chrome.com/blog/view-transitions-mock
  - title: View Transition API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
  - title: "Document: startViewTransition() method, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition
  - title: "Element: startViewTransition() method, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Element/startViewTransition
aiAssisted: true
---

On 17 December 2026 Chrome for Developers published [Polyfill view transitions with view-transitions-mock](https://developer.chrome.com/blog/view-transitions-mock), about an npm library that makes the View Transition API safe to call everywhere. The design choice this post focuses on is what the library deliberately does not polyfill: the animation.

## What happened

Chrome starts from a familiar annoyance. Same-document view transitions, and the newer element-scoped transitions that let several run in parallel, need a feature check around every call, which leads to two code paths. Its example, from a demo site, wraps each call to the element's `startViewTransition()` in a check for `'startViewTransition' in Element.prototype`, with an else branch that applies the update directly.

The library, `view-transitions-mock`, is described by Chrome as a spec-compliant JavaScript library that polyfills the complete View Transition API surface. After calling `register()` once, the same code can call `document.startViewTransition()` or the element version and await the returned promises without guards.

Chrome lists what is polyfilled: `document.startViewTransition()` and `document.activeViewTransition`, the element-level equivalents including concurrent and enclosing transitions, the `ViewTransition` class with its `updateCallbackDone`, `ready` and `finished` promises, `skipTransition()`, `transitionRoot` and `types`, and `ViewTransitionTypeSet` for managing transition types.

It then lists what is not: capturing the old and new snapshots, pausing and resuming rendering, constructing the pseudo-element tree, applying view-transition CSS properties and selectors, and playing and waiting for the generated animations. In a browser without native support, Chrome says, the DOM update still runs and every promise settles in the expected order, but the update happens immediately without a visual transition.

## Why it matters technically

MDN explains why the API is worth using: it provides a mechanism for animated transitions between views, covering DOM state changes in single-page apps and navigation in multi-page apps, replacing a lot of hand-written CSS and JavaScript for loading old and new content, animating, blocking accidental interaction and cleaning up. Support differs by feature. MDN's page for `Document.startViewTransition()` shows Baseline 2025 Newly available since October 2025, while its page for the `Element` version is marked limited availability and experimental. That gap is the sort of situation the library addresses, though Chrome's post does not cite MDN's status.

Chrome argues that the lifecycle rules are subtle: a naive shim that runs your callback and returns resolved promises breaks when code relies on `ready`, calls `skipTransition()`, starts overlapping transitions or coordinates concurrent element-scoped ones. For that reason, Chrome says the library is tested with Playwright in Chromium, Firefox and WebKit, both on latest releases with native support and on older builds without it (Chromium 110, Firefox 142 and WebKit 17.4). On native browsers, Chrome says tests run each scenario natively and then again with the mock forced on, to check the lifecycle matches. They also cover error cases such as an `InvalidStateError` when a root element is disconnected or does not qualify for layout containment.

By default, Chrome says, `register()` mocks only what is missing: nothing if all three of document transitions, transition types and element transitions are native, only the element parts if just those are missing, and the full same-document View Transition API if document transitions or types are absent. A `forced: true` option mocks regardless of support, which Chrome says can be useful when testing how your UI behaves in non-supporting browsers, and `unregister()` restores the originals.

## What this means for frontend engineers

- **Delete the guards, keep the fallback behaviour.** Chrome says the DOM update still runs in browsers without native support. Suggestion: structure your update function so it is the single place the DOM changes.
- **Do not expect animation in old browsers.** The library is explicitly non-visual, so unsupported browsers get an instant update. Chrome's example else branch also applies the update directly, so the outcome in that example matches, with less code.
- **Use forced mode in tests.** Chrome says the `forced` option can be useful when testing how your UI behaves in non-supporting browsers. Suggestion: run your test suite once with it enabled.
- **Check what you depend on.** The element-scoped API is marked experimental on MDN at the time of writing, so check browser compatibility before relying on it, and treat any promise-ordering assumption as something to test. The library's tests compare against native behaviour, but they are the library authors' own tests, as described in Chrome's post.
- **Mind the dependency.** This post's view: adding a polyfill is a trade-off against writing a few lines of feature detection, and it is more likely to pay off when many call sites or shared components use transitions.

## Closing

This library reproduces the control flow and leaves the visuals to browsers. In this post's view that is a pragmatic split, given Chrome's point that the lifecycle and timing rules are the nuanced part.
