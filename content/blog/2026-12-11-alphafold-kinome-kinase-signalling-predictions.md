---
title: "AlphaFold Kinome: predicting which kinase acts on which protein, with confidence scores"
description: Google DeepMind's AlphaFold Kinome ranks kinases for protein sites and releases 150 million predictions. What it claims, its confidence scores, and caveats.
date: 2026-12-11
tags: [AI, Research]
sources:
  - title: "AlphaFold Kinome: Mapping the internal wiring of the cell, Google DeepMind"
    url: https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/
  - title: AlphaFold, Wikipedia
    url: https://en.wikipedia.org/wiki/AlphaFold
aiAssisted: true
---

On 10 December 2026 Google DeepMind introduced AlphaFold Kinome, a model built on AlphaFold 3 that predicts which kinases switch which proteins on and off. The announcement, [AlphaFold Kinome: Mapping the internal wiring of the cell](https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/), pairs its headline numbers with confidence scores for each prediction. All results below are DeepMind's own, drawn from its post. The linked paper is not covered here.

## What happened

DeepMind describes kinases as signalling enzymes that attach phosphate tags to specific sites on target proteins. It says confirming which kinase modifies a given protein needs a time-consuming wet-lab assay, and that for more than 95% of known protein phosphate sites across species, scientists still do not know which kinase is responsible. A faster, approximate route screens kinases against short peptide fragments, but DeepMind says this is costly and does not fully capture how full-length proteins fold and meet in three dimensions.

AlphaFold Kinome models the kinase, the full-length target protein and the cofactors together in 3D, building on AlphaFold 3. [Wikipedia's overview of AlphaFold](https://en.wikipedia.org/wiki/AlphaFold) says AlphaFold 3 was announced on 8 May 2024 and predicts the structure of complexes of proteins with DNA, RNA, ligands and ions. With EMBL's European Bioinformatics Institute, DeepMind is releasing more than 150 million kinase signalling predictions across six species in the AlphaFold Database, free for non-commercial research.

## Why it matters technically

DeepMind tested the model on unseen human sites against all 372 active human serine and threonine kinases. For each site the model ranks every candidate kinase, and DeepMind reports that a known kinase typically appears in the top 12 predictions, compared with the top 33 for wet-lab peptide screens, which it says would cut a biologist's typical shortlist by nearly two thirds.

The model also reports how far to trust each answer. It gives a pairwise interaction probability for each kinase and site, plus a site trust score that sorts each site into five tiers from Very Low to Very High. DeepMind says the top four tiers contain roughly 80% of catalogued human sites, that in the Very High tier the true kinase reaches a median rank of 5, and that Very Low sites are flagged for abstention rather than a weak guess. It adds that low-trust scores correlated with noisy lab detections in human mass-spectrometry data.

For generalisation, DeepMind says the model was trained only on human and mouse data. It reports a median rank of 4 for the true kinase across all 109 active kinases of fission yeast, an organism that diverged from mammals more than a billion years ago, with no yeast training examples. It then describes live-cell experiments with Sir Paul Nurse's laboratory at the Francis Crick Institute, in which switching off the kinase Ark1 led predicted new targets to lose their phosphate tags within minutes.

## What this means for engineering teams

The bullets below are this post's own suggestions, not claims made by DeepMind.

- **Suggestion: look for confidence information, not just accuracy.** DeepMind says the site trust tiers help researchers prioritise which pairs to test, and the abstention tier may be a pattern worth considering in other decision-support models.
- **Suggestion: check how the benchmark was built.** DeepMind evaluates on unseen human sites and on an unseen species. It is worth asking of any model whether its test data is separated from training in the same way.
- **Suggestion: treat the numbers as vendor-reported.** They come from the developer's own post, and independent replication would add confidence. The post covers the blog only, not the paper.
- **Suggestion: check the terms of use.** The database predictions are described as free for non-commercial research, which may matter for any commercial product.
- **Suggestion: use rankings to prioritise experiments, not replace them.** A shortlist still needs validation, as DeepMind's own live-cell work illustrates.
- **Suggestion: log which tier a prediction came from.** If you integrate these predictions into a pipeline, keeping the trust information alongside each result will make later review easier.

## Closing

AlphaFold Kinome applies a structure-prediction model to a network question, and pairs its predictions with an explicit statement of when not to trust them. In this post's view, that design choice deserves attention alongside the ranking numbers. The results are as reported by the developer and have not been independently tested here.
