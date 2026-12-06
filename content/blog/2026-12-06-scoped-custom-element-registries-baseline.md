---
title: "Scoped custom element registries reach Baseline: easing web component name clashes"
description: Firefox 159 completed support for scoped custom element registries, so a shadow tree can have its own definitions. How it works and what to check first.
date: 2026-12-06
tags: [Frontend, Web Platform]
sources:
  - title: New to the web platform in October, web.dev
    url: https://web.dev/blog/web-platform-10-2026
  - title: Firefox 159 release notes for developers, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159
  - title: Using custom elements, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
  - title: "CustomElementRegistry: CustomElementRegistry() constructor, MDN Web Docs"
    url: https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/CustomElementRegistry
aiAssisted: true
---

Web components have long had one awkward rule: every custom element name must be unique across the whole page. That is easy to follow in a single codebase and painful when an application combines components from several libraries or teams. Scoped custom element registries let a shadow tree use its own definitions instead, and with Firefox 159 in late October 2026 they are supported in Chrome, Safari and Firefox.

## What happened

The web.dev article [New to the web platform in October](https://web.dev/blog/web-platform-10-2026), published on 29 October 2026, reports that Firefox 159 added support for scoped custom element registries. With support across Chrome, Safari and Firefox 159, web.dev says the feature is now Baseline Newly available. MDN's [Firefox 159 release notes](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159) say that version was released on 27 October 2026 and say that scoped registries are now supported: a shadow tree can create an independent `CustomElementRegistry` whose definitions apply only to that DOM subtree.

## Why it matters technically

MDN's guide to [using custom elements](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) explains the problem. The global registry is reached through `window.customElements`, so names must be globally unique. If two libraries both try to define a `my-button` element, one of them fails.

A scoped registry is an independent registry whose definitions apply only to a particular subtree, such as a shadow root. Different shadow trees can use different registries even when the names overlap. The pieces fit together like this:

```js
const myRegistry = new CustomElementRegistry();
myRegistry.define(
  "my-element",
  class extends HTMLElement {
    connectedCallback() {
      this.textContent = "Hello from scoped registry!";
    }
  },
);

const host = document.createElement("div");
document.body.appendChild(host);
const shadow = host.attachShadow({
  mode: "open",
  customElementRegistry: myRegistry,
});
shadow.appendChild(document.createElement("my-element"));
```

The registry and shadow-root setup in that example are adapted from MDN's guide and its constructor page. The final line, which uses `createElement()` and `appendChild()`, is this post's own variant, not MDN's wording; MDN's examples set `shadow.innerHTML` instead. MDN's page on the [`CustomElementRegistry()` constructor](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/CustomElementRegistry) sets out these rules:

- A registry made with the constructor is scoped. Its definitions are not globally available and apply only to nodes associated with it.
- You can associate it by passing it to `attachShadow()`, by calling its `initialize()` method, or by using the `customElementRegistry` option of `document.createElement()`.
- `initialize()` is useful when the DOM structure is built first and the registry attached afterwards. In the guide, MDN's example creates the shadow root with the option set to `null`, then calls `initialize()` later to upgrade the elements.
- For declarative shadow DOM, the guide says a `shadowrootcustomelementregistry` attribute on the template element tells the parser to leave the registry as `null`, so one can be attached later with `initialize()`.
- Scoped registries do not support the `extends` option of `define()`, so you cannot create customised built-in elements with them. Trying throws a `NotSupportedError`.

web.dev adds that the `customElementRegistry` property is also available on `Document`, `Element` and `ShadowRoot`. The constructor page carries a Baseline 2026 Newly available banner saying that, since October 2026, the feature works across the latest devices and browser versions.

## What this means for frontend engineers

MDN's banner says the feature might not work in older devices or browsers. The first three points follow from the sources; the last three are this post's own suggestions.

- **Check your support matrix.** MDN says the scoped feature may not work on older devices and browsers, so confirm your audience's browser versions before depending on it.
- **Do not use scoped registries for customised built-ins.** MDN says `extends` is not supported with them; the post infers that such components would need to stay on the global registry.
- **Plan for late association.** MDN documents `initialize()` for cases where the DOM structure is built first and the registry attached later.
- **Suggestion: audit current name clashes.** Look for libraries that prefix element names or that fail to load together, because those are the places scoping would help.
- **Suggestion: test your framework and tooling.** The sources do not cover how frameworks, test runners or server rendering handle scoped registries, so verify before migrating shared components.
- **Suggestion: keep a fallback.** Feature-detect the constructor before relying on it, and keep prefixed global names for browsers that lack it.

## Closing

In this post's view, the problem scoped registries address is most likely to bite when independent teams ship components into the same page, and the sources describe the feature as a way to avoid such collisions within a shadow tree. Because the Baseline status is only weeks old, one cautious approach is to adopt it where you control the browser baseline and keep the old approach as a fallback elsewhere.
