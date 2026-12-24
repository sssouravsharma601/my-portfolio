---
title: "WebTransport in November: graceful draining, reliability checks and stream hints"
description: "web.dev lists Chrome 158 and Firefox 160-161 WebTransport updates. How draining, reliability and anticipated streams work, per MDN, and what to test."
date: 2026-12-24
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: WebTransport, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebTransport
  - title: "WebTransport: draining property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebTransport/draining
  - title: "WebTransport: reliability property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebTransport/reliability
  - title: "WebTransport: anticipatedConcurrentIncomingUnidirectionalStreams property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebTransport/anticipatedConcurrentIncomingUnidirectionalStreams
aiAssisted: true
---

web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026), published on 14 December 2026, lists a broad set of WebTransport updates across Chrome 158, Firefox 160 and Firefox 161. This post picks two that could change how you write resilient real-time code: a way to learn that a session is about to be retired, and a way to tell whether a connection can send unreliable data.

## What happened

According to web.dev, Chrome 158 adds `WebTransport.draining`, a promise that resolves when a server signals that a session is retiring, along with `WebTransport.reliability` and `WebTransport.supportsReliableOnly`. web.dev says that, joining Firefox and Safari, these properties are now supported across all major browsers. It also says Chrome 158 and Firefox 161 add `anticipatedConcurrentIncomingUnidirectionalStreams` and `anticipatedConcurrentIncomingBidirectionalStreams`, with matching constructor options, which let an application hint at the server stream concurrency it expects. Together with Safari, web.dev says those options are supported across all major browsers.

web.dev adds that Firefox 160 brings a `headers` constructor option and `WebTransport.responseHeaders`, replaces two removed non-standard high-water-mark properties with `incomingMaxBufferedDatagrams` and `outgoingMaxBufferedDatagrams`, adds a `datagramsReadableType` option for byte-stream reading, and updates `exportKeyingMaterial()` to require a context and accept an output length.

MDN's overview describes the interface as letting a user agent connect to an HTTP/3 server, initiate reliable and unreliable transport in either or both directions, and close the connection when done. MDN's overview page carries Baseline 2026 Newly available, since March 2026, with a note that some parts of the feature may have varying levels of support, and its page for `reliability` carries the same label since November 2026.

## Why it matters technically

**Draining.** MDN says a session enters the draining state when signalled by the server, for example because the server is rebalancing load across backend instances, enforcing a maximum session lifetime or restarting. Draining is only a request: either endpoint may keep using the session and may still open streams or send datagrams, but the expectation is that the application starts wrapping up and closes soon. MDN's example awaits `transport.draining`, then opens a replacement session so an ongoing feed is not interrupted, switches new data to it and closes the old one. MDN notes that awaiting the promise does not trigger any action in itself.

**Reliability.** MDN says `reliability` indicates whether the connection supports reliable transports only, or also unreliable transports such as UDP. Its values are `pending` (before the connection is established), `reliable-only` and `supports-unreliable`. MDN's example waits for `transport.ready`, after which the value is known, and branches on it. The static `supportsReliableOnly` returns whether the browser supports sessions over exclusively reliable transports.

**Anticipated streams.** MDN explains that a server can open only as many unidirectional streams as the browser allows, and that at the start of a session the browser always allows at least 100. Applications that expect more, such as a server that sends each game update or media segment on its own stream, can set the anticipated number, an integer from 0 to 65535 (or `null` for no hint), so the browser can raise its limit in advance and avoid delays when many streams open at once. MDN says it is a hint, not a guarantee, that a value below 100 does not reduce the initial number, and that it can be changed after the transport is created.

## What this means for frontend engineers

- **Handle draining in long-lived sessions.** Suggestion: add a `draining` handler wherever a session carries live data, and make the replacement session start before the old one closes, as MDN's example does.
- **Branch on `reliability`, not on user agent.** Suggestion: check the property after `ready`, and send latency-sensitive data as datagrams only when it reports `supports-unreliable`. Keep a reliable fallback path.
- **Size stream hints deliberately.** Suggestion: if your server opens many streams at once, set the anticipated count at construction. Do not rely on it for correctness, because MDN calls it a hint.
- **Check support before relying on specifics.** web.dev's "all major browsers" statement covers the properties it names. The Firefox 160 changes it lists are described there as joining Chrome in some cases, so test the exact members you use.
- **Mind the server side.** MDN describes draining as signalled by the server, so in this post's reading the client feature only helps if your server implementation sends the signal.

## Closing

These changes give applications a way to end sessions gracefully, check reliability and tune server-heavy stream patterns. In this post's view, the shutdown and failure paths are the first ones to test.
