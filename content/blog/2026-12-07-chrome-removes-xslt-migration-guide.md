---
title: "Chrome's XSLT removal: what changes in Chrome 158 and how to migrate"
description: Chrome plans to switch off client-side XSLT in Chrome 158, citing memory-safety risk. What is removed, the trial and policy exceptions, and how to migrate.
date: 2026-12-07
tags: [Frontend, Web Platform, Security]
sources:
  - title: Removing XSLT for a more secure browser, Chrome for Developers
    url: https://developer.chrome.com/docs/web-platform/deprecating-xslt
  - title: Chrome 152 beta, Chrome for Developers
    url: https://developer.chrome.com/blog/chrome-152-beta
  - title: XSLTProcessor, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/XSLTProcessor
aiAssisted: true
---

Client-side XSLT, the 1999 technology for turning XML into HTML inside the browser, is on its way out of Chrome. The plan in Chrome's own guide has been public since October 2025, and the removal date it gives, Chrome 158 on 17 November 2026, has now passed. If you maintain anything that serves XML with an XSLT stylesheet, or calls `XSLTProcessor` from JavaScript, this is the moment to check it. The sources used here describe the plan and do not confirm that the removal shipped exactly as scheduled, so verify against Chrome Platform Status.

## What happened

Chrome's guide, [Removing XSLT for a more secure browser](https://developer.chrome.com/docs/web-platform/deprecating-xslt), says Chromium has officially deprecated XSLT, including the `XSLTProcessor` JavaScript API and the XSLT processing instruction that links an XML document to a stylesheet. It gives this timeline:

- **Chrome 142 (October 2025):** early-warning console messages.
- **Chrome 143 (December 2025):** official deprecation, with warnings in the console and in Lighthouse.
- **Chrome 145:** Canary, Dev and Beta releases begin disabling XSLT by default as an early warning.
- **Chrome 146 (March 2026):** an enterprise policy goes live for testing.
- **Chrome 152 (August 2026):** an origin trial goes live, letting sites keep using the features past the removal date.
- **Chrome 158 (17 November 2026):** XSLT stops functioning in Stable for everyone except origin trial and enterprise policy participants.
- **Chrome 176 (17 August 2027):** the origin trial and enterprise policy stop working, and XSLT is disabled for all users.

The [Chrome 152 beta notes](https://developer.chrome.com/blog/chrome-152-beta) describe the deprecation trial as extending migration time by about nine months, "to Chrome 175". That differs by one version from the 176 in the guide, so check the current dates before you rely on either.

## Why it matters technically

Chrome's stated reason is security. The guide argues that the libraries behind XSLT, such as libxslt in Chromium browsers, are complex, ageing C and C++ code that is susceptible to memory-safety bugs such as buffer overflows, and it cites CVE-2025-7425 and an earlier 2022 vulnerability in the same library as examples. It says client-side XSLT is now rarely used, so these libraries get less scrutiny than the JavaScript engines, yet they process untrusted web content. MDN agrees on the direction: its [`XSLTProcessor` page](https://developer.mozilla.org/en-US/docs/Web/API/XSLTProcessor) advises avoiding the feature in new projects and says XSLT is a candidate for removal because browser implementations are highly susceptible to memory-safety vulnerabilities.

Two scope points from Chrome's guide matter for planning:

- Only XSLT is being removed. XML itself stays, and the `xml-stylesheet` processing instruction remains supported when it is used with CSS rather than XSLT.
- Chrome says it plans to move XML parsing from libxml2 to a memory-safe parser written in Rust, and intends this to be transparent to developers.

The guide also says the other two major browser engines support removing XSLT from the web platform.

## What this means for frontend engineers

Chrome's guide lists several migration paths, and the choice depends on how your site uses XSLT:

- **Move transformation to the server.** Render the HTML on the server and send that to the client. This suits sites built on XML and XSL, for which, Chrome says, there is no one-size-fits-all route.
- **Switch the endpoint to JSON.** Migrate server-side XML endpoints to JSON and build the DOM with JavaScript. Chrome points to the Fetch API and `DOMParser` as the modern replacements.
- **Use a JavaScript XSLT library.** Chrome's guide mentions client-side libraries that implement later versions of the standard than browsers do.
- **Use the polyfill.** The guide describes a WebAssembly-based polyfill that replaces `XSLTProcessor`, so existing code can keep working, plus a helper for XML documents that use the processing instruction.

Beyond the guide, these are this post's own suggestions:

- **Inventory first.** Search your code and any served XML for `XSLTProcessor` and `text/xsl`, including feeds, reports and internal tools that people open directly in a browser.
- **Treat the trial and policy as stop-gaps.** Chrome's own dates put the end of both in 2027, so they buy time rather than a fix.
- **Test with XSLT disabled.** Chrome's timeline says Canary, Dev and Beta releases begin disabling XSLT by default from Chrome 145, so pre-release channels are a sensible place to rehearse.

## Closing

Chrome's guide frames the removal as a security decision, with a published timeline and several migration options. The Stable removal date has passed, and by the guide's dates the trial and enterprise policy end in 2027. Check what you serve, pick one of the documented routes, and treat any dependency on the trial or enterprise policy as temporary.
