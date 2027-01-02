---
title: "Firefox 162 exposes the mouse Back and Forward buttons to page scripts"
description: "Firefox 162 now fires mouse events for buttons 4 and 5 on desktop. What MDN says about button values, auxclick and cancelling back and forward navigation."
date: 2027-01-02
tags: [Frontend, Web Platform]
sources:
  - title: Firefox 162 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/Firefox/Releases/162
  - title: "MouseEvent: button property, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button
  - title: "Element: auxclick event, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/Element/auxclick_event
aiAssisted: true
---

MDN describes the fourth and fifth mouse buttons as typically the Browser Back and Browser Forward buttons, if present. The [Firefox 162 release notes for developers](https://developer.mozilla.org/en-US/Firefox/Releases/162) on MDN describe a change: Firefox now fires mouse events for them. The notes give the release date as 8 December 2026.

## What happened

According to the release notes, mouse buttons 4 and 5, typically the Browser Back and Browser Forward buttons if present, now fire `mousedown`, `mouseup` and `auxclick` events on desktop. The `MouseEvent.button` property is set to 3 and 4 respectively. The notes add that calling `preventDefault()` on the `mouseup` event, but not on `auxclick`, stops the back or forward navigation, so you can use the buttons for your own actions.

## What MDN documents

MDN's page on `MouseEvent.button` says the property indicates which button was pressed or released to trigger the event, and lists the values: 0 for the main button, 1 for the auxiliary button such as the wheel or middle button, 2 for the secondary button, 3 for the fourth button, typically the Browser Back button, and 4 for the fifth, typically the Browser Forward button. It notes that users can configure buttons differently, for example left-handed users may have button actions reversed, and that some pointing devices have one button while others map many buttons to different functions. It also says not to confuse `button` with the `buttons` property, which indicates which buttons are pressed for all mouse event types.

MDN's page on the `auxclick` event says it fires on an element when a non-primary pointing device button, any button other than the primary one, has been pressed and released within the same element, and that it fires after `mousedown` and `mouseup`. The page labels the event Baseline 2024, newly available, and says its event type is a `PointerEvent`. On default actions, it says that for the vast majority of browsers that map middle click to opening a link in a new tab, including Firefox, the behaviour can be cancelled by calling `preventDefault()` in an `auxclick` handler, and that on elements without input or navigation support you may need to prevent the default of `mousedown` or `pointerdown` for other actions such as autoscroll on Windows or clipboard paste on Linux.

## Why it matters technically

The release notes are specific about where to cancel: `mouseup` stops the back or forward navigation, and `auxclick` does not. MDN's auxclick page describes cancelling the middle click's new-tab behaviour in an `auxclick` handler, but it does not cover buttons 3 and 4. This post's reading is that a handler written from the auxclick guidance may therefore not do what you expect for these two buttons, so test it in Firefox 162 before relying on it.

## What this means for frontend engineers

- **Handle the button values explicitly.** MDN says 3 is typically Back and 4 is typically Forward, so a switch on `event.button` should cover them rather than falling through to an unknown-button branch.
- **Cancel on `mouseup`.** Per the release notes, `preventDefault()` on `mouseup` stops the navigation, while doing it on `auxclick` does not.
- **Do not break navigation by accident.** Suggestion: only cancel when your interface has a clear alternative action, because users expect the Back button to go back.
- **Remember configurations differ.** MDN notes that buttons may be configured differently and some devices have only one button, so treat the values as typical rather than guaranteed.
- **Test on desktop in Firefox.** The release notes say the change applies on desktop, and this post makes no claim about other browsers or mobile.

## Closing

This is a small change with an outsized potential for surprise, because it touches navigation that users rely on. The release notes give the rule for cancelling it, and the MDN pages on `button` and `auxclick` supply the button values and general event behaviour.
