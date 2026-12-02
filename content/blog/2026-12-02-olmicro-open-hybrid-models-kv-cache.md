---
title: "Olmicro: small, fully open hybrid models and the KV cache problem"
description: Ai2 released Olmicro, five fully open models from 275M to 2.7B parameters that mix recurrent and attention layers to cut long-context memory.
date: 2026-12-02
tags: [AI, Research]
sources:
  - title: "Introducing Olmicro: Small, efficient hybrid models built in the open, Hugging Face"
    url: https://huggingface.co/blog/allenai/olmicro
  - title: "Gated Delta Networks: Improving Mamba2 with Delta Rule, arXiv"
    url: https://arxiv.org/abs/2412.06464
aiAssisted: true
---

On 30 November 2026 Ai2 published [Introducing Olmicro](https://huggingface.co/blog/allenai/olmicro) on the Hugging Face blog: a suite of five fully open base models, from 275 million to 2.7 billion parameters, designed to be cheap to study and adapt.

## What happened

According to Ai2, Olmicro is built for research and experimentation on modest compute. Ai2 presents it as bringing the approach of Pythia, a suite released in 2023 that researchers have used to study how models memorise information and develop capabilities, to a newer generation of models. Ai2 says Pythia's largest model scores around chance on MMLU and supports a context length of only 2,048 tokens, whereas all five Olmicro models support up to 64K tokens.

"Fully open" is the important phrase. Ai2 says it is releasing the models, 1,707 intermediate checkpoints, the training data and code, and the evaluation results. The post describes Olmicro as the first of four releases in its Beyond the Model series.

## Why it matters technically

The design choice worth understanding is the architecture. Every Olmicro model combines 80% recurrent Gated DeltaNet layers with 20% full-attention layers, a 4:1 ratio that raises the 3:1 ratio of Ai2's earlier Olmo Hybrid architecture. It also dispenses with positional encodings.

The reason is memory. Standard transformers use full attention in every layer and keep a key-value (KV) cache of earlier tokens that grows with input length. Ai2 explains that recurrent layers instead keep a fixed-size representation, so in Olmicro only one layer in five needs a growing cache. Its estimate for Olmicro 2.7B at 65,536 tokens is about 1.55 GiB of context memory, roughly a fifth of an equivalent all-attention model (7.50 GiB), against 4.50 GiB for SmolLM3 3B and 7.00 GiB for Llama 3.2 3B. Ai2 adds that this is smaller than the memory the model's weights occupy, which makes long documents more practical on laptops and consumer GPUs.

Olmicro's recurrent layers are Gated DeltaNet layers, and the [paper that introduced Gated DeltaNet](https://arxiv.org/abs/2412.06464) describes the idea. Its abstract says linear transformers are efficient alternatives to standard ones but have been limited on retrieval and long-context tasks. The authors combine two mechanisms: gating, which enables rapid memory erasure, and the delta rule, which allows targeted memory updates. They report that Gated DeltaNet surpasses Mamba2 and DeltaNet across several benchmarks, and that hybrids with sliding-window attention or Mamba2 layers improve training efficiency and task performance. Olmicro uses attention layers as the hybrid partner.

Ai2 is candid about trade-offs. At 32,768 tokens, it says newer hybrid or sliding-window models such as Qwen3.5, Gemma 4 and Granite 4.0 H reach higher aggregate long-context scores at similar or lower memory costs, although Olmicro 2.7B beats Qwen3.5 4B and Gemma 4 E4B on long-document question answering and in-context learning.

The results below are Ai2's own and should be read as vendor-reported:

- Olmicro 2.7B averages 56.5 across OlmoBaseEval's five task clusters, roughly matching SmolLM3 3B at 56.7 while using less than half the training tokens (5.27 trillion versus 11.2 trillion).
- A trend line fitted to the four smaller models predicted the 2.7B model's score within 0.3 points, which Ai2 says makes the suite a useful testbed.
- Reinforcement learning on maths, applied directly to the base models, at least doubled MATH-500 accuracy at every size in 400 training steps; for the 2.7B model it rose from 37.4% to 77.3%.

## What this means for engineering teams

Even if you never train a model, the release has practical lessons.

- **Treat context memory as a design constraint.** If you serve long-context workloads, the KV cache can consume a substantial amount of memory. Compare architectures on memory at your real context length, not just benchmark scores.
- **Use small open suites for experiments.** Intermediate checkpoints and shared recipes let you test training or evaluation ideas cheaply before spending on larger runs.
- **Read the vendor's own caveats.** Ai2 states where newer models do better; that is a good model for how to judge any release.
- **Check licences and data terms before building on it.** The post says the data and code are open, but confirm the terms that apply to your use.
- **Reproduce the numbers you rely on.** The scores are Ai2's own reported results and the memory figures are its estimates, so validate them on your hardware and tasks.

## Closing

Olmicro is a small-model release with a larger message: openness and architecture choices arguably matter as much as scale. Hybrid designs that keep recurrence for most layers and attention for a few are a credible way to reduce long-context memory, and releasing checkpoints, data and code gives others a chance to test that claim for themselves.
