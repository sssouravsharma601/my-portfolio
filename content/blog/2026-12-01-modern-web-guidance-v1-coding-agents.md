---
title: "Modern Web Guidance 1.0: web best practices for your coding agent"
description: Chrome released Modern Web Guidance 1.0, skills that teach coding agents the web platform. What it contains, what its evals show and how to use it well.
date: 2026-12-01
tags: [Frontend, AI, Web Platform]
sources:
  - title: "Modern Web Guidance 1.0: The web platform expertise your coding agent is missing, Chrome for Developers"
    url: https://developer.chrome.com/blog/modern-web-guidance-v1
  - title: Top 10 things AI gets wrong in web development, Chrome for Developers
    url: https://developer.chrome.com/blog/top-10-things-ai-gets-wrong-in-web-dev
  - title: Baseline, web.dev
    url: https://web.dev/baseline
aiAssisted: true
---

Coding agents can produce a working web page quickly, but a reviewer who knows the platform can usually find ways to make the result faster, more accessible or more secure. On 10 November 2026 the Chrome team announced the [stable release of Modern Web Guidance 1.0](https://developer.chrome.com/blog/modern-web-guidance-v1), an attempt to close that gap by putting web expertise directly into the agent.

## What happened

Chrome describes Modern Web Guidance as a set of skills that embed web platform expertise, best practices and browser compatibility data into coding agents. An early preview appeared at Google I/O in May, and version 1.0 adds four things:

- a modernization workflow that scans an existing codebase for safe upgrade opportunities;
- an expanded guide database aimed at hundreds of verified AI knowledge gaps, each with an expert-vetted, cross-browser solution;
- deeper human review of every guide, including sign-off from content-area tech leads and a dedicated accessibility review of user-facing guides;
- full evaluation coverage, with a public dashboard comparing agents with and without the guidance.

The post also says the project is becoming a cross-browser effort, with Firefox and Edge joining Chrome. Installation is a single command, `npx modern-web-guidance@latest install`, or `update` if you already have an earlier version.

## Why it matters technically

The more interesting document is the follow-up, [Top 10 things AI gets wrong in web development](https://developer.chrome.com/blog/top-10-things-ai-gets-wrong-in-web-dev), published on 11 November. It explains the evaluation method: each guide defines expectations that must hold if its best practices were followed, and the same prompt is given to a guided agent and an unguided one. The post reports that unguided agents pass only about 50% of the checks on average, compared with around 90% when the guidance is used. These are Chrome's own figures from its own suite, so treat them as indicative rather than independent.

The failures it lists are specific, and many will look familiar from code review:

- **Accessibility.** Relying on manual JavaScript tab traps and `aria-modal` on custom modals instead of a modal dialog element or marking background content `inert`; adding a blanket near-zero animation duration for reduced motion, which also removes transitions that communicate state.
- **User experience.** Missing the colour-scheme meta tag, so dark-mode users see a white flash while stylesheets load, and overlooking the CSS `light-dark()` function.
- **Performance.** Hand-rolled `setTimeout()` queues instead of `scheduler.postTask()` or `scheduler.yield()`; omitting dimensions on video elements, which shifts layout; using static `vh` units rather than `dvh` or `svh`.
- **Security.** According to the post, across all tasks in the full suite the models did not add a Content Security Policy or cross-origin isolation header without being asked, and unguided models failed more than half of the security checks even when prompted about security. It also names permissive pass-through Trusted Types policies as a mistake.

The recommendations lean on [Baseline](https://web.dev/baseline), the browser-support signal that web.dev says was originated by the Chrome team and is now defined by the WebDX Community Group. A feature is Newly available once all core browsers support it, and Widely available 30 months later. The guides embed that data so that suggestions can match your browser-support targets.

## What this means for frontend engineers

The tool is useful, but its limits matter as much as its features.

- **Use the failure list as a review checklist, with or without the tool.** If an agent writes your modal, focus handling, reduced-motion support and light-dark theming, check them explicitly.
- **State your Baseline target.** Because recommendations are tailored to compatibility requirements, tell the agent whether you need Newly or Widely available features.
- **Expect a narrow modernization scan at first.** Chrome says the workflow uses static analysis for a limited set of patterns, with agentic audits planned later. It will not replace a human audit of an old codebase.
- **Pair guidance with runtime checks.** The announcement post recommends using it alongside Chrome DevTools for agents, so the agent can measure what it wrote rather than assume it works.
- **Do not outsource security decisions.** Writing a strict policy and sanitisation approach still needs a person who understands your application.
- **Read the evals.** The public dashboard lists the checks per guide and model, which is a good way to see which areas your chosen model handles poorly.

## Closing

The most valuable part of the release may be the catalogue of mistakes rather than the tooling. It is a concrete, tested list of where current models fall short on accessibility, user experience, performance and security, and it gives teams something specific to look for in code review, whatever agent they use.
