---
title: "Firefox 162 adds regex buffer boundary assertions: what \\A, \\z and \\Z do"
description: "Firefox 162 supports new regex assertions for the start and end of a whole string in Unicode mode. What MDN says about using them with the m flag."
date: 2027-01-01
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 162 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/Firefox/Releases/162
  - title: "Buffer boundary assertion, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Buffer_boundary_assertion
  - title: "Input boundary assertion, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Input_boundary_assertion
aiAssisted: true
---

A small regular expression feature appears in the [Firefox 162 release notes for developers](https://developer.mozilla.org/en-US/Firefox/Releases/162) on MDN: the `\A`, `\z` and `\Z` buffer boundary assertions. Their main use, per MDN, is matching the start or end of the whole string when the `m` flag has changed what `^` and `$` mean.

## What happened

The release notes say `\A`, `\z` and `\Z` are now supported in regular expressions with the `u` or `v` flag. They describe `\A` as matching the start of the whole string and `\z` as matching its end, even when the `m` flag makes `^` and `$` match at line boundaries. `\Z` matches the end of the string like `\z`, and it also matches before a line break at the end of the string. The same notes say Firefox 162 was released on 8 December 2026.

## How they work, per MDN

MDN's page on buffer boundary assertions describes them as checking whether the current position is strictly at the start or end of the entire string, with `\Z` also allowing a trailing newline, regardless of the `m` flag. MDN says they are only supported in Unicode-aware mode, and it labels the feature experimental, with a note to check the browser compatibility table carefully before using it in production.

MDN defines the three precisely. `\A` asserts that the character to the left is out of bounds of the string, and `\z` asserts the same for the right. `\Z` is like `\z` but also matches before a line terminator or a `\r\n` sequence at the end of the string. All three are assertions, so they consume no characters. The page adds that they only make sense when no characters are expected on that side, so a pattern such as `f\Ao` can never match.

The companion page on input boundary assertions explains the contrast. There, `^` and `$` match the start and end of the input, and with the `m` flag they also match at line boundaries. MDN's note on that page says that to match the start and end of the entire string in `m` mode, you should use `\A` and `\z`.

## When to use them

MDN is direct about when not to: `\A` and `\z` are only useful when the `m` flag is used, and without it they behave just like `^` and `$`. If a pattern needs only line boundaries or only string boundaries, MDN recommends still using `^` and `$` and setting the `m` flag as needed, because they are more widely supported. The new assertions matter when one pattern needs both kinds of boundary. MDN notes you could technically use modifiers to switch the `m` flag on and off in different parts of a pattern, but says the escape sequences make the code much more readable.

MDN's first example matches line comments in source code, using `\A#!.*` for a hashbang that is only valid at the start of a file, alongside `^\s*\/\/.*` for comments on any line, with the `g`, `m` and `u` flags. MDN also names another use case: situations where you cannot modify the flags, such as regular expression search in text editors, where it says these cases usually enable `m` by default, so you use `\A` and `\z` to opt out. Its second example uses `\Z` for an end-of-file marker that allows an optional trailing newline, so that a pattern for `%%EOF` accepts `"%%EOF"`, `"%%EOF\n"` and `"%%EOF\r\n"` but not `"%%EOF\n\n"`.

## What this means for frontend engineers

- **Keep `^` and `$` as the default.** MDN recommends them where a pattern needs only one kind of boundary, because they are more widely supported.
- **Use the new assertions for mixed patterns.** If one regex needs both a whole-string anchor and a per-line anchor, `\A` or `\z` avoids modifier tricks, per MDN.
- **Remember the flag requirement.** MDN's buffer boundary page says they are only supported in Unicode-aware mode, and the release notes specify the `u` or `v` flag. MDN's own examples use `u`.
- **Check support before shipping.** MDN's buffer boundary page marks the feature experimental, and the sources read for this post cover Firefox 162 only, so this post makes no claim about other engines. Suggestion: test in every browser you target, or keep the older formulation until you have.
- **Mind the trailing newline.** `\Z` accepts one trailing line terminator, and MDN's example rejects a second, which is worth a unit test in file-format parsers.

## Closing

Buffer boundary assertions are a narrow tool, and MDN's guidance is restrained about using them. But for the mixed case, and for tools where the `m` flag is on by default, MDN presents them as the more readable option.
