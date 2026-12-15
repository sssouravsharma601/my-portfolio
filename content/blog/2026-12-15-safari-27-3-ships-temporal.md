---
title: "Safari 27.3 ships Temporal: what changes for JavaScript dates and times"
description: Safari 27.3 adds the Temporal API, a built-in replacement for Date. What its types are, how time zones are handled, and what to check before adopting it.
date: 2026-12-15
tags: [Frontend, Web Platform]
sources:
  - title: WebKit Features for Safari 27.3, WebKit
    url: https://webkit.org/blog/18661/webkit-features-for-safari-27-3/
  - title: Temporal, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal
  - title: Temporal.ZonedDateTime, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime
aiAssisted: true
---

JavaScript's `Date` object has frustrated developers for decades, and Temporal, which MDN describes as designed to replace it, has now shipped in Safari. On 14 December 2026 the WebKit team published [WebKit Features for Safari 27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/), which says the release adds support for Temporal, "one of the biggest additions to JavaScript in years", among 87 new features and 435 bug fixes.

## What happened

WebKit says Safari 27.3 supports the Temporal API for dates and times. The same post lists several other JavaScript additions in the release: new iterator helpers, including `includes()`, `join()`, `chunks()`, `windows()` and `Iterator.zip()`; Explicit Resource Management with `using`; `import defer`; importing a text file as a string with the `type: "text"` import attribute; and `BigInt` support in `Intl.PluralRules`. It also lists a large set of CSS and HTML changes, which this post does not cover.

## Why it matters technically

WebKit's argument is that "a date" can mean different things: a birthday is a day on the calendar, a sent message is an exact moment, and a meeting is a time on the clock in a particular place. It says `Date` treats all of them as one thing, a single moment measured in UTC to the millisecond. Temporal gives each kind of value its own type:

- A `PlainDate` is a day on the calendar, with no time and no time zone.
- An `Instant` is an exact moment.
- A `ZonedDateTime` is a time in a specific place, so it handles daylight saving time.

WebKit adds that Temporal values are immutable, that months are numbered 1 to 12, that date arithmetic behaves as expected, with one month added to 31 January 2026 giving 28 February, and that Temporal works with `Intl` and supports non-Gregorian calendars. Its example shows why the type matters: adding a day to a 9 AM New York meeting keeps it at 9 AM across the clock change, whereas adding 24 hours moves it to 10 AM.

MDN's [Temporal overview](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) describes it as designed as a full replacement for `Date`, with more than 200 utility methods across several classes. It says `Temporal` is not a constructor, and that all its properties and methods are static, like `Math`. MDN calls a fundamental design flaw of `Date` that it exposes so many methods on the same object that developers are often confused about what to use. Its page on [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) says it combines an instant, a time zone and a calendar system, and is the only Temporal class that is time zone-aware. It warns that you can no longer assume a day has 24 hours, and that in the worst case an entire day may be missing from the local calendar.

MDN's banners on both pages say the feature is not Baseline, because it does not work in some of the most widely used browsers.

## What this means for frontend engineers

- **Do not drop your date library yet.** MDN says Temporal is not Baseline, and these sources do not describe support in other browsers, so check your own support targets first.
- **Choose the type that matches the data.** WebKit describes `PlainDate` as a day on the calendar and `ZonedDateTime` as a time in a specific place; matching each to your data follows from that. This post suggests auditing where your code stores a calendar date as a UTC timestamp.
- **Test daylight saving transitions.** MDN warns that a day may not have 24 hours, so this post suggests checking scheduling code that assumes it does.
- **Use the migration material.** MDN points to a cookbook of snippets that includes migrating from `Date` to Temporal.
- **Suggestion: feature-detect and isolate.** Wrap Temporal use behind a small module so a polyfill or fallback can be swapped in.
- **Suggestion: watch bundle size and serialisation.** Date values often cross the network as strings, so decide how each Temporal type will be serialised in your APIs.

## Closing

Temporal answers a long-standing complaint by making the kind of date or time explicit in the type. Safari 27.3 is described by WebKit as a major JavaScript addition, but MDN's not-Baseline banner is a reminder that production use needs support checks. This post's suggestion is to learn the types now and adopt them where your browser targets allow.
