---
title: "AlphaGo in 2016: why Go needed deep learning when chess did not"
description: "A history of AlphaGo's 2016 win over Lee Sedol: why brute-force search failed at Go, how policy and value networks changed it, and what came after."
date: 2027-01-01
tags: [History, AI]
sources:
  - title: "AI and Play, Part 2: Go and Deep Learning, Computer History Museum"
    url: https://computerhistory.org/blog/ai-and-play-part-2-go-and-deep-learning/
  - title: AlphaGo, Wikipedia
    url: https://en.wikipedia.org/wiki/AlphaGo
aiAssisted: true
---

When AlphaGo beat Lee Sedol in March 2016, it marked a shift away from the search-heavy methods associated with chess. The Computer History Museum's [AI and Play, Part 2](https://computerhistory.org/blog/ai-and-play-part-2-go-and-deep-learning/), written by Hansen Hsu in August 2020, and [Wikipedia's AlphaGo article](https://en.wikipedia.org/wiki/AlphaGo), a page that changes over time, explain why Go resisted the methods that won at chess, and what replaced them.

## What happened

Wikipedia says that in October 2015 the original AlphaGo became the first computer Go program to beat a human professional without handicap on a full-sized 19 by 19 board, defeating the European champion Fan Hui five games to nil. In March 2016, it says, AlphaGo beat the nine-dan professional Lee Sedol in a five-game match, four games to one, after losing the fourth game. In May 2017, at the Future of Go Summit, a version called AlphaGo Master beat Ke Jie, then ranked number one, in a three-game match. Wikipedia adds that DeepMind retired AlphaGo after that match.

## Why search was not enough

The museum's Part 2 says chess AI had beaten humans by 1997, and that Deep Blue's brute-force search showed little intelligence was needed to play grandmaster-level chess given enough raw computing power. It argues that Go was different. It says a player can place a stone in 19 times 19, or 361, positions, a branching factor of 361 compared with 38 for chess, giving an estimated 10 to the power of 170 board configurations. Wikipedia agrees in substance: it says Go's strategic and aesthetic nature makes it hard to construct an evaluation function directly, and its much larger branching factor makes traditional methods such as alpha-beta pruning and heuristic search prohibitively difficult. Almost two decades after Deep Blue, it says, the strongest Go programs only reached about amateur 5-dan level and could not beat a professional without a handicap.

## What AlphaGo did differently

The museum describes a shift between 1997 and 2016 from programs with preprogrammed rules to machine learning, where the program learns the rules from data. It names the two enabling conditions of the deep learning era as large datasets and GPU computing power.

On AlphaGo's design, the museum says it still uses a form of tree search, specifically Monte Carlo tree search, but also uses deep learning to decide which moves to make. One network, the policy network, makes move choices, and a second, the value network, predicts which player will win. The networks are fed records of human games in a supervised stage, then AlphaGo plays itself thousands of times in a reinforcement learning stage. Wikipedia describes the same combination, with Monte Carlo tree search guided by a value network and a policy network, both implemented with deep neural networks. In the museum's view, the system's experience and the data from human games stand in for the hand-crafted heuristics symbolic AI used to prune the search tree.

## After the match

Wikipedia reports that the self-taught AlphaGo Zero, described in an October 2017 article in Nature, surpassed the strength of the version that played Lee Sedol in three days by winning 100 games to 0, and that its successor AlphaZero was perceived as the world's top Go player by the end of the 2010s. The museum says DeepMind found that training with prior human knowledge was not only unnecessary but less effective, and that AlphaZero learned Go, chess and shogi from reinforcement learning only.

The museum presents both sides on limits. It says most deep learning systems are fragile and narrowly special-purpose because they need a lot of data, which leads many to doubt that deep learning is the path to artificial general intelligence. It notes scepticism about whether game-playing skill transfers to the real world, citing Rodney Brooks's 1990 argument that general AI must be grounded in the physical world, while also noting that some have renewed confidence that game-playing AI has relevance elsewhere.

## What this means for engineering teams

- **Check what actually limits your problem.** The museum says brute-force search was enough for grandmaster-level chess given raw computing power, while Go, with a branching factor of 361 against 38 for chess, was impervious to it. This post's reading is that teams should ask whether their problem is bounded by compute or by search-space shape.
- **Hybrid designs can beat either extreme.** Both sources describe AlphaGo as combining tree search with learned networks. This post's reading is that the useful lesson is combination, not replacement.
- **Learned components replace hand-written heuristics, with costs.** The museum says learning stood in for hand-crafted rules, but also notes that most deep learning systems are fragile and narrowly special-purpose because they need a lot of data.
- **Suggestion: be careful generalising from games.** The museum lays out the debate about whether game results transfer to real tasks. This post's advice is to treat game benchmarks as evidence of method, not of general capability.

## Closing

AlphaGo's result is often told as a single dramatic match. The two sources show a longer arc: a game that search could not crack, a change in how programs get their knowledge, and a still-open argument about how far the approach reaches.
