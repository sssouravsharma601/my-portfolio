---
title: "Navigation API: reading where a navigation is heading with NavigationTransition.to"
description: "Firefox 161 adds NavigationTransition.to, so error and precommit code can see where an ongoing navigation is heading. What web.dev and MDN say, with an example."
date: 2026-12-26
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: "NavigationTransition: to property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/NavigationTransition/to
  - title: Navigation API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API
  - title: NavigationDestination, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/NavigationDestination
aiAssisted: true
---

A small item in web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026) is worth a closer look if you maintain a single-page app router: Firefox 161 adds the `NavigationTransition.to` property to the Navigation API, joining Chrome. It is a modest change, and its main use, per MDN, is in error and precommit code.

## What happened

web.dev says Firefox 161 adds `NavigationTransition.to`, which returns the `NavigationDestination` for an ongoing navigation. This allows code outside a `navigate` event handler, such as a `navigateerror` listener, to inspect where the navigation is headed. web.dev's support table for the property lists Chrome 145, Edge 145, Firefox 161 and Safari 27.3, and web.dev's roundup, published on 14 December, lists Safari 27.3 among its new betas.

MDN gives the same definition and a little more. Its page says `to` mirrors `NavigateEvent.destination` but, unlike that property, is available outside the `navigate` event handler, and that it is especially useful when calling functions before the URL changes, for example during a precommit handler or on error. MDN's example reads `navigation.transition?.to?.url` in an `onnavigateerror` handler to detect a failed navigation to a login page.

## Why it matters technically

MDN describes the Navigation API as a way to initiate, intercept and manage navigation actions, and as a successor to the History API and `window.location`, aimed at single-page applications. Its overview page carries a Baseline 2026 Newly available label, since January 2026. In the model MDN describes, the `navigate` event fires for any type of navigation, which MDN presents as useful for routing functionality in single-page apps. Once your `intercept()` handler is called, a `NavigationTransition` object is created, available through `Navigation.transition`, to track the ongoing navigation. If the handler's promises fulfil, `navigatesuccess` fires, and if they reject, `navigateerror` fires. MDN adds that `finished` on the return value of navigation methods settles at the same time.

MDN does not spell out the motivation, but it does say `to` is available outside the `navigate` event handler. This post's reading is that a `navigateerror` listener can therefore read the destination without keeping the original event around. MDN's `NavigationDestination` page lists what the object exposes: `url`, `sameDocument`, `id`, `index` and `key` (the last three are meaningful for traverse navigations), and a `getState()` method.

## What this means for frontend engineers

- **Use `to` in error and precommit paths.** Suggestion: where you currently set a module-level variable in the `navigate` handler just to remember the destination, consider reading `navigation.transition?.to` instead. MDN's example uses optional chaining, and this post's suggestion is to guard against a missing transition in the same way.
- **Parse the URL, do not compare strings blindly.** MDN's own `NavigationDestination` example builds a `URL` object from `destination.url`. Do the same for `to` when you need the pathname.
- **Feature-detect.** web.dev says Firefox 161 adds the property and its table lists Chrome 145, so browsers not listed there presumably lack it. Keep a fallback until your support policy lets you drop it.
- **Read it during a transition.** MDN describes the transition as tracking an ongoing navigation, so this post's reading is that `to` is meant for use while one is in progress.
- **Do not confuse it with CSS transitions.** MDN's overview notes that "transition" here refers to moving between history entries and is unrelated to CSS transitions.

## Closing

The change is small. If your error handling currently relies on remembering state from the `navigate` event, `NavigationTransition.to` is, in this post's view, worth trying as a way to ask where a failing navigation was going.
