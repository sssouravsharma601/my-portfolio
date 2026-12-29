---
title: "Deep Blue and the limits of search: what chess taught AI before deep learning"
description: "How chess shaped classical AI, what Deep Blue actually did in 1997, and why the Computer History Museum sees it as hardware-driven search, not new intelligence."
date: 2026-12-29
tags: [History, AI]
sources:
  - title: "AI and Play, Part 1: How Games Have Driven Two Schools of AI Research, Computer History Museum"
    url: https://computerhistory.org/blog/ai-and-play-part-1-how-games-have-driven-two-schools-of-ai-research/
  - title: Deep Blue (chess computer), Wikipedia
    url: https://en.wikipedia.org/wiki/Deep_Blue_(chess_computer)
aiAssisted: true
---

When IBM's Deep Blue beat the world chess champion in 1997, it was widely read as a verdict on machine intelligence. The Computer History Museum's [AI and Play, Part 1](https://computerhistory.org/blog/ai-and-play-part-1-how-games-have-driven-two-schools-of-ai-research/) and [Wikipedia's article on Deep Blue](https://en.wikipedia.org/wiki/Deep_Blue_(chess_computer)) tell a more specific story about search and custom hardware.

## What happened

Wikipedia describes Deep Blue as a customised IBM RS/6000 SP supercomputer for chess, designed by Feng-hsiung Hsu, and says it was the first computer to win a game, and then a match, against a reigning world champion under regular time controls. Development began in 1985 at Carnegie Mellon University under the name ChipTest, and later moved to IBM. In February 1996, according to Wikipedia, Deep Blue became the first machine to win a game against Garry Kasparov under those conditions, but Kasparov won the match 4–2. After an upgrade that Wikipedia says doubled its speed, Deep Blue won the May 1997 six-game rematch 3½–2½. The museum's photo caption gives the 1997 score as 4 games to 2, which matches Wikipedia's 1996 result, so this post uses Wikipedia's 3½–2½ for 1997.

## How it played

The museum explains that chess is a search problem. Each turn offers up to 38 legal moves, a branching factor of 38, and the number of possible chess games is estimated at 10 to the power of 120, which the museum says is more than the number of atoms in the universe. Brute-force search was recognised early as impractical for the hardware of the time. The museum describes the standard answers: the minimax algorithm, which it says Claude Shannon was among the first to use in a chess program, heuristics proposed by Herbert Simon and Alan Newell, and alpha-beta pruning, which it says could greatly reduce the branching factor, from 38 down to 6 or sometimes as low as 3. It also lists iterative deepening and saved positions among the innovations that became the standard tricks of the trade, freely shared at computer chess tournaments.

Wikipedia gives Deep Blue's specifics. The 1997 machine used an IBM RS/6000 SP with 30 PowerPC processors and 480 custom VLSI chess chips, which parallelised the alpha-beta search, and could evaluate 200 million positions per second. Its evaluation function was split into 8,000 parts, and its opening book held more than 4,000 positions and 700,000 grandmaster games. Wikipedia calls it an example of symbolic AI that drew its strength mainly from computing power.

## What the museum concludes

The museum argues that by the 1980s, progress in computer chess was dominated by using hardware to accelerate search, so that it had become a computer design problem, not an AI problem. The museum says Deep Blue in 1997 was still using mostly the same software techniques as chess programs 20 years earlier, but beat Kasparov mainly by being a faster computer with many custom parallel processors. It also says chess programs running on faster computers or custom hardware could beat programs with a lot of built-in human knowledge, because no heuristic is perfect and pruning can discard an unusual strong move before it is searched.

The museum contrasts this with Go, where it says symbolic techniques were considered passé, and where Google DeepMind's AlphaGo defeated Lee Sedol in 2016. Wikipedia makes a similar contrast: current chess engines such as Leela Chess Zero typically use reinforcement learning to train a neural network, rather than rules defined by human experts.

One detail from Wikipedia is a reminder of how opaque systems can look. It says a bug in Deep Blue's code caused an unintentional loop in the first game of the 1997 match, which it exited by choosing a random valid move. Kasparov, it says, misattributed the move to superior intelligence.

## What this means for engineering teams

- **Be careful what a benchmark proves.** On the museum's account, a famous result came largely from faster hardware, not new algorithms. When you see a milestone claim, ask which part is method and which is compute.
- **Search plus heuristics is still everyday engineering.** The museum notes that many algorithms behind web search and driving directions are rooted in symbolic AI.
- **Suggestion: expect odd behaviour to be misread.** Wikipedia's bug story is a small case of people reading intent into an unexplained output, which applies to opaque model behaviour today.
- **Hand-written knowledge has limits.** The museum's point about pruning discarding a good unusual move is a clear example of how rules can hide the best answer.

## Closing

Wikipedia calls the win a milestone in the history of AI. The museum notes it was hailed as a watershed, but argues that chess programs had by then become largely irrelevant to the wider field. This post's view is that the lasting lesson is about attribution: when a system succeeds, it pays to check whether the credit belongs to the idea, the data or the machine.
