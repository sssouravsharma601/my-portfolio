---
title: "recall-eval: a benchmark for how well coding agents' memory tools find past answers"
description: Hugging Face released recall-eval, 676 questions mostly over real coding agent transcripts, to score memory tools. How it works, baselines and caveats.
date: 2026-12-10
tags: [AI, Research]
sources:
  - title: "Can Your Agent's Memory Find the Answer? Introducing recall-eval, Hugging Face"
    url: https://huggingface.co/blog/recall-eval
  - title: "LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory, arXiv"
    url: https://arxiv.org/abs/2410.10813
aiAssisted: true
---

Coding agents do not remember earlier sessions, so memory tools index past transcripts and let an agent search them. On 9 December 2026 Hugging Face published [recall-eval](https://huggingface.co/blog/recall-eval), a dataset and scorer for measuring how well such tools find answers in real coding-agent transcripts.

## What happened

Hugging Face says it built recall-eval while improving funes, its own memory tool for coding agents, and says LongMemEval was not a good fit. Its reason is that LongMemEval is built from chat histories while a coding agent's sessions are mostly tool calls and tool results. The [LongMemEval paper](https://arxiv.org/abs/2410.10813) describes its benchmark as evaluating five long-term memory abilities of chat assistants, with 500 curated questions embedded in scalable user-assistant chat histories.

recall-eval holds 676 questions across six sets in English, Chinese and Portuguese. Four sets come from real coding-agent transcripts published on the Hub, and two sets use programming chats with no tool calls, as a control. The release includes session traces in Parquet, message-level ground truth, a scorer with no dependencies and a baseline memory tool.

## Why it matters technically

According to Hugging Face, the questions are written to avoid matching their answers word for word. Each question is worded the way someone would ask weeks later, carries none of the answer, and shares no run of four words, or six Chinese characters, with the message that holds the answer. Where an answer is repeated later in a summary or commit message, the ground truth lists those restatements as well.

Scoring has four steps: ingest the listed transcripts, ask each question once, record the returned hits and the reply length, and run the scorer. It reports hit@1, hit@5, found@8 and MRR, plus median reply size. Hugging Face says reply size is reported because otherwise a tool could inflate its score by dumping whole transcripts into the agent's context.

Hugging Face's baselines, described in its post, are:

- On the chat control sets, BM25 keyword search over whole messages places the answer in its top 30 for almost every question, and a reranker brings it into the top 8.
- On coding-agent transcripts, BM25's top 30 misses the answer for 19% to 33% of questions, so the reranker never sees it. Swapping in other cross-encoders improves ranking but cannot recover those.

Hugging Face then scores funes 1.14.0 and breaks its results down by component: hybrid semantic and keyword search, framing each hit with the surrounding exchange, local reranking, and equal pool shares per block type. By its account, reranking lifts found@8 on every set, framing helps sharply on the coding-agent sets, and the pool shares help on two sets with little or no effect on the others. The post also discloses a conflict: it says funes was tuned on this dataset, so it is playing at home.

## What this means for engineering teams

- **Suggestion: evaluate memory on your own transcripts.** Hugging Face argues that LongMemEval, built from chat histories, fits agent sessions poorly. Testing a memory tool on the kind of data your agents produce follows from that.
- **Suggestion: report recall and cost together.** The scorer reports median reply size because, per Hugging Face, a tool could otherwise inflate its score by dumping whole transcripts. Looking at both numbers is a sensible habit.
- **Check the retrieval stage, not just the reranker.** In Hugging Face's baselines, when BM25's top 30 misses the answer the reranker never sees it.
- **Treat the funes numbers as vendor-reported.** Per the post, funes was tuned on this dataset, so independent runs would be more telling (suggestion). The post links open scripts and runs in dacorvo/funes-recall-eval.
- **Suggestion: keep a private test set.** Questions from your own repositories avoid overfitting to a public benchmark.
- **Suggestion: watch privacy.** Coding transcripts can contain secrets and proprietary code, so check where any memory tool stores and syncs them.

## Closing

In this post's view, recall-eval's most reusable ideas are methodological: question wording that avoids word-for-word matches, reply size reported next to recall, and a candid note about tuning on the test set. Anyone choosing a memory tool for coding agents could apply the same checks, with or without the dataset.
