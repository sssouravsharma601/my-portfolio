---
title: "Qwen4-35B-A3B: hybrid linear and sparse attention in an open model"
description: Qwen4-35B-A3B is an Apache-2.0 multimodal MoE model with a 1M-token context. What its hybrid attention changes and what to verify before adopting it.
date: 2026-12-05
tags: [AI, Research]
sources:
  - title: "Welcome Qwen 4: Cutting-edge intelligence on-device, Hugging Face"
    url: https://huggingface.co/blog/qwen4
  - title: Qwen4-35B-A3B model card, Hugging Face
    url: https://huggingface.co/Qwen/Qwen4-35B-A3B
  - title: "Gated Delta Networks: Improving Mamba2 with Delta Rule, arXiv"
    url: https://arxiv.org/abs/2412.06464
aiAssisted: true
---

On 4 December 2026 Hugging Face published [Welcome Qwen 4](https://huggingface.co/blog/qwen4), announcing that Alibaba's Qwen team had released Qwen4-35B-A3B on the Hub. It is an open-weight, natively multimodal mixture-of-experts model with a one-million-token context window, and it is notable less for a headline score than for how its attention is built.

## What happened

According to Hugging Face, Qwen4-35B-A3B has roughly 35 billion main parameters and about 3.8 billion active per token (the model card's "3B activated" is a rounder figure), plus about 20.5 billion parameters in per-layer n-gram embeddings, for roughly 56 billion in total. It accepts text, images and video, is licensed under Apache 2.0, and has a native context window of 1,048,576 tokens according to the [model card](https://huggingface.co/Qwen/Qwen4-35B-A3B). Hugging Face says it worked with the Qwen team on day-zero support in transformers, llama.cpp, vLLM, SGLang and MLX-based tools, and lists BF16, FP8, oMLX and quantised GGUF checkpoints.

The model card says the Qwen4 open model series is "now on its way" and describes Qwen4-Max as the flagship. Only the 35B model is covered by the sources used here.

## Why it matters technically

The architecture is the interesting part. Hugging Face describes a text decoder that repeats a four-layer pattern ten times. Three layers use Gated DeltaNet, which updates a fixed-size memory as it reads each token, and the fourth uses Qwen Sparse Attention (QSA). In QSA a small indexer averages the keys of token groups, each query selects up to 512 groups, and attention then reads the individual tokens in those groups, up to 2,048 selected tokens. The [Gated DeltaNet paper](https://arxiv.org/abs/2412.06464) is the background reading for the recurrent layers: its abstract says the authors combine gating, for rapid memory erasure, with the delta rule, for targeted memory updates, and report better results than Mamba2 and DeltaNet on several benchmarks.

Qwen says this hybrid of linear and sparse attention is aimed at long sequences, with faster inference and a much smaller cache footprint. That is the vendor's claim, and the sources do not give a measured cache figure, so benchmark memory at your own context length.

Two other design choices are worth noting from Hugging Face's description:

- **Residual streams.** Each token starts with four copies of its embedding, which become four residual streams mixed by learned gates before each attention or MoE block.
- **N-gram embeddings.** One large table in the second decoder layer lets each token read 16 rows, encoding the previous two and three tokens. The model card says this improves quality without extra compute or accelerator memory overhead.

On the practical side, Hugging Face reports that multi-token prediction (MTP) speculative decoding raised llama.cpp generation speed by 22% on an Apple Silicon M5 with the 4-bit quantisation, using three draft tokens. On a single NVIDIA H200 it reports about 330 tokens per second for a single vLLM request and about 2,660 output tokens per second across 64 concurrent requests, and about 260 and 2,180 for SGLang. Those recipes serve the BF16 checkpoint with MTP speculative decoding (two draft tokens) and an nvfp4 KV cache. They are Hugging Face's own measurements on that setup, which are not independently verified.

## What this means for engineering teams

- **Check hardware before planning on-device use.** The roughly 56 billion total parameters matter for storage and loading even when only 3.8 billion are active per token. The Hub page's embedded metadata (not the rendered model card text) reports a total safetensors size of about 113.6 GB, with the weights in BF16, so quantised versions are likely the practical route for small machines.
- **Treat benchmarks as vendor-reported.** Hugging Face says the Qwen team published benchmark results in the model card, and that on the community-favourite benchmarks it picked, the model is comparable to the much larger Qwen 3.8 Flash Next, or better on some tasks. The benchmark figures are shown as images in that post, so they are not reproduced here. The model card also cites Terminal-Bench and several other scores from Artificial Analysis rather than from the model authors. Reproduce on your own tasks before changing a production model.
- **Test the long context yourself.** A one-million-token window and a 2,048-token sparse attention budget are different things. Check retrieval quality at the lengths you use.
- **Test the reasoning-effort control.** The model accepts "xhigh", "high", "low" and "off", defaulting to high. The model card claims thinking is markedly more concise across effort levels, but also warns that in multi-turn agentic tasks lower effort can increase total latency and token use through retries, so measure end-to-end cost.
- **Check the licence and serving stack.** Apache 2.0 is permissive, but confirm which inference engine versions support the architecture, since the vLLM and SGLang recipes use dedicated Qwen4 images.
- **Plan security work with care.** Hugging Face includes a TRL recipe that uses asynchronous GRPO to train a LoRA adapter to triage security alerts and cite evidence, and its example uses a sanitised alert. On 12 held-out tasks the base model passed 4, the 50-update adapter 6 and the 100-update adapter 3, so it is a tutorial, not evidence that the model is ready for unsupervised incident response.

## Closing

Qwen4-35B-A3B pairs recurrent layers with a smaller share of sparse attention, which the vendor says keeps long contexts affordable. Whether the efficiency claims hold up outside the Qwen team's own benchmarks is the open question, so measure memory, latency and quality on your workload before you commit.
