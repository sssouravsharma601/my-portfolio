---
title: "Liquid AI's DFlash2 drafters: faster on-device LFM3 with speculative decoding"
description: "Liquid AI says draft trees speed LFM3-1.7B up to 4.5x on a phone and 3.4x on a laptop, with the same output distribution. How it works and what to check."
date: 2026-12-22
tags: [AI, Research]
sources:
  - title: Up to 4.5x faster LFM3 on laptops and phones with DFlash2 drafters, Hugging Face
    url: https://huggingface.co/blog/LiquidAI/lfm3-dflash2
  - title: Fast Inference from Transformers via Speculative Decoding, arXiv
    url: https://arxiv.org/abs/2211.17192
  - title: Accelerating Large Language Model Decoding with Speculative Sampling, arXiv
    url: https://arxiv.org/abs/2302.01318
aiAssisted: true
---

On 21 December 2026 Liquid AI published [Up to 4.5x faster LFM3 on laptops and phones with DFlash2 drafters](https://huggingface.co/blog/LiquidAI/lfm3-dflash2) on Hugging Face. It is a release of small draft models for on-device inference, and a useful worked example of speculative decoding with a tree of candidates.

## What happened

Liquid AI released the LFM3-DFlash2 drafter family: LFM3-1.7B-DFlash2 and LFM3-VL-2B-DFlash2, speculative-decoding draft models for LFM3-1.7B and LFM3-VL-2B. It says it tuned them for the 4-bit versions of LFM3, since that is the likely way to run the models on an edge device, and validated them with the recommended LFM3 sampling settings. The claim is much faster decoding with the same output as the target model alone.

Liquid AI says it measured speed with its own inference engine, released for Apple silicon as `lfm3-metal`, at batch size 1 with 4-bit targets. The post does not name the engine used for the phone figures. The reported speeds:
- **Apple M5 Max:** LFM3-1.7B generates 1,353 tokens per second with the recommended sampling, 3.4x the 400 tokens per second without a drafter. LFM3-VL-2B reaches 1,283, 3.0x its baseline of 426.
- **Samsung Galaxy S26 Ultra:** LFM3-1.7B generates 178 tokens per second, 4.5x the 40 without a drafter, and LFM3-VL-2B reaches 195, 3.8x its baseline of 51. Liquid AI says all forward passes run on the NPU and the figures are sustained speeds on a warm phone.

Text benchmarks use five SpecForge sets and vision uses the MMSpec test split, according to the post.

## Why it matters technically

The post explains the method. In speculative decoding, a small draft model guesses several upcoming tokens and the large target model checks them in one pass, keeping the guesses up to the first disagreement. The original technique is described in the arXiv paper [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192), whose abstract says it samples from autoregressive models faster without any changes to the outputs, by computing several tokens in parallel, and needs no retraining or architecture changes to the target. A second arXiv paper, [Accelerating Large Language Model Decoding with Speculative Sampling](https://arxiv.org/abs/2302.01318), describes a modified rejection sampling scheme that preserves the target model's distribution within hardware numerics, and reports a 2 to 2.5x speedup on a 70 billion parameter model in a distributed setup.

Liquid AI's variant builds on DFlash, which it says drafts a whole block of tokens in one pass. DFlash2 keeps several candidates per position and uses a small selector to pick the likeliest path. Liquid AI goes a step further and builds a tree from the most likely candidates, each scored by the probability of its whole path, so the tree is a single long path when the drafter is confident and branches when it is not. The target verifies the whole tree in one forward pass, with each node attending only to the prompt and its ancestors. With sampling, it says the modified rejection sampling scheme from the two papers keeps the output distribution identical to the target model alone.

Each drafter has 338.8 million parameters and drafts the next 15 tokens in one pass, according to the post. Because the drafters run against 4-bit targets, Liquid AI says it selected checkpoints by acceptance rate with the 4-bit model rather than validation loss. It also says tree size is tuned to the hardware: the M5 Max verifies a tree of 15, while the Galaxy S26 Ultra, with about 8x less memory bandwidth, verifies a tree of 34 and accepts 5.4 tokens per pass for text against 5.1 on the M5 Max.

## What this means for engineering teams

- **Read the speedups as vendor measurements.** They come from Liquid AI's own engine and test sets, at batch size 1. Liquid AI reports accepted tokens per verification pass, which suggests (this post's inference) that speedups depend on how often the target accepts the draft, so your prompts may behave differently.
- **Check hardware requirements.** The post says the Apple silicon engine needs a chip with Metal 4 Neural Accelerators, listing M5 or A19 and newer, and that for devices with less spare compute, such as M4 chips, the collection includes DSpark drafters instead.
- **Treat "same output" as a property of the sampling method.** Both arXiv papers describe schemes designed to preserve the target distribution. In this post's reading, a preserved distribution is not a guarantee that two sampled runs match token for token. Suggestion: test your own evaluation set with and without the drafter.
- **Account for memory and complexity.** A drafter is an extra model to download and load. The post does not give its memory cost, so measure on your target device before committing.
- **Match the quantisation.** Liquid AI tuned the drafters for 4-bit targets and says one drafter works for both 4-bit formats it describes. Suggestion: a different quantisation may change acceptance rates, so re-measure if you use one.

## Closing

The post ties tree size to memory bandwidth, and speculative decoding, as the first arXiv paper puts it, otherwise needs serial runs of the model for each token. Liquid AI's release is a concrete example of tuning that trade-off per device, and a reminder to benchmark on the hardware you actually ship to.
