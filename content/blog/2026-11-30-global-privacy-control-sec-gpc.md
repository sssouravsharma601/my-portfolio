---
title: "Global Privacy Control: what the Sec-GPC signal means for your site"
description: WebKit now lets apps switch on Global Privacy Control. How the Sec-GPC header and navigator.globalPrivacyControl work, and what servers and scripts should do.
date: 2026-11-30
tags: [Web Platform, Frontend, Security]
sources:
  - title: Global Privacy Control (GPC) WebKit API, WebKit
    url: https://webkit.org/blog/18646/global-privacy-control-gpc-webkit-api/
  - title: Global Privacy Control (GPC), W3C Working Draft
    url: https://www.w3.org/TR/gpc/
  - title: "Navigator: globalPrivacyControl property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/globalPrivacyControl
aiAssisted: true
---

Global Privacy Control, usually shortened to GPC, is a browser signal that tells a website a person does not want their data sold or shared. On 18 November 2026 the WebKit team published a [post on a new WebKit API for GPC](https://webkit.org/blog/18646/global-privacy-control-gpc-webkit-api/), and it is a good prompt to check how your own site treats the signal.

## What happened

According to the post, as of iOS, iPadOS, visionOS and macOS 27 there is a WebKit API to enable GPC, an emerging web standard in the post's words. Developers who embed web content with `WKWebView`, or with `WebPage` for SwiftUI, can add their own user setting to control it.

The mechanism is a new `WKWebpagePreferences` property, `globalPrivacyControlEnabled`. Setting it on the preferences object returned from the navigation-policy delegate opts that navigation into GPC, and it applies to the whole document tree produced by the navigation. Once enabled, both `navigator.globalPrivacyControl` and the `Sec-GPC: 1` request header are active for the main frame, its subframes and their subresources. The Swift `WebPage` API offers the same capability as `isGlobalPrivacyControlEnabled`. The post also points out that the California Attorney General's page on the California Consumer Privacy Act lists the right to opt out of the sale or sharing of personal information, including via GPC.

## Why it matters technically

The [W3C Working Draft](https://www.w3.org/TR/gpc/) is precise about the signal. Published on 24 September 2026 by the Privacy Working Group, it defines a signal sent over HTTP and through the DOM that conveys a person's request that websites and services not sell or share their personal information with third parties. The document says it is a draft and should not be cited as anything other than work in progress.

Three details in the draft are worth knowing:

- **The header.** The field is `Sec-GPC` and its value is exactly `1`. A user agent must not send the header if the preference is off. A server must ignore the header unless the value is exactly `1`, and if there are several `Sec-GPC` headers and at least one is exactly `1`, it must treat the request as having a single header with that value. Intermediaries must not remove a header set to `1`, although they may remove other values.
- **No extensions.** The header is deliberately defined without an extension mechanism, because experience with similar headers shows that people test them by string equality rather than by parsing.
- **Caching per navigation.** The preference is cached on each top-level navigation, so a change made mid-page is not reflected until the next navigation.

On the client, the draft defines `navigator.globalPrivacyControl`, which is available in both regular and worker contexts. [MDN's page](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/globalPrivacyControl) describes it as a read-only property that is `true` if the user explicitly does not consent to the sale or sharing of their data, and `false` if they grant consent or have not indicated a preference. Its value reflects the `Sec-GPC` header. MDN also marks the property as limited availability and not Baseline, which means you cannot assume every visitor's browser exposes it.

The draft also describes an optional support resource: an origin may serve `/.well-known/gpc.json`, a JSON object with a `gpc` member (`true` or `false`) and a `lastUpdate` date, to state whether it intends to abide by GPC requests at least as far as it is legally obliged. It adds that the resource is not intended to convey whether the origin abides by GPC requests from the user agent accessing it.

## What this means for frontend engineers

The draft says that, absent regulatory or legal requirements, websites may interpret the signal as they find most appropriate, and that it may have legal effects depending on where the person is and which laws apply. It is also clear about scope: GPC is not designed to exercise deletion rights, nor to address data collection or ad targeting within the same context. Settle the policy with your legal and privacy colleagues; engineers own the plumbing.

- **Prefer the header on the server.** Because `navigator.globalPrivacyControl` has limited availability, the request header is the more dependable place to read the preference.
- **Check the exact value.** The draft says a server must ignore the header unless its value is exactly `1`, so a strict comparison is the right test:

```js
const gpc = request.headers.get("Sec-GPC") === "1";
```

- **Check how your framework exposes repeated headers.** If several `Sec-GPC` headers arrive and at least one is exactly `1`, the draft says to treat the request as having one header with that value. Make sure your stack does not hide that case.
- **Carry the preference downstream.** If a request hands the visitor to analytics, tag managers or advertising partners, the signal should reach them, subject to whatever your legal advice and contracts require. A script that checks the preference only on one page is easy to bypass by accident.
- **Respect the per-navigation caching.** The draft defines `navigator.globalPrivacyControl` as fixed per top-level navigation, so a script that reads it once will match the document's cached value.
- **Test it.** WebKit's API means native apps that embed web views can now send the signal too, so test your flows with it switched on rather than assuming only desktop browsers do.

## Closing

GPC is a small signal with real consequences, and it is still a working draft. Read it on the server, apply it consistently across your own code and your partners' scripts, and record the decision. WebKit's new API means more visitors, including those inside apps, may send it.
