---
title: "Chrome 152 connection allowlists: a network sandbox for pages and workers"
description: Chrome 152 adds a Connection-Allowlist header that blocks a page's network connections by URL pattern. How it differs from CSP connect-src, and a rollout plan.
date: 2026-12-04
tags: [Frontend, Web Platform, Security]
sources:
  - title: "Connection allowlists: Secure your web application's network access, Chrome for Developers"
    url: https://developer.chrome.com/blog/connection-allowlist-announcement
  - title: "Content-Security-Policy: connect-src directive, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src
  - title: URL Pattern API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/URL_Pattern_API
aiAssisted: true
---

A Content Security Policy is the usual way to lock down a web app. Chrome's team says CSP is not designed to restrict where a page communicates, and Chrome 152 introduces a new header to address that for pages that run third-party or generated code. The feature was described in the Chrome team's [announcement](https://developer.chrome.com/blog/connection-allowlist-announcement) on 23 September 2026.

## What happened

According to Chrome, Chrome 152 introduces connection allowlists, a mechanism for creating a strict network sandbox for documents and workers. The motivation is data exfiltration: integrations such as third-party scripts and generated code raise the risk that sensitive information is sent to an unauthorised server.

You send a `Connection-Allowlist` response header listing the URL patterns a page may talk to. Chrome describes this as a deny-by-default firewall: before opening a connection the browser checks the destination against the list and blocks it at the network level if nothing matches. The policy is separate for each window or worker context.

## Why it matters technically

Chrome's post says CSP is good at controlling what a page can load and run but is not designed to restrict where a page communicates. It points to two gaps: CSP splits requests into types, which introduces excessive granularity when you just want a broad network boundary, and it does not exhaustively cover web platform APIs, omitting mechanisms such as DNS prefetch, navigations and WebRTC.

For comparison, MDN says the CSP [`connect-src` directive](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) restricts URLs loaded through script interfaces and lists the APIs it controls: the `ping` attribute on links, `fetch()`, `fetchLater()`, `XMLHttpRequest`, `WebSocket`, `EventSource` and `Navigator.sendBeacon()`. MDN labels it Baseline widely available. Its list of controlled APIs does not include every kind of connection Chrome's post names, such as DNS prefetch, navigations or WebRTC.

The patterns use the [URL Pattern API](https://developer.mozilla.org/en-US/docs/Web/API/URL_Pattern_API) syntax, which MDN says is based on `path-to-regexp` and supports literals, wildcards such as `/posts/*` and named groups. MDN marks that API Baseline 2025, newly available since September 2025.

The post shows the main controls:

```http
Connection-Allowlist: ("https://api.example.com/*" response-origin)
Connection-Allowlist: ("https://api.example.com/*"); redirects=allow; webrtc=allow
Connection-Allowlist-Report-Only: ("https://trusted.com/*"); report-to=security-endpoint
```

- `response-origin` adds the origin that served the response to the list.
- By default, redirects and WebRTC connections are blocked once an allowlist is enforced. You opt in with `redirects=allow` and `webrtc=allow`.
- The report-only header parses the policy and sends violation reports without blocking. You also need a `Reporting-Endpoints` header that maps the endpoint name to a URL.

## What this means for frontend and security engineers

- **Consider report-only mode first.** Chrome says report-only mode lets you monitor potential breakages without interrupting service. Reviewing reports from real traffic before enforcing is a sensible way to use it.
- **Isolate untrusted code.** Chrome's caution is to put untrusted code in a dedicated iframe and apply the header only to that iframe, so trusted code is not blocked by accident. The iframe should be cross-origin or sandboxed, otherwise same-origin scripting could bypass the restrictions.
- **Remember redirects.** Because redirects are blocked by default, a request that ends in a redirect, such as an API that redirects to a CDN or an authentication host, is blocked unless you opt in with `redirects=allow`.
- **Keep CSP.** Chrome says the feature can be used as a progressive enhancement to an existing CSP setup. Treat it as an addition to a policy that controls script sources rather than a replacement for one.
- **Check support before relying on it.** The announcement describes availability starting in Chrome 152 and the sources cited here say nothing about other browsers, so verify support in your target browsers before relying on it.
- **Test in DevTools.** Chrome says blocked requests appear in the Network panel and header parsing problems in the Issues tab.

The use cases Chrome lists are executing generated code in a web app, embedding third-party scripts or games, and putting a strict boundary around sensitive parts of an app.

## Closing

Chrome presents connection allowlists as a way to stop untrusted or compromised scripts from sending data to unauthorized servers. Because the control is new and the cited sources only describe Chrome, begin with report-only mode on the pages that run the least trusted code, and keep your existing CSP in place.
