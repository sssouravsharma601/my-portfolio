---
title: "Molmo 3 in vLLM: attention-based pointing heads and the cost of infrastructure lock-in"
description: Ai2's Molmo 3 points and segments with attention heads instead of text coordinates. Porting it to vLLM took side channels and exposes a wider risk of lock-in.
date: 2026-12-20
tags: [AI, Research]
sources:
  - title: Adding segmentation and text-free pointing to vLLM for Molmo 3, Hugging Face
    url: https://huggingface.co/blog/allenai/molmo3-vllm
  - title: "MolmoPoint: Better Pointing for VLMs with Grounding Tokens, arXiv"
    url: https://arxiv.org/abs/2603.28069
aiAssisted: true
---

On 17 December 2026 Ai2's Christopher Clark published [Adding segmentation and text-free pointing to vLLM for Molmo 3](https://huggingface.co/blog/allenai/molmo3-vllm) on Hugging Face. It is half a model explainer and half a candid porting story, and the second half raises a point that matters beyond this one model.

## What happened

The post says Molmo 3 is an update to the Molmo 2 vision-language model that supports many new 3D and grounding tasks. Its new approach to grounding uses attention-based pointing and segmentation heads to build points and masks. This extends an idea from MolmoPoint, whose [arXiv paper](https://arxiv.org/abs/2603.28069) argues that most vision-language models point by writing coordinates in their text output, which requires learning a coordinate system and costs many tokens. MolmoPoint instead has the model emit a special token that cross-attends to the image tokens and selects the one containing the target, followed by tokens that pick a subpatch and then a location within it.

The Hugging Face post describes the mechanism. Image keys are built at three granularities: patch keys for 28 by 28 patches covered by each visual token, subpatch keys for 14 by 14 regions, and location keys for 3.5 by 3.5 pixel regions. When a pointing token is generated, a head scores the keys by dot-product attention and returns an index, so the model points coarse to fine. Segmentation works by emitting a patch token as an anchor and then a mask token, which activates a head that scores the same keys and sums the scores into a mask.

The paper's abstract reports that the method set a new state of the art on image pointing, at 70.7 per cent on PointBench, and among fully open models on GUI pointing, at 61.1 per cent on ScreenSpotPro. Those are the authors' own reported results for MolmoPoint, not for Molmo 3.

## Why it matters technically

The attention heads add few parameters but complicate inference. The post explains that vLLM handles a request as a pipeline of stages, from pre-processing and multimodal embedding through the forward pass to post-processing, and that Molmo 3 needs data to flow between stages that the framework did not plan for. Examples include which image patches were pooled into each token and the original image size, which are needed to turn the heads' location IDs back into pixel coordinates.

Clark describes working around this with side channels. These include extra tokenizer entries that smuggle location IDs through the token sequence, a wider embedding tensor that packs extra data past the framework's expectations, and state kept on the model object between calls. For per-request state across decoding steps, the post says it relied on vLLM-Omni, an extension whose model runner gives each request a dictionary for arbitrary state.

The result has limits, which the post lists: vLLM's default full compilation modes are not supported, and neither are prefix caching, pipeline parallelism, speculative decoding or beam search. The port also surfaced a core vLLM bug where image tokens could be split and fed into the forward pass in chunks, which the post says slightly degrades models with bidirectional attention on image tokens but breaks this setup.

## What this means for engineering teams

Clark's closing argument is about what he calls infrastructure lock-in: serving software becomes so optimised for certain kinds of model that it discourages work on anything else. He says this is understandable and not a criticism of vLLM, noting that Molmo 3 could be supported as a plugin without forking. He also says the research community can avoid the effect by not over-indexing on short-term deployability, and that maintainers keeping model APIs flexible would help.

Two practical suggestions follow from the post, and they are this post's reading rather than Ai2's:

- **Budget for inference work when choosing an architecture.** A design that improves quality but cannot use your serving stack's prefix caching, speculative decoding and default compilation modes may cost more in production than it gains. The limits list above shows what was lost here.
- **Treat non-standard side channels as technical debt.** The post is open that the port relies on hacks. If you build something similar, keep it isolated behind tests, because a framework upgrade can break assumptions that were never part of its API.

The post also notes that Clark used a coding agent for most of the code and describes its limits: it sometimes called something impossible until pointed at how other models solved the problem, and sometimes kept patching a poor-fit solution instead of finding a better one. That is one person's account, and not a measurement.

## Closing

Molmo 3's grounding heads are an interesting change in how a vision model points. Clark's account suggests that serving infrastructure constrains model design, and the porting notes show what leaving the well-trodden path cost in this case.
