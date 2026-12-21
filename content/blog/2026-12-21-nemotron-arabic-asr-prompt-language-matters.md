---
title: "Arabic speech recognition: why the prompt language changed Nemotron's error rate"
description: "NVIDIA found an Arabic instruction cut Nemotron 3.5 Transcribe errors on Arabic speech. What the Hugging Face study measured, its limits and what to test."
date: 2026-12-21
tags: [AI, Research]
sources:
  - title: "Arabic ASR with NVIDIA Nemotron 3.5 Transcribe: Why the Prompt Language Matters, Hugging Face"
    url: https://huggingface.co/blog/nvidia/nemotron-transcribe-arabic-prompts
  - title: Word error rate, Wikipedia
    url: https://en.wikipedia.org/wiki/Word_error_rate
  - title: Varieties of Arabic, Wikipedia
    url: https://en.wikipedia.org/wiki/Varieties_of_Arabic
aiAssisted: true
---

On 18 December 2026 NVIDIA published [Arabic ASR with NVIDIA Nemotron 3.5 Transcribe: Why the Prompt Language Matters](https://huggingface.co/blog/nvidia/nemotron-transcribe-arabic-prompts) on Hugging Face. It reports that, for this instruction-following speech model, the language of the instruction changed accuracy on Arabic audio, even when the English instruction already said to use Arabic script. The study sets out its method in detail, so it is worth reading for the testing approach as well as the result.

## What happened

The post describes Nemotron 3.5 Transcribe as an instruction-following speech model: a speech encoder turns audio into embeddings and a language model generates the transcript from those embeddings and a text instruction. The instruction can ask for verbatim text, translation, speaker labels and other output styles, so the post treats it as part of the configuration.

On the 6,189-clip SADA test set, NVIDIA says the word error rate was 19.9 per cent lower in relative terms (11.28 percentage points) with the Arabic instruction. In the matched comparison, where audio, weights, decoding settings and scorer were fixed and only the instruction changed, word error rate fell from 56.55 per cent with the English instruction to 45.27 per cent with the Arabic one. [Word error rate](https://en.wikipedia.org/wiki/Word_error_rate) is derived from the Levenshtein distance at the word level, and Wikipedia notes it can exceed 1.0 when insertions outnumber the correct words. The post's table shows predominantly non-Arabic outputs falling from 2,317 clips to 422. On one recording, the English prompt produced text in Tamil script, and the Arabic prompt produced a transcript matching the reference after normalisation.

## Why it matters technically

The post then tries to separate causes, which makes it more useful than a headline number.

- **Language or wording?** A two-by-two test translated each instruction into the other language. Switching to Arabic lowered word error rate by 10.47 points with the original English content and 5.90 points with the other content, so the effect of prompt language depended on wording. The post says no single number describes a universal benefit.
- **Naming Arabic in English is not the same.** A short English request, "Transcribe this Arabic audio", lowered error by 2.31 points, and the Arabic instruction by a further 8.97. Changing only the language field to Arabic did not improve it.
- **Blocking other scripts backfired.** An Arabic-only decoding constraint raised word error rate from 56.55 to 75.85 per cent, with 1,267 clips producing no letters at all.
- **Where the divergence appears.** In eight inspected clips only, NVIDIA says the encoder output was identical under both prompts, while the language model's hidden states differed. It says this locates the divergence after audio encoding for those clips but does not isolate a mechanism, and notes the prompts also changed the surrounding text.
- **Beyond one dataset.** Across six Arabic test sets, with different hardware for the English and Arabic runs, both error metrics fell on every set, with the unweighted mean word error rate dropping from 36.01 to 30.89 per cent. NVIDIA calls this broader evidence of a pattern, not a second fully matched experiment.

The post also covers dialect. [Arabic](https://en.wikipedia.org/wiki/Varieties_of_Arabic) has a formal standardised form used mostly in writing or prepared speech alongside widely diverging everyday vernaculars, and NVIDIA's per-label results show the spread. In the unmatched Casablanca run, which uses country labels and different hardware from the English run, the word error rate with the Arabic instruction was 52.03 per cent on 813 clips labelled UAE, against 43.97 per cent on Egypt and 86.10 per cent on Algeria. The post cautions that group differences can reflect content and recording conditions as well as dialect.

NVIDIA states its limits: it used published test sets, SADA is weighted toward Najdi, Khaliji and Hijazi speech, and the instructions tested are a small sample of what developers could write. It also says the model is general-purpose and that Arabic-specific models report lower averages on the public leaderboard.

## What this means for engineering teams

- **Treat the instruction as a tunable parameter.** Suggestion: if you use a speech model that takes a text instruction, test it in the language of your users, not only in English. NVIDIA's result is for one model, and it says the benefit should be measured for the prompts and speech in each deployment.
- **Measure script and language errors separately.** The study counted outputs that were predominantly in the wrong script as their own category, which shows how much of the error was a script problem.
- **Do not assume constraints help.** The decoding constraint in this test made results worse, so validate any output restriction against real audio.
- **Evaluate on your own dialects and domain.** NVIDIA's own tables show large spreads by label and test set, and its Casablanca table shows UAE-labelled speech scoring worse than Egyptian, with the caveat about content and recording conditions above. Suggestion: build a small labelled sample from your own audio before choosing a model or prompt.
- **Pin the scorer.** The post pins the leaderboard's scoring script at a specific commit and applies the same normalisation to references and predictions. Matching that discipline makes comparisons meaningful.

## Closing

The headline, that the Arabic prompt helped, comes from one model, one matched dataset and a small sample of prompts, and NVIDIA's own limits say much the same. The lasting value is the method: change one variable, separate wording from language and report where the failures are.
