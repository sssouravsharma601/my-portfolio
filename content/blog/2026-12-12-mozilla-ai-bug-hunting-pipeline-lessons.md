---
title: "How Mozilla runs AI bug hunting on Firefox: the pipeline design behind 146 findings"
description: OpenAI says Mozilla found 146 Firefox bugs with GPT-6 Cyber in three weeks. Mozilla's earlier write-up shows the pipeline design. What defenders can copy.
date: 2026-12-12
tags: [Security, AI]
sources:
  - title: How Mozilla used GPT-6 Cyber to find 146 Firefox bugs, OpenAI
    url: https://openai.com/business/customer-stories/mozilla-firefox-security
  - title: Behind the Scenes Hardening Firefox with Claude Mythos Preview, Mozilla Hacks
    url: https://hacks.mozilla.org/2026/05/behind-the-scenes-hardening-firefox/
aiAssisted: true
---

On 11 December 2026 OpenAI published a customer story saying Mozilla used its GPT-6 Cyber model to find 146 bugs in Firefox in about three weeks of live testing, 17 of them high-severity. The headline is vendor-reported, but the story and an earlier [Mozilla Hacks post](https://hacks.mozilla.org/2026/05/behind-the-scenes-hardening-firefox/) describe the pipeline in enough detail that, in this post's view, teams with large codebases can learn from it.

## What happened

According to [OpenAI's account](https://openai.com/business/customer-stories/mozilla-firefox-security), Mozilla built an agentic workflow around GPT-6 Cyber that inspects Firefox code, tests suspected vulnerabilities with Mozilla's fuzzing tools, and produces reproducible test cases and suggested fixes. Separately, the story quotes Brian Grinstead, a Mozilla Distinguished Engineer, saying that across Mozilla's broader security program the team is finding roughly eight times as many bugs as in 2025 and fixing roughly eight times as many too. The story's figure is described as reported in October and covers the whole program, not only this workflow.

The Mozilla Hacks post, from May 2026, describes an earlier round using Claude Mythos Preview and other models. Mozilla says that effort led to fixes for 271 bugs in Firefox 150, with more fixes in 149.0.2, 150.0.1 and 150.0.2. The two accounts involve different models and time periods, so this post does not compare their numbers.

## Why it matters technically

The design is the interesting part, and this post sees an overlap between the two sources in its shape.

- **Reproducibility is the gate.** OpenAI says a finding must pass a deterministic check, such as a test case that crashes Firefox. Mozilla says the key feature of an effective harness is that it can create and run reproducible test cases, so it can find real bugs and dismiss unreproducible speculation.
- **A second agent checks the first.** In OpenAI's description, a second agent checks whether a finding is valid, including whether the first agent altered the code to cause the crash, and assesses severity against Mozilla's threat model. Grinstead is quoted saying that between the two gates there is an "extremely low false positive rate".
- **Targets are scoped and isolated.** OpenAI says each target goes to an agent in its own virtual machine with the Firefox source and fuzzing tools. Mozilla's earlier post describes parallelising jobs across ephemeral VMs, each tasked with one target file.
- **Humans stay in the loop.** In OpenAI's account, a browser engineer evaluates the evidence and checks that a suggested patch fixes the underlying problem and not just the demonstrated crash, and a second engineer reviews it before merging.
- **Variant scans are productive.** OpenAI says one run used 198 targets derived from high-severity bugs fixed in 2023 and found 14 new bugs, three of them high-severity, and that across the team's scanning program variant scans accounted for the majority of bugs found in September.
- **The pipeline outlasts the model.** Mozilla says the full pipeline, including deduplication, tracking, triage and getting fixes shipped, is project-specific, and that once it exists it is easy to swap in different models.

## What this means for engineering teams

- **Require a reproducer before a human looks.** Both sources treat a reproducible test case as the filter between model output and engineering time. This post suggests holding to that rule for any AI-generated security report you receive or produce.
- **Separate finding from judging.** The story's two-agent design is a pattern worth copying where false positives are expensive, though it rests on OpenAI's description of Mozilla's setup, not an independent evaluation.
- **Invest in the lifecycle, not just the model.** Mozilla's post says the surrounding process, from deduplication to shipping fixes, is what makes the output usable at scale.
- **Run variant analysis on past fixes.** Searching for patterns related to known bugs is described as a major source of findings.
- **Read vendor numbers carefully.** The 146 and 17 figures come from OpenAI's customer story, which includes Mozilla's own statements, and the sources do not give an independent audit of severity ratings.
- **Suggestion: plan for review capacity.** Mozilla's May post calls the volume of bugs it handled unprecedented and says over 100 people contributed code, so the bottleneck may be triage and patch review rather than discovery.

## Closing

This post reads a common thread in both accounts as discipline around evidence: a crashing test case, a second check and an engineer's review. The model matters, but Mozilla's May post says the full pipeline is necessary to make it useful at scale. Teams considering AI-assisted bug hunting can start from that structure.
