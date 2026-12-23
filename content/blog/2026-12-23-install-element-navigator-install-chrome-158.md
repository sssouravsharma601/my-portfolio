---
title: "Declarative PWA install in Chrome 158: the install element and navigator.install()"
description: Chrome 158 ships the install element and navigator.install() for browser-managed PWA install. What each does, requirements, and why support is still limited.
date: 2026-12-23
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: "install HTML element, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/install
  - title: "Navigator: install() method, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install
aiAssisted: true
---

Among the items in web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026) is one that affects anyone shipping a progressive web app: Chrome 158 ships both a declarative `install` element and an imperative `navigator.install()` method, from the Web Install API. MDN marks both as experimental, so the details matter.

## What happened

web.dev says Chrome 158 ships both features. Each lets a website trigger a browser-managed installation prompt for a web app, either for the current site or for another origin, using a manifest URL and an optional manifest ID. web.dev says this replaces custom `beforeinstallprompt` handling with a consistent, built-in installation flow.

MDN's reference pages fill in the behaviour. The `install` element creates a button that, when pressed, instructs the browser to install a progressive web app, provided it is eligible. It is a declarative, browser-defined control, and MDN says it is a permission element. It uses the same installation confirmation dialog as the browser's built-in install feature. The equivalent method, `navigator.install()`, is the programmatic route, and MDN says it can be called with no options to install the current document as a PWA, or with a manifest URL and optional manifest ID.

MDN lists three usage contexts: installing the current site, installing one of a suite of apps from a landing page by pointing each element or call at a different manifest, and installing apps from another origin, such as a third-party app catalogue.

## Why it matters technically

The requirements are specific, according to MDN:
- **Installability.** MDN's element page says the app must have a valid manifest and be served over HTTPS or from localhost. The method page says only that the app must meet the basic PWA installability criteria.
- **A manifest ID.** The ID can come from an `id` field in the manifest. If the manifest has none, the browser uses the `start_url` as the ID, but you must then pass it in the element's `manifestId` attribute (or the method's `manifestId` option), and a mismatch makes installation fail. For the element, setting `manifestId` without `manifest` also fails. For the method, an options object without `manifest` causes a `TypeError`.
- **Top-level only.** MDN says the `install` element must be in a top-level browsing context and does not work inside an iframe, and that the method throws an `InvalidStateError` in an embedded iframe or during prerendering.
- **User activation.** For the method, MDN says a `NotAllowedError` is thrown if it is called without transient activation, so it has to run from something like a click handler.
- **Secure context.** MDN says the element is restricted to secure contexts, and the method page says the same for the method.

For the method's result, MDN says the promise fulfils with an empty object on success and may reject with an `AbortError` if the user or the browser aborts, or a `DataError` if the manifest or manifest ID is inadequate. It can also reject with a `TypeError` for invalid options, and MDN lists a `SecurityError` thrown when a Permissions Policy or sandbox disallows the call. The element reports through an interface that provides validity status, the manifest URL and ID, and events for validity changes and the installation result. For the ID mismatch case, MDN says the element's install result event reports `invalid-data`, where the method rejects with `DataError`.

On status, MDN marks the element as limited availability and experimental, meaning it is not Baseline, and marks `navigator.install()` as experimental. web.dev's roundup lists Chrome 158 for both features.

## What this means for frontend engineers

- **Treat it as an enhancement.** Because both features are experimental on MDN, keep your existing install path. Suggestion: feature-detect the method and fall back to the `beforeinstallprompt` flow you already have.
- **Fix your manifest first.** The ID rule is the common trap. MDN calls including an `id` field a best practice, so add one before experimenting.
- **Do not build it into an iframe.** Embedded widgets, such as an install button inside a third-party frame, will not work.
- **Handle the failures.** Plan for user dismissal and bad manifests: handle the main rejection types above, such as `AbortError` and `DataError`, and show a useful message.
- **Be careful with cross-origin installs.** MDN describes installing an app from another origin as a supported scenario, and says calls that pass a manifest involve an extra permission step for the calling site, which MDN's method page ties to a `web-app-installation` permission and Permissions Policy directive. If you run a catalogue, consider what you promise users about the apps you link to.

## Closing

web.dev describes the new features as a consistent, built-in flow replacing custom `beforeinstallprompt` handling. web.dev lists Chrome 158 for both and no other browser, and MDN marks both experimental, so for now this is for testing and progressive enhancement.
