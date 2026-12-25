---
title: "Firefox 160 and 161: local speech recognition and custom clipboard formats"
description: "Firefox 160 adds desktop SpeechRecognition with on-device processing; Firefox 161 adds custom clipboard formats. What web.dev and MDN say, and what to test."
date: 2026-12-25
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in November, web.dev
    url: https://web.dev/blog/web-platform-11-2026
  - title: SpeechRecognition, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
  - title: ClipboardItem, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem
  - title: Clipboard API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API
aiAssisted: true
---

Two items in web.dev's [New to the web platform in November](https://web.dev/blog/web-platform-11-2026) are smaller than the CSS and API headlines, but this post picks them out for anyone building voice input or copy and paste: Firefox 160 adds the Web Speech API's speech recognition on desktop, processed on the device, and Firefox 161 adds custom clipboard formats to the Async Clipboard API.

## What happened

**Speech recognition.** web.dev says Firefox 160 introduces support for the `SpeechRecognition` interface of the Web Speech API on desktop platforms. It says Firefox processes speech-to-text conversion locally on the user's device in 40 languages without sending audio to a remote server, and that cloud recognition and Firefox for Android are not supported. web.dev's support table for the feature lists Chrome 139, Edge 139, Firefox 160 and Safari 14.1. That is interface-level data, and web.dev's text attributes the local, desktop-only behaviour to Firefox 160. It also notes that its compatibility data comes from MDN and may not yet reflect very recent releases.

**Custom clipboard formats.** web.dev says Firefox 161 adds support for custom clipboard formats in the Async Clipboard API, through `Clipboard.write()` and `Clipboard.read()`, joining Chrome. A custom format is a MIME type prefixed with "web ", for example "web text/x-my-format", and web.dev says it can only be read by pages that share the same origin as the page that wrote it. The table for this feature lists Chrome 104, Edge 104 and Firefox 161, with Safari shown as not supported.

## Why it matters technically

MDN's page for `SpeechRecognition` explains why local processing matters. It warns that on some browsers, speech recognition uses a server-based engine by default, so audio is sent to a web service and recognition will not work offline unless you require on-device recognition using `processLocally`. That property, MDN says, specifies whether recognition must be performed locally on the user's device. The interface also has `SpeechRecognition.available()`, which checks whether the specified languages are available, and `SpeechRecognition.install()`, which installs the required language packs for on-device recognition. MDN marks the interface as limited availability, not Baseline, and notes that some parts may have varying levels of support. How these members behave in Firefox 160 is not described in web.dev's item, so test them rather than assuming.

For the clipboard, MDN's `ClipboardItem` page says a representation can use a custom format, a MIME type prefixed with "web " for data that has no standard representation, and marks `ClipboardItem` itself as Baseline widely available since June 2024. MDN's [Clipboard API overview](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) adds the detail. It says the prefix lets a web app define its own format without colliding with the operating system's native formats or another site's custom formats, and that custom formats can preserve information a standard representation cannot, such as structured metadata. An app that recognises its own format can paste it without data loss, while other apps still receive whichever standard representations you also provide. MDN says support for custom formats currently varies by browser, so you should check browser compatibility and `ClipboardItem.supports()` before relying on one. It also says you can use `supports()` to check whether a particular format is supported.

MDN's overview has a security note worth keeping in mind: custom formats are stored on the system clipboard under names that any site or native application can write to, so data in a custom format might not have been written by your app and should be validated before use. It also says pages can only read custom formats written by a same-origin page, and that data from native applications and other browsers has an opaque origin, so its custom formats cannot be read.

## What this means for frontend engineers

- **Prefer local recognition when privacy matters.** web.dev says Firefox's implementation processes audio on the device. MDN's `processLocally` property is the documented way to require this. Suggestion: set it when your use case involves sensitive speech and handle the case where it is unavailable.
- **Feature-detect and install language packs.** MDN documents `available()` and `install()` for on-device recognition. Suggestion: check availability for the user's language before starting, and show a clear message when it fails, since web.dev says cloud recognition is not supported in Firefox.
- **Do not assume parity across platforms.** web.dev says Firefox for Android is not supported, and MDN calls the interface limited availability.
- **Write a standard representation too.** MDN says other apps still receive whichever standard representations you provide. Suggestion: treat the custom format as an enhancement for your own app and keep the plain text or image fallback.
- **Use `ClipboardItem.supports()`.** MDN says to check it, along with browser compatibility, before relying on a custom format.
- **Validate what you read.** MDN says custom-format data might not have been written by your app, so validate it before use.
- **Remember the same-origin limit.** Per web.dev and MDN, only pages sharing the writing page's origin can read a custom format.

## Closing

In both cases, this post's suggestion is feature detection and a graceful fallback, which is what MDN's guidance on `available()` and `supports()` points to.
