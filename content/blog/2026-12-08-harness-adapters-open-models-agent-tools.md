---
title: "Harness adapters: small LoRA add-ons that tune open models to agent tools"
description: Hugging Face shows how small LoRA adapters trained with GRPO help open models use coding agent harnesses. What it measured, what broke, what to check.
date: 2026-12-08
tags: [AI, Research]
sources:
  - title: Harness Adapters for All, Now!, Hugging Face
    url: https://huggingface.co/blog/harness-adapters-for-all
  - title: "LoRA: Low-Rank Adaptation of Large Language Models, arXiv"
    url: https://arxiv.org/abs/2106.09685
  - title: "DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models, arXiv"
    url: https://arxiv.org/abs/2402.03300
aiAssisted: true
---

The same model can behave very differently in different coding-agent tools, because each tool wraps it in its own prompts, tools and loop. On 7 December 2026 Hugging Face published [Harness Adapters for All, Now!](https://huggingface.co/blog/harness-adapters-for-all), a write-up of training small add-on weights so open models work better inside a specific tool.

## What happened

Hugging Face defines harness adapters as small sets of weights added to a language model to help it use a particular harness. It says an open-weight model with little practice in your harness can spend time working out the tools by trial and error. The team kept each harness loop in place, froze the base model and trained a [LoRA](https://arxiv.org/abs/2106.09685), which that paper describes as freezing the pretrained weights and injecting trainable rank decomposition matrices into each layer of the Transformer. At inference you can load the adapter beside the base model, or merge the weights to serve one model.

Training runs the harness on tasks in a sandbox, records the generated tokens through a proxy and uses a verifier, such as running tests, to grade the result. TRL's asynchronous GRPO trainer then learns from several attempts at the same task. GRPO, Group Relative Policy Optimization, was introduced in the [DeepSeekMath paper](https://arxiv.org/abs/2402.03300) as a variant of PPO that, the abstract says, enhances mathematical reasoning while optimizing PPO's memory usage. Hugging Face says successful attempts earn higher rewards when they use fewer tool calls.

## Why it matters technically

The post reports adapters for six harnesses on the Inkling 2 Mini model, with these results, all Hugging Face's own measurements:

- On Terminal-Bench 2.1, the Pi adapter solved 70.8% of 89 tasks in at least one of three attempts, against 56.2% for the base model, at high reasoning effort with a one-hour limit.
- With a four-hour limit the base model caught up to a similar pass rate, though the adapter used 38% fewer output tokens and 22% fewer tool calls. Hugging Face notes the result depended on the time limit.
- With the Hermes Agent adapter on 50 hard SWE-bench Pro tasks, the adapter solved 42 in at least one of three tries against 36 for the base model. On Terminal-Bench 2.1 both averaged a 60.9% pass rate, with 40% fewer output tokens on tasks both solved every time.

Hugging Face calls task selection the most impactful part of its recipe. Because GRPO compares attempts at the same task, a task where every attempt gets the same reward provides no learning signal. In one analysis of 1,060 scored tasks, 17.1% failed on every attempt by GLM-5.3 and 36.5% passed every time, leaving 46.4% mixed, which it treats as good training candidates for GLM-5.3. Hugging Face advises scoring tasks against your own base model in your own harness before training.

The team also lists failures that looked like model errors but came from the harness. In Codex runs, context compaction led training to reject about 12% of rollouts on long tasks. In one harness, a default headroom value meant agents compacted 452 times across 19 trials and spent 72% of attempt time compacting. In another, models outside the catalog inherited a hidden per-call token cap of 16,384 that cut 17 of 89 Terminal-Bench rollouts mid-reasoning. It also reports unstable updates when too few distinct tasks contributed to each step.

## What this means for engineering teams

- **Suggestion: benchmark in your own harness.** Hugging Face notes the same model often behaves differently across tools, so test the tool and configuration you will actually use.
- **Read results with their limits.** Hugging Face says its Terminal-Bench 4.1 coverage was too sparse for a reliable estimate of lift, and results moved with time limits and infrastructure. These are Hugging Face's own, self-reported numbers.
- **Suggestion: watch the harness as well as the model.** Before blaming the model, check for dropped tasks, compaction loops and token caps like those above.
- **Suggestion: measure task difficulty first.** The post says mixed pass rates are where training signal sits, so filtering tasks by your model's pass rate may save compute.
- **Suggestion: treat adapters as another artefact to version.** A merged or separate adapter changes behaviour, so record which adapter, harness and settings produced each evaluation.
- **Suggestion: test for regressions outside the target harness.** The post evaluates each adapter inside the harness it trained for, so do not assume the gain carries over to other tools.

## Closing

Harness adapters build on published methods: LoRA and GRPO. The reported results are promising but narrow: one model, a few harnesses and Hugging Face's own evaluations. This post's view is that the most reusable part is the checklist of training and evaluation pitfalls, which may help anyone comparing agent tools.
