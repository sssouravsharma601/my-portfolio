---
title: "CANOS-PST and CANOS-Switch: DeepMind says its grid models solve in milliseconds"
description: Google DeepMind says CANOS-PST and CANOS-Switch find grid control settings in milliseconds. What the results show, what they were tested on, and what remains.
date: 2026-12-12
tags: [AI, Research]
sources:
  - title: Easing power grid congestion, Google DeepMind
    url: https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/
  - title: Fast, Data-driven Congestion Management using Phase-shifting Transformers, arXiv
    url: https://arxiv.org/abs/2612.08029
  - title: Neural Switch Optimization in Power Grids, arXiv
    url: https://arxiv.org/abs/2612.11860
aiAssisted: true
---

On 11 December 2026 Google DeepMind introduced two machine learning models, CANOS-PST and CANOS-Switch, aimed at relieving congestion on power grids. The announcement, [Easing power grid congestion](https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/), links two research papers. The results are from simulations, and the authors say so, but the problem and the method are worth understanding.

## What happened

DeepMind defines congestion as the case where a grid has enough power to meet demand but lacks the transmission capacity to route it, so a line can overheat. It says operators usually respond by adjusting generation, turning output down on one side of a bottleneck and up on the other, which is costly. It cites U.S. congestion costs above $17 billion in 2025 and an estimated €8.9 billion for European congestion management in 2024. The [CANOS-Switch paper](https://arxiv.org/abs/2612.11860) gives the same US figure.

The two models steer two kinds of hardware. CANOS-PST sets phase-shifting transformers, which redirect power flow, and CANOS-Switch chooses open or closed substation switches, which change how the grid is connected. DeepMind says both take a snapshot of the grid and predict physically valid settings, using a graph neural network paired with an embedded differentiable power flow solver.

## Why it matters technically

The underlying problem is hard. The [PST paper](https://arxiv.org/abs/2612.08029) says determining the best discrete settings requires solving a mixed-integer nonlinear program, and that existing approaches either use linear approximations for time-sensitive work or slower metaheuristics for planning. The switch paper makes the same point for topology optimisation and says operators typically fall back on linear approximations, which are less effective and may give solutions that fail under the full nonlinear power flow equations.

The reported results are:

- **CANOS-PST:** on a synthetic network with over a thousand substations and 29 phase-shifting transformers, DeepMind says it cut total line overloads by 31%, matching a traditional optimiser and running two to three orders of magnitude faster. The paper says it produces near-optimal solutions in milliseconds on a range of realistic synthetic grids.
- **CANOS-Switch:** on a similar network with 15 switches, DeepMind says it cut overloads by 21%, against 10% for a fast approximate solver and 20% for a slower accurate optimiser, at similar speedups. The paper tests 37-, 617- and 2000-bus synthetic networks and says it is comparable to the MINLP on congestion reduction while being more than four orders of magnitude faster.

DeepMind describes the models as physics-constrained, and the PST paper says its differentiable power flow solver enforces AC power balance by construction.

## What this means for engineering teams

- **Check what the test data is.** DeepMind says it tested on synthetic datasets modelled on realistic U.S. transmission networks and on data from the ARPA-E Grid Optimization Competition, and the paper abstracts describe synthetic networks. None of the three sources reports results on live grid operations.
- **Note the stated limits.** DeepMind says the models control PSTs and switches separately while real control rooms coordinate several kinds of equipment, and that expert evaluation, offline testing and comparison with live operations must come before deployment.
- **Suggestion: look at the constraint pattern.** Embedding a physics solver in a learned model, as these papers do, may be worth studying for other safety-critical optimisation problems.
- **Note the baselines.** DeepMind reports the switch results against both a fast approximate solver and a slower accurate optimiser.
- **Suggestion: ask for latency at scale.** Speed claims depend on network size and hardware, so ask for solve times on your own scale.
- **Suggestion: treat these as research results.** None of the sources describes a deployment, so teams may want to read them as early research rather than operational performance.

## Closing

CANOS-PST and CANOS-Switch suggest that a learned model could stand in for a slow solver when the answer has to be physically valid. The speed-ups reported are large, but they come from simulations on synthetic networks, reported by the developers. DeepMind itself says the models need expert evaluation, rigorous offline testing and comparison with live operations before deployment.
