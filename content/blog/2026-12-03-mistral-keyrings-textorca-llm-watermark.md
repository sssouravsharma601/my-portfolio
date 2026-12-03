---
title: "Keyrings and TextOrca: Mistral's distortion-free watermark for LLM text"
description: Mistral says its new LLM text watermark leaves token probabilities unchanged and works with speculative decoding. What it claims, and where it is weaker.
date: 2026-12-03
tags: [AI, Research, Security]
sources:
  - title: "Keyrings and TextOrca: a diversity-preserving, distortion-free watermark and a stronger detector, served under speculative decoding, Mistral"
    url: https://mistral.ai/news/keyrings-textorca-watermark/
  - title: A Watermark for Large Language Models, arXiv
    url: https://arxiv.org/abs/2301.10226
  - title: Fast Inference from Transformers via Speculative Decoding, arXiv
    url: https://arxiv.org/abs/2211.17192
aiAssisted: true
---

Telling whether a piece of text came from a particular language model is hard, and doing it without degrading the text is harder. On 2 December 2026 Mistral published a long research post, [Keyrings and TextOrca](https://mistral.ai/news/keyrings-textorca-watermark/), describing a watermark for model output and a detector for it. Its figures are Mistral's own, so this post separates what it claims from what independent work would need to confirm.

## What happened

Keyrings is a sampling-time watermark and TextOrca is its detector. According to Mistral, each token is drawn with the Gumbel-max trick, using noise from a secret pseudorandom function keyed on the previous tokens. Every individual step is therefore distributed exactly as the model's next-token distribution, with no logit bias and no reweighting. A single secret key would make repeated prompts give near-identical answers, so Keyrings holds several banks of hidden keys and samples one bank per request to restore diversity.

TextOrca returns what Mistral calls a conservative p-value, with a closed-form tail. Mistral says it does not depend on Keyrings' sampler, and that it detects more watermarked responses than the official detector of an earlier scheme, TextSeal, on the same outputs.

## Why it matters technically

The design targets three requirements that Mistral says existing methods struggle to meet together: preserving quality and diversity, controlling false positives conservatively, and working with speculative decoding.

The contrast with older approaches is useful. The [Kirchenbauer et al. paper](https://arxiv.org/abs/2301.10226) proposed selecting a randomised set of "green" tokens before each word and softly promoting them during sampling, and reports negligible impact on text quality, plus a statistical test with interpretable p-values. Mistral argues that this style biases generation, which a distortion-free method avoids.

Speculative decoding is the third piece. The [speculative decoding paper](https://arxiv.org/abs/2211.17192) describes sampling from large models faster, by running a cheaper model's proposals through the large model in parallel, without changing the output distribution. Mistral says that if the draft and target models use independent randomness, they disagree far more often, which collapses acceptance or distorts the output. It therefore uses a shared-noise relay that follows an earlier design called TextSeal-2.

Mistral's reported results:

- At a 0.1% false-positive target on 256-token outputs from its ML4 model under autoregressive decoding, Keyrings and its copula variant detect 91–95% of watermarked responses, ahead of comparable SynthID-Text, textGrain and TextSeal-2 settings at matched diversity cost. Under speculative decoding the figures are 83.8–90.3%.
- It reports no significant difference on served quality and agentic benchmarks, and says the method's guarantees are machine-checked in Lean 4.
- In autoregressive mode on its production engine, it measures 0.82 times the throughput of stock vLLM at maximum concurrency (256 requests) and 0.90 times at concurrency 1. On the speculative path it reports 0.74–0.76 times at concurrency 1 and 0.33 times at concurrency 160, a gap Mistral attributes to its relay engine rather than the watermark.

## What this means for engineering teams

The post is candid about weaker spots, and they matter for anyone considering watermarking.

- **Short or predictable text is harder.** For the lower-entropy Qwen3.6-27B model, the finalists detect only 24.4–33.2% of responses at 256 tokens, rising to 63.0–72.2% at 400. Detection depends on text length and how predictable the model is.
- **No difference is not proof of no degradation.** Mistral notes its agentic benchmark intervals are wide, with half-widths of 5–9 points, which is weaker than ruling out degradation. It also says that two copula variants sit below the control on some agentic benchmarks and that the runs cannot separate a 3–8 point cost from noise.
- **Evaluate false positives on your own data.** The p-value guarantee is by construction. On one fixed corpus, 26–29% of 100 unscreened key banks measured above the 0.1% target, which Mistral attributes to finite-corpus variance, and it reports a nominal mean false-positive rate.
- **Treat a watermark as evidence, not a verdict.** Detection needs the verification keys and a proxy model, and results are statistical p-values judged against your chosen false-positive target. Do not make a single detection the only basis for a serious decision.
- **Budget for serving cost.** Mistral's throughput figures are specific to its hardware and engine, so benchmark your own stack before relying on them.

## Closing

The interesting contribution is engineering as much as statistics: a watermark that keeps the model's distribution intact, survives speculative decoding and comes with an exact detection test. The caveats, mainly weaker detection on low-entropy text and wide intervals on the agentic benchmarks, are the ones a team should test first. Until others reproduce the results, read them as promising vendor research.
