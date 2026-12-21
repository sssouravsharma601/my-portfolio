---
title: "Testing Chrome extensions like a user: toolbar click emulation in Puppeteer and CDP"
description: "Chrome added Extensions commands to the DevTools Protocol so Puppeteer can trigger an extension icon click on a page. How it works and what to test."
date: 2026-12-21
tags: [Frontend, Web Platform]
sources:
  - title: Debug Chrome extensions end to end with Puppeteer and Chrome DevTools for agents, Chrome for Developers
    url: https://developer.chrome.com/blog/debug-extensions-puppeteer-devtools-agents
  - title: permissions manifest key, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/permissions
  - title: action API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/action
aiAssisted: true
---

The Chrome team's post [Debug Chrome extensions end to end with Puppeteer and Chrome DevTools for agents](https://developer.chrome.com/blog/debug-extensions-puppeteer-devtools-agents), published on 15 December 2026, describes a gap in extension testing and the fix. If you build or maintain browser extensions, this post's reading is that it opens up a more realistic way to write end-to-end tests.

## What happened

According to Chrome, Puppeteer and Chrome DevTools for agents can now trigger an extension's action the way a user does, by clicking the extension's toolbar icon. The post says automated tests previously could not open an extension's real popup, or test features that depend on the active tab.

The reason, Chrome explains, is that the Chrome DevTools Protocol had no command for that click, so libraries built on it did not either. The usual workarounds were to open the popup's HTML file in a normal tab or to call `chrome.action.openPopup()` from the service worker. Chrome says both display the popup but neither reproduces a user click.

That matters because of what a click grants. MDN's WebExtensions documentation describes the general permission: when a user interacts with an extension that has the `activeTab` permission, the extension is granted extra privileges for the tab where the interaction happened, which lets it act on the current page without broad host permissions. The Chrome-specific behaviour comes from Chrome's post, which says that without a user click the permission is not granted, and that opening the popup with Puppeteer's `page.goto()` makes the popup page the active tab, so a call such as `chrome.tabs.query` returns the popup instead of the user's page. Chrome's conclusion is that tests could pass even when the extension did not behave the same way for users.

## Why it matters technically

Chrome added two commands to the experimental Extensions domain in the protocol: `Extensions.getExtensions`, which lists unpacked extensions with details such as ID, name, version, path and enabled status, and `Extensions.triggerAction`, which runs an extension's default action on a tab, given the extension ID and the tab's target ID. Puppeteer wraps this in an extension object with a method that triggers the action on a page, after which the test waits for the popup target and attaches to it. Chrome's example launches with extensions enabled, installs an unpacked extension, triggers the action on a loaded page and then waits for the popup.

MDN's page for the action API documents the cross-browser API, which MDN notes is based on Chromium's `chrome.action`. It says a popup, if specified, is shown when the user clicks the icon, and that if there is no popup an event is dispatched to the extension instead. Chrome's post says the click can open a popup or side panel, or send a `chrome.action.onClicked` event to the service worker.

The post requires Chrome 149 or later and Puppeteer 26.0.0 or later for the click emulation.

## What this means for frontend engineers

- **Replace the popup-in-a-tab workaround.** This is this post's advice, not Chrome's. If your tests load the popup page directly, they may be testing a different situation from the user's. Suggestion: add at least one end-to-end test that triggers the action on a real page.
- **Test activeTab flows explicitly.** An extension that relies on the `activeTab` permission to read or modify the current page after a click is exposed to this gap. Chrome's description of the failure, passing tests for behaviour users do not see, is the case to guard against.
- **Use the agent workflow with care.** Chrome walks through a sample extension where an agent finds two problems in a popup that never leaves its loading state: a request returning an authorisation error because the extension sends no bearer token, and code that parses the response as JSON before checking whether it succeeded. Chrome says the agent could have found the second by reading the code, but not the first, because the change was on the server and only visible in network traffic. That is Chrome's example of agent behaviour, and it notes agents are non-deterministic.
- **Mind secrets.** Chrome warns that `chrome.storage.local` is not encrypted, and that you should not paste production secrets into an agent prompt.
- **Lock the fix in.** Chrome recommends turning the agent's check into a Puppeteer test that runs in continuous integration, to catch regressions.

## Closing

The change is small, two new protocol commands and their Puppeteer wrapper, but it addresses a mismatch Chrome describes between how extensions were tested and how users use them. Check your own suite for tests that pass only because they never click the icon.
