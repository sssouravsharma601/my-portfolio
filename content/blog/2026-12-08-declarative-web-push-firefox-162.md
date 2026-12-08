---
title: "Declarative Web Push arrives in Firefox 162: notifications without a service worker"
description: Firefox 162 supports Declarative Web Push, which shows notifications without service worker code. How the message format works and what is still draft.
date: 2026-12-08
tags: [Frontend, Web Platform, Security]
sources:
  - title: Firefox 162 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162
  - title: Meet Declarative Web Push, WebKit
    url: https://webkit.org/blog/16535/meet-declarative-web-push/
  - title: Push API, W3C Working Draft
    url: https://www.w3.org/TR/push-api/
aiAssisted: true
---

In the original Web Push model, push messages are delivered to a service worker, which can use the message to update local state or display a notification. Firefox 162, released on 8 December 2026 according to its [release notes on MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162), adds support for a different model, Declarative Web Push, which WebKit described in a March 2025 post and which also appears in the Push API Working Draft.

## What happened

MDN's notes say Declarative Web Push is now supported in Firefox 162, allowing pages to subscribe to push notifications using a link element with `rel="push"`, without a service worker registration step in JavaScript. That is all the notes say about it, so the details below come from the other two sources.

WebKit's post [Meet Declarative Web Push](https://webkit.org/blog/16535/meet-declarative-web-push/), dated 27 March 2025, explains the design. It says the feature lets developers request a push subscription and display user-visible notifications without an installed service worker, and describes it as more energy efficient and more private by design.

## Why it matters technically

WebKit's argument starts from two problems with the original model. First, WebKit requires every push to result in a visible notification and revokes a push subscription if the service worker's handler does not show one, even though bugs, networking or device conditions may not be the script author's fault. Second, WebKit's Intelligent Tracking Prevention (ITP) deletes website data for sites not visited in a while, including service worker registrations, which WebKit says would render a push subscription useless. WebKit presents declarative push as the answer to both: the message itself describes the notification, and removing the service worker registration does not affect the subscription.

The [W3C Push API Working Draft](https://www.w3.org/TR/push-api/) of 21 November 2026 defines the format in a section on declarative push messages:

- The message data is a JSON document that the browser understands, and it opportunistically parses each incoming message to check.
- The `web_push` member is required and must be the integer 8030, which distinguishes it from other JSON.
- A `notification` object is required, with a required `title` and a required `navigate` URL, plus optional members analogous to the Notifications API such as `body`, `icon`, `tag` and `actions`.
- A `mutable` flag, when true, causes a push event to be dispatched to a service worker, if there is one, containing the notification described by the message.

The draft says a service worker can still be involved, and that the declarative message then serves as a backup, for instance if the worker was evicted under storage pressure. WebKit's post describes a related fallback: if a service worker fails to show a replacement notification in time, the declarative notification is displayed. WebKit adds that, because a visible notification is always shown, browsers do not need to apply their silent-push penalties to these messages. WebKit also says its implementation exposes `pushManager` on the window object, so subscription management does not need a service worker.

## What this means for frontend engineers

- **Treat the format as draft.** The W3C document is a Working Draft, so details could still change.
- **Start sending the standard JSON.** WebKit says most push messages are already JSON describing a notification, and that sending the declarative format while updating your service worker to read it keeps messages backwards compatible, because older browsers handle them in JavaScript as before.
- **Do not assume identical subscription APIs.** MDN's Firefox note describes subscribing with a link element, while WebKit's post describes `window.pushManager`. The sources do not say whether each browser supports both, so test your subscription path in each target browser.
- **Plan for apps that cannot put content in the push.** WebKit notes that some apps, for example ones that keep decryption keys only on the device, cannot send visible content through push services. WebKit says code is needed to process the message in such cases, and that in the web version a service worker fills that role, with the declarative content as the fallback.
- **Suggestion: validate your `navigate` URLs.** The field is required and defines where a click goes, so generate it server-side from trusted data rather than from user input.
- **Suggestion: keep payloads minimal.** Because the notification text travels in the push message, avoid putting sensitive details in it.

## Closing

According to WebKit, Declarative Web Push lets the browser show a notification even when no script is available to run. MDN reports Firefox 162 support, and the Working Draft gives the message format a shape. This post suggests to send the standard message format while keeping your service worker, as WebKit describes, and to recheck the details when the specification is finalised.
