---
title: "From Audrey to Whisper: a short history of speech recognition"
description: A short history of speech recognition, from a 1952 digit recogniser to hidden Markov models, deep learning and Whisper's 680,000 hours of training audio.
date: 2026-12-25
tags: [History, AI]
sources:
  - title: Speech recognition, Wikipedia
    url: https://en.wikipedia.org/wiki/Speech_recognition
  - title: "Robust Speech Recognition via Large-Scale Weak Supervision, arXiv"
    url: https://arxiv.org/abs/2212.04356
aiAssisted: true
---

This explainer looks at how speech recognition got to where it is. The story runs from a machine that recognised spoken digits in 1952 to models trained on hundreds of thousands of hours of audio. This explainer draws on Wikipedia's history section and the arXiv paper behind Whisper. Wikipedia flags its own article as needing more citations, so treat the detailed dates as a starting point for further reading.

## What happened

According to [Wikipedia's account](https://en.wikipedia.org/wiki/Speech_recognition), the first milestone is Audrey, built at Bell Labs in 1952 for single-speaker digit recognition. It located the formants in the power spectrum of each utterance. In 1962, IBM's 16-word "Shoebox" machine debuted at the World's Fair. Progress was not smooth: Wikipedia says funding at Bell Labs halted in 1969 after the company's head engineer, John R. Pierce, wrote an open letter criticising speech recognition research.

Raj Reddy, as a graduate student at Stanford in the late 1960s, was the first to work on continuous speech recognition, according to Wikipedia. Earlier systems required users to pause after each word. Around the same time, Soviet researchers invented dynamic time warping and built a recogniser with a 200-word vocabulary, though speaker independence was still unsolved. In 1971, DARPA funded a five-year project seeking a minimum vocabulary of 1,000 words.

The next shift was statistical. Wikipedia says that researchers at Carnegie Mellon, James and Janet Baker, began using the hidden Markov model for speech recognition, and that Fred Jelinek's team at IBM independently applied the same idea. By the mid-1980s, IBM had a voice-activated typewriter called Tangora that handled a 20,000-word vocabulary. Wikipedia says the hidden Markov model replaced dynamic time warping as the dominant algorithm in the 1980s, even though some linguists objected that it was too simple for human language.

## Why it matters technically

Commercial products followed. Wikipedia lists Dragon Dictate as a consumer product in 1990 and AT&T's call routing service in 1992. It says Sphinx-II, developed by Xuedong Huang at Carnegie Mellon, was the first to do speaker-independent, large-vocabulary, continuous speech recognition, and won DARPA's 1992 evaluation.

Hardware limits were severe: Wikipedia says the best computer available to researchers at the end of the DARPA programme in 1976 was a PDP-10 with 4 MB of RAM, which could take up to 100 minutes to decode 30 seconds of speech.

Neural networks returned in stages. Wikipedia says that in the early 2000s, systems combined hidden Markov models with feed-forward networks, and that long short-term memory networks later took over. It reports that Google claimed a 49 per cent error-rate reduction in 2015 using LSTMs trained with connectionist temporal classification. It says deep feed-forward networks for acoustic modelling, introduced in 2009 by Geoffrey Hinton's group at Toronto and by Li Deng and colleagues at Microsoft Research, cut error rates by 30 per cent, after earlier neural approaches had been held back by gradient problems, weak training data and limited computing power. In 2017, Microsoft researchers reached what Wikipedia calls human parity on the Switchboard task. Transformers, Wikipedia says, were later adopted for speech recognition too.

The [Whisper paper](https://arxiv.org/abs/2212.04356) describes a different approach. Its abstract says the authors studied speech systems trained simply to predict large amounts of transcripts of audio on the internet. At 680,000 hours of multilingual and multitask supervision, the resulting models generalise well to standard benchmarks and are often competitive with prior fully supervised results in a zero-shot setting, without fine-tuning, and approach human accuracy and robustness. The authors released models and inference code.

## What this means for engineering teams

- **Notice the trend towards data and scale.** The history above moves from formant detection to statistical models to networks trained on large amounts of data. This is this post's reading, not a claim either source makes in those words.
- **Benchmarks are not the world.** Wikipedia reports parity on one benchmark, Switchboard, in 2017. Whisper's abstract is similarly careful, claiming competitiveness and approaching human robustness, not equivalence. Test on your own audio.
- **Plan for deployment constraints.** The PDP-10 figures are a reminder that compute decides what is practical, and today's equivalent is whether recognition runs on a device or in a service.
- **Check the provenance of dates.** Wikipedia warns that its article needs more citations. Use the history above to orient yourself and cite primary papers for anything you publish.

## Closing

About seven decades separate Audrey (1952) from the Whisper paper (2022). Along the way Wikipedia records a funding halt at Bell Labs in 1969 and linguists objecting that hidden Markov models were too simple for human language. This post's reading is that the thread running through these sources is the move to statistical and then neural models trained on more data and computing power.
