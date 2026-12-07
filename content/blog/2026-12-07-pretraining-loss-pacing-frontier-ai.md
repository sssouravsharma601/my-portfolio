---
title: "Can pretraining loss pace frontier AI? OpenAI and Anthropic compare notes"
description: OpenAI proposed perplexity as a shared progress measure; Anthropic shares its loss curve and lists three drawbacks. What the data shows and what teams learn.
date: 2026-12-07
tags: [AI, Research]
sources:
  - title: Perplexity and Intelligence, OpenAI
    url: https://openai.com/index/perplexity-and-intelligence/
  - title: Measuring model capabilities for pacing the frontier, Anthropic
    url: https://www.anthropic.com/research/measuring-capabilities-pacing-frontier
aiAssisted: true
---

Frontier labs rarely publish internal training measurements. Two recent articles break that habit: OpenAI's chief scientist argued for sharing pretraining perplexity, and Anthropic's chief science officer responded by publishing Anthropic's own loss curve and a critique of using loss as a limit. Each article is one lab's own view, but the exchange is a useful look at how the field thinks about measuring progress.

## What happened

OpenAI's [Perplexity and Intelligence](https://openai.com/index/perplexity-and-intelligence/), dated 22 November 2026 and written by Jakub Pachocki, argues for establishing perplexity, equivalently cross-entropy loss, as a metric to compare model developers and inform shared safety standards. It also proposes common limits, based on perplexity and other measurements, that developers commit not to cross until their ability to understand and monitor AI behaviour reaches a set milestone. As a first step it publishes OpenAI's pretraining perplexity measurements going back to GPT-3.5, measured on a held-out set from OpenAI's internal codebase. It reports a log-perplexity of about 0.99 for GPT-3.5 and about 0.91 for GPT-4 on its current main evaluation dataset, and says transformative capabilities in fields like cybersecurity and mathematics appeared once losses fell below 0.8.

Anthropic's article, [Measuring model capabilities for pacing the frontier](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier) by Jared Kaplan, responds by sharing Anthropic's pretraining loss curve. It notes that each lab measures loss on its own codebase, so the scales cannot be compared, only the patterns.

## Why it matters technically

Pretraining loss measures how well a raw pretrained model compresses text, and does not depend on the reinforcement learning (RL) stage that follows. Anthropic calls loss an excellent research tool that can forecast how strong a model will be after pretraining, and it summarises OpenAI's case that loss has stayed informative while benchmarks saturate. It then lists three reasons it is a weak basis for a limit:

- **It misses capability gains from RL.** Anthropic points to OpenAI's own numbers: GPT-4o and o1 sit at about 0.904 loss and o3 at 0.902, yet their scores on Anthropic's internal version of the Epoch Capabilities Index rose from 127 to 142.5 to 149. GPT-4.5 had a lower loss, about 0.876, than o3 but scored 137. Anthropic says a loss-based limit would have blocked GPT-4.5 before o3, though o3 was the more capable model by that index.
- **It can be gamed.** Anthropic's main worry is not cheating but labs rationally changing training choices, such as learning-rate schedules, objectives and evaluation formatting, that raise measured loss without weakening the final model. It adds that making loss look worse is effectively free, whereas making a broad capability measure look worse is harder.
- **It would push labs towards RL.** If only pretraining is capped, Anthropic expects labs to do more RL, which it says may be a more dangerous path. It offers reasons, drawn largely from its own experience, for expecting more pretraining and less RL to be safer, but calls the evidence preliminary and notes that models' evaluation awareness (recognising when they are being tested) means some of it may not be conclusive.

Anthropic also cites METR's estimate that OpenAI's loss has fallen "roughly 4 to 10 times" faster since early 2026 without a comparable acceleration in the capability index. The relationship between loss and capability, in other words, has not been stable. Anthropic adds that in practice any limit may need a few metrics together, plus independent evaluators who can run their own tests, and says evaluators need access to internal models.

## What this means for engineering teams

Few teams train frontier models, but the measurement lessons carry over:

- **One number rarely captures capability.** Loss correlates with capability across models, yet the cases above show models with near-identical loss and different capability scores. Evaluate on tasks that match your use, not only on aggregate figures.
- **Metrics change behaviour once they become targets.** Anthropic frames this as Goodhart's law. If a metric drives a decision, ask how someone could improve it without improving the thing you care about.
- **Treat vendor curves as vendor data.** Both labs measure loss on their own codebases, and Anthropic notes that its capability comparison between the two labs is not like-for-like. Compare trends, not absolute values.
- **Prefer independent evaluation where stakes are high.** Anthropic argues for evaluators embedded within labs and not subject to the same incentives, and notes it and OpenAI have already committed to this.
- **Check which model state a number describes.** Anthropic's plots include internal models and checkpoints measured before release, which may differ from what customers can use.

## Closing

Both articles treat loss as informative, and they differ on whether it should anchor a limit. The practical takeaway is not about policy: pick several measures, keep them independent of the thing being optimised, and be sceptical of any single curve, including the ones in these articles.
