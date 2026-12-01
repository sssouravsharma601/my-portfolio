---
title: "GitHub will reject OAuth redirect URIs that contain fragments"
description: From 1 February 2027 GitHub rejects OAuth requests whose redirect URI has a fragment. Why fragments are risky, who is affected and how to check your apps.
date: 2026-12-01
tags: [Security, Web Platform, Frontend]
sources:
  - title: Deprecating redirect URI fragments for OAuth and GitHub Apps, GitHub Changelog
    url: https://github.blog/changelog/2026-11-30-deprecating-redirect-uri-fragments-for-oauth-and-github-apps
  - title: URI fragment, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment
  - title: OAuth, Wikipedia
    url: https://en.wikipedia.org/wiki/OAuth
aiAssisted: true
---

A small line in a callback URL can cause a broken sign-in. On 30 November 2026 GitHub announced in its changelog that it is [deprecating redirect URI fragments for OAuth and GitHub Apps](https://github.blog/changelog/2026-11-30-deprecating-redirect-uri-fragments-for-oauth-and-github-apps). If your application registers a callback URL containing a `#`, it needs attention before February.

## What happened

According to the changelog, starting on 1 February 2027 GitHub will reject OAuth authorisation requests that use a redirect URI containing a URL fragment. GitHub's advice is to remove the fragment now. It gives two reasons. Redirect URIs with fragments are not part of the OAuth 2.0 specification, which it ties to RFC 6749 section 3.1.2.3, and they introduce a security risk, because a fragment can be used to intercept an authorisation code or token during a redirect.

Until enforcement begins, GitHub says you will see a warning in your app's settings, and users signing in through your app will see a caution message. After enforcement, developers will no longer be able to register or use a redirect URI that contains a fragment. The change applies to github.com on the Free, Team and Enterprise Cloud plans and does not apply to GitHub Enterprise Server.

## Why it matters technically

MDN's [page on URI fragments](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment) explains the part of the URL involved. The fragment is the last part of a URI, starting with `#`, and it identifies a specific part of a resource, such as a section of a document or a position in a video. Crucially, it is not sent to the server when the URI is requested; it is processed by the client after the resource has been retrieved. Browser features such as text fragments and media fragments use the same mechanism.

That client-side nature is one reason a fragment in a redirect URI can be awkward, though this is an inference rather than GitHub's stated reasoning. The authorisation server sends the user back to your registered address, and what happens to the fragment is decided by whatever runs in the browser at that moment. GitHub's changelog does not describe a particular attack, so it is worth being careful not to over-read it: the stated concern is that a fragment can be used to intercept an authorisation code or token during a redirect.

Redirects have a history as an attack surface for OAuth. Wikipedia's [OAuth article](https://en.wikipedia.org/wiki/OAuth) notes that OAuth 2.0 was published as RFC 6749 in October 2012. It adds that an IETF threat model for OAuth 2.0, RFC 6819, published in January 2013, outlines a threat called "Open Redirector", and that a variant described in early 2014 under the name "Covert Redirect" was reported by Wang Jing. Tightening what a redirect URI may contain fits that long-running theme.

## What this means for frontend engineers

The people most likely to be affected are those who build single-page applications. This is an assumption rather than something the changelog states, but an app that uses hash-based routing may well have registered a callback shaped like `https://app.example.com/#/auth/callback`. If that describes your app, a short checklist helps.

- **Look for the warning.** GitHub says a warning appears in your app's settings. Check every OAuth app and GitHub App your team owns, including old internal tools.
- **Search your registered callback URLs and your code.** Look for a `#` in the registered address and in the redirect URI your code sends with authorisation requests, since both should agree.
- **Move to a path-based callback.** Change the route in your router, register the new address and update the code that builds the request. Check that your hosting serves your application for the new path.
- **Test sign-in end to end in a staging environment.** The change affects the very first step of authentication, so test the full flow, including the return to the right page afterwards.
- **Keep return-state out of the redirect URI.** If the fragment was carrying "where to go next", store that state elsewhere, for example in session storage, and restore it after sign-in.
- **Check non-github.com installs separately.** The changelog says the change does not apply to GitHub Enterprise Server, so teams running both should not assume one policy covers both.

## Closing

Two months is enough time to fix this calmly, and the fix is usually small. The wider lesson is to treat registered redirect URIs as security configuration: keep them exact, minimal and reviewed, and be ready for providers to tighten what they accept.
