---
title: "ELIZA at 60: the first chatbot that was not meant to be a chatbot"
description: "A short history of ELIZA: its keyword-and-script design, the ELIZA effect, the source code lost until 2021, and a paper arguing it was never meant as a chatbot."
date: 2026-12-26
tags: [History, AI]
sources:
  - title: ELIZA, Wikipedia
    url: https://en.wikipedia.org/wiki/ELIZA
  - title: "ELIZA Reinterpreted: The world's first chatbot was not intended as a chatbot at all, arXiv"
    url: https://arxiv.org/abs/2406.17650
aiAssisted: true
---

ELIZA turns 60 this year, if you count from the 1966 release date Wikipedia gives. It is often considered the first chatbot, and the story of how it worked, how people reacted and how its source code went missing for decades is, in this post's view, a useful reference point for anyone building conversational software now.

## What happened

According to [Wikipedia](https://en.wikipedia.org/wiki/ELIZA), ELIZA was developed from 1964 to 1967 at MIT by Joseph Weizenbaum, to explore communication between humans and machines. It simulated conversation using pattern matching and substitution, which gave users an illusion of understanding, though it produced no response that could be considered real understanding. The program was written originally in MAD-SLIP for the CTSS operating system on an IBM 7094, and the pattern-matching rules lived in separate scripts. The best known script, DOCTOR, simulated a Rogerian psychotherapist, a style in which the therapist often reflects back the patient's words, using rules in the script to answer with non-directional questions.

Wikipedia reports that Weizenbaum chose the psychotherapy setting to sidestep the problem of giving the program a database of real-world knowledge. He named the program after Eliza Doolittle, the character in Shaw's Pygmalion, because, according to Weizenbaum, it could be incrementally improved by various users, although, unlike her, ELIZA could not learn new patterns through interaction alone: edits had to be made directly to its script.

The reaction surprised him. Wikipedia says some people, including his secretary, attributed human-like feelings to the program, a phenomenon that came to be called the ELIZA effect, and quotes Weizenbaum writing that he "had not realized" how short exposures to a simple program could induce powerful delusional thinking in quite normal people.

## Why it matters technically

Wikipedia describes the mechanism in a few steps. ELIZA scans the input for a keyword designated as important by the active script, with each keyword given a rank. Matching words go on a stack, the highest rank first, and the sentence is transformed with a decomposition rule that breaks the input into parts and a reassembly rule that builds the reply. Weizenbaum identified five technical problems: identifying keywords, discovering a minimal context, choosing transformations, generating responses without keywords, and letting people edit scripts. ELIZA had no built-in contextual framework or universe of discourse, so its behaviour came largely from the script.

The code has its own history. Wikipedia says the original source was missing for decades, because publishing code with articles was not common then, until the MAD-SLIP source was found in the MIT archives in 2021 and published. It calls the code of high historical interest, as it demonstrates the beginning of software layering and abstraction as a means of achieving sophisticated software.

A paper on arXiv, [ELIZA Reinterpreted](https://arxiv.org/abs/2406.17650) by Jeff Shrager, offers a different reading of the purpose. Its abstract says Weizenbaum did not intend to invent the chatbot, but to build a platform for research into human-machine conversation and the cognitive processes of interpretation and misinterpretation. It argues the purpose was obscured by ELIZA's fame, helped by the timing of its creation and its escape into the wild, and that this escape, with several coincidental turns of the programming language screws, led both to the misapprehension that ELIZA was meant as a chatbot and to the loss of the original for over 50 years.

## What this means for engineering teams

These points are this post's reading of the sources, not claims made by them:
- **Separate behaviour from engine.** Wikipedia's description of ELIZA's scripts is, in this post's reading, a case of keeping content in data, not code. The same split shows up in prompts, rules and configuration today.
- **Expect people to over-read fluency.** The ELIZA effect, as Wikipedia describes it, happened with a simple program. Design interfaces that make a system's limits visible, and test with real users rather than assuming they will treat the system as a tool.
- **Keep the artefacts.** The lost source code is a reminder to archive prompts, scripts and evaluation data with a project, since the context for them can disappear quickly.
- **Be careful with origin stories.** The paper's claim that ELIZA's famous role was not its designer's intent is a reminder that technology is often remembered for a use it was not built for. Check primary sources before repeating a neat narrative.

## Closing

ELIZA's lasting lesson is about people as much as software: a few keyword rules were enough for some users to feel understood. In this post's view, that reaction, more than the technique, is the part worth remembering when building conversational systems today.
