---
title: "Ai2's next Olmo: a 72.6B mixture-of-experts model pretrained on TPUs in under 18 days"
description: Ai2 previewed its next fully open Olmo, a mixture-of-experts model trained on Google Cloud TPUs. What it reports, what is pending, and how to read the claims.
date: 2026-12-14
tags: [AI, Research]
sources:
  - title: Training the next Olmo with Google Cloud TPUs, Hugging Face
    url: https://huggingface.co/blog/allenai/google-cloud-neurips
  - title: "Olmo 3, arXiv"
    url: https://arxiv.org/abs/2512.13961
aiAssisted: true
---

Around NeurIPS, Ai2 gave an early look at the next version of Olmo, its family of fully open language models. The write-up, [Training the next Olmo with Google Cloud TPUs](https://huggingface.co/blog/allenai/google-cloud-neurips), was published on 10 December 2026, when Ai2 said it was sharing the results at the conference. It is a preview: post-training is unfinished, the full results are promised later, and every figure below is Ai2's own.

## What happened

Ai2 says it pretrained a mixture-of-experts model with 72.6 billion total parameters and 4.1 billion active per token, using a single slice of 3,072 Cloud TPU v4 chips, on 14 trillion tokens in 17.8 days. In preliminary evaluations, it says, the model performed on par with or better than Olmo 3 32B while using roughly 70% less training compute.

For context, the [Olmo 3 paper](https://arxiv.org/abs/2512.13961) describes Olmo 3 as a family of fully open language models at 7B and 32B scales, releasing every stage, checkpoint, data point and dependency used to build it. Ai2 says every Olmo release since the first one in February 2024 has included its weights, training data and code, and credits Google Cloud with providing Cloud TPU v4 compute and engineering support for this run.

## Why it matters technically

Several design and engineering details stand out in Ai2's account:

- **Mixture of experts.** Each mixture-of-experts layer routes a token to 8 of 256 routed experts, plus a shared expert that processes every token.
- **Hybrid attention.** Every eighth layer uses full attention. The other layers use Kimi Delta Attention, which Ai2 describes as linear attention keeping a fixed-size summary of earlier tokens. Ai2 says this builds on its Olmo Hybrid work.
- **Expert specialisation.** Ai2 says it used EMO, an approach to training groups of experts that specialise in domains such as maths and code. After six days of pretraining it changed how expert pools are chosen, because selecting a pool from all of a document's tokens let the router use information from later in the document, which would not be available when generating text. Early results, Ai2 says, suggest much smaller subsets of experts can retain much of the model's capability on certain tasks.
- **Framework portability.** Before scaling up, Ai2 converted checkpoints between its PyTorch-based Olmo-core and Google Cloud's MaxText, and says the two produced matching loss curves and evaluation results.
- **Utilisation.** Of 422 wall-clock hours, Ai2 reports 406.5 (96.3%) went to training steps, 7.0 to checkpointing and evaluation, and 8.4 to recovery from unplanned restarts. Peak model FLOPs utilisation rose from 12% in early October to about 30% on what Ai2 calls the hero run, its main pretraining run.

Ai2 also says pretraining finished on 18 November, and that mid-training and supervised fine-tuning ran on the same TPU slice, with reinforcement learning underway.

## What this means for engineering teams

- **Treat the efficiency claim as preliminary.** "On par with or better than Olmo 3 32B at roughly 70% less compute" comes from early evaluations by the developer. Ai2 says a fuller comparison with other open models, and the resources needed to run it, will follow after post-training.
- **Note Ai2's openness argument.** Ai2 says Olmo's openness lets researchers study and reproduce the whole model development process. Ai2 targets an early 2027 release and offers checkpoints for noncommercial research through an early access request.
- **Suggestion: watch the portability result.** Ai2 reports matching loss curves and evaluations from its PyTorch-based and MaxText trainers, which may be useful evidence for teams weighing a second training stack.
- **Suggestion: read utilisation carefully.** About 30% peak MFU and a 96.3% share of time in training steps are Ai2's figures for this run, so they should not be treated as a general benchmark of TPUs.
- **Suggestion: wait for post-training numbers.** Ai2 itself says post-training is unfinished, and results can change after instruction tuning and reinforcement learning, so the final model may not match the early picture.
- **Suggestion: check serving requirements.** Ai2 says it will share the resources needed to run the model after post-training, so check those requirements, including the total parameter count, before planning hardware.

## Closing

Ai2's preview is notable for combining several current ideas, sparse experts, hybrid attention and domain-specialised routing, with a fully open release policy and a second hardware stack. The headline numbers are Ai2's own and preliminary, and the two sources read here do not allow an independent assessment. Ai2 is targeting an early 2027 release, which would let outside researchers examine the model.
