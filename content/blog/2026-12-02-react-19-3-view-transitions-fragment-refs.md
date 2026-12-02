---
title: "React 19.3: stable View Transitions and Fragment Refs, plus Trusted Types"
description: React 19.3 stabilises View Transitions and Fragment Refs and adds Trusted Types support. What each does and what frontend teams should check before upgrading.
date: 2026-12-02
tags: [Frontend, Web Platform, Security]
sources:
  - title: React 19.3, React Blog
    url: https://react.dev/blog/2026/09/09/react-19-3
  - title: View Transition API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
  - title: Trusted Types API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API
aiAssisted: true
---

React 19.3 was announced on the [React blog](https://react.dev/blog/2026/09/09/react-19-3) on 9 September 2026, and it was the most recent release post there when this was written. It is not breaking news, but it contains a few changes that affect everyday frontend work, so it is worth a careful read if you have not yet upgraded.

## What happened

The headline is that two features shared as experimental last year, View Transitions and Fragment Refs, are now stable. The release also adds a `browser` API for opting components out of server rendering and integrates with the browser's Trusted Types API. A smaller change lets Server Components render a Context directly, rather than through a separate wrapper component.

## Why it matters technically

**View Transitions.** The new `ViewTransition` component animates elements as they enter, exit, move or resize, using the browser's View Transition API. React picks the animation from how the tree changed: enter, exit, update, or share, where a named transition is removed in one place and added in another. Only updates marked as Transitions animate, because other updates are treated as urgent and appear immediately. State updates inside `startTransition`, a Suspense reveal, and updates from `useDeferredValue` all qualify. By default React uses a cross-fade, and you can customise it with CSS classes or the Web Animations API through event props. The post notes it currently works only in the DOM.

MDN's [View Transition API page](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) explains why this matters. It says view transitions help reduce cognitive load and perceived loading latency, and that building them by hand has historically meant significant CSS and JavaScript, with accessibility problems such as lost reading position and focus confusion.

The integration with Suspense comes with guidance worth following: fallbacks should appear immediately without animation, a fallback should animate into its final content, and children that do not suspend should appear immediately. The post also describes `addTransitionType` for varying the animation for the same state update, for example a carousel moving forwards or backwards.

**Fragment Refs.** You can now pass a ref to a Fragment and receive an instance that works on the Fragment's DOM children as a group, without adding a wrapper element. According to the post, it can manage events on first-level children, move focus across nested children, connect an IntersectionObserver or ResizeObserver, and measure or scroll to the children. This helps when a component renders sibling nodes or does not forward its own ref.

**`browser`.** Calling `use(browser())` opts a component out of server rendering. The post says it suspends on the server, so the nearest Suspense fallback appears in the HTML, but not on the client. It can be called conditionally, for example only when a data hook has no initial data.

**Trusted Types.** When a site enforces Trusted Types with the `require-trusted-types-for 'script'` Content Security Policy directive, the browser requires values passed to injection sinks such as `innerHTML` to be typed objects created by your policies. The post says React previously coerced values to strings before passing them to the DOM, turning those objects back into plain strings the browser would reject. React now passes them through without coercion. MDN's [Trusted Types page](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API) describes the API as something that can help protect against client-side cross-site scripting, marks it Baseline 2026 Newly available since February 2026, and stresses that the API does not supply a policy: you define your own.

## What this means for frontend engineers

- **Animate sparingly.** Stable does not mean every update should move. The Suspense principles above keep cached UI instant, which protects perceived performance.
- **Check reduced-motion and accessibility.** MDN highlights the accessibility pitfalls of hand-built transitions. Test your animations with reduced motion enabled and with keyboard focus, whichever library produces them.
- **Use Fragment Refs instead of wrapper elements** where a wrapper would disturb layout, but remember they act on first-level children for measurement and events.
- **Be deliberate with `browser`.** Opting out of server rendering moves content out of the initial HTML, which can matter for what users see on first load. Use it where server output genuinely cannot be meaningful.
- **Revisit your Trusted Types rollout.** If React's string coercion blocked a policy before, re-test. You still need a real policy; React passing values through does not sanitise anything.
- **Upgrade in a branch and test.** The post lists a changelog, so read it for anything touching your own components, then test with your build and any libraries that wrap React's DOM behaviour.

## Closing

React 19.3 moves two long-running experiments into stable and removes a friction point for teams adopting Trusted Types. The sensible path is a measured upgrade: adopt the features where they remove code or risk, and keep animation and server-rendering opt-outs to the places that justify them.
