---
title: "OpenAI and Anthropic say their models found weaknesses in some internet cryptography"
description: OpenAI and Anthropic say weaknesses found in testing do not affect NIST post-quantum standards. What the statement says, omits, and what defenders can do.
date: 2026-12-06
tags: [Security, AI, Research]
sources:
  - title: Joint statement from OpenAI and Anthropic on recent advances in cryptography, OpenAI
    url: https://openai.com/index/joint-statement-recent-advances-cryptography
  - title: Joint statement from Anthropic and OpenAI on recent advances in cryptography, Anthropic
    url: https://www.anthropic.com/news/joint-statement-cryptography
  - title: Accelerating Mozilla's post-quantum cryptography transition, The Mozilla Blog
    url: https://blog.mozilla.org/en/mozilla/post-quantum-transition/
aiAssisted: true
---

On 3 December Mozilla wrote that the US National Security Agency was advising an immediate transition to post-quantum cryptography, and that the nature of the underlying discoveries had not been disclosed to it. A joint statement dated 5 December 2026 from OpenAI and Anthropic now says more about where some discoveries came from. It is short, light on technical detail, and worth reading closely.

## What happened

The statement is published on [OpenAI's site](https://openai.com/index/joint-statement-recent-advances-cryptography) and on [Anthropic's](https://www.anthropic.com/news/joint-statement-cryptography) with essentially the same text (the order of the company names differs). According to the two companies, researchers at each of them separately found weaknesses in some of the cryptography that protects the internet, while testing unreleased models in recent months.

The statement makes these points:

- The weaknesses are in the underlying mathematics and have always existed.
- The findings do not affect NIST's post-quantum standards and are not an immediate threat to the public.
- Both companies reported them promptly to the US government, and say the government referred to these discoveries in its December 2 announcement.
- The weaknesses are unrelated to Anthropic's recent papers on lattice cryptography.
- Both companies are bringing forward the migration of their own systems from several years away to the first half of 2027, with critical systems finishing earlier.
- Access to the findings is restricted, security around their most capable models has been tightened, and they are not publishing their methods or exact discovery timelines.
- Both companies are increasing safeguards to stop their models helping to develop new attacks on widely used cryptography.

## Why it matters technically

What the statement does not say is as important as what it does. It does not name which cryptosystems are affected or how the weaknesses were found. Anyone who needs those details cannot get them from this source.

The timing invites a comparison with Mozilla's earlier post, which is the post's own observation rather than something either source claims. Mozilla's [post of 3 December](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) said the nature of the discoveries had not been disclosed to it, that it understood there had been a substantial advance in classical cryptanalysis of at least one widely deployed public-key cryptosystem, and that US agencies had said the advances do not present an immediate and widespread threat. The joint statement does not say whether it describes that same advance. Mozilla's working assumption was that at least one widely deployed asymmetric system could be within reach of well-resourced state actors. That was Mozilla's assumption as of 3 December, and the statement does not confirm or address it.

The statement also gives a reason for testing models on cryptography before release: it says finding weaknesses early gives defenders time to act, and that systems earn trust by surviving repeated attempts to break them. It cites the Turing Award-winning cryptographer Shafi Goldwasser as having written this week that slowing legitimate research will not prevent adversaries from making similar discoveries. The companies add that American labs are not the only research labs.

## What this means for engineering teams

The statement's own advice is brief: take the steps the NSA has laid out and speed up the move to post-quantum cryptography, whose new standards the companies say rely on different math principles that do not share the same weaknesses. Mozilla's post is more specific about web infrastructure, and in this post's view it is the more useful of the two for operators:

- **Enable the hybrid key exchange.** Mozilla says X25519MLKEM768 has been available in Firefox since 2024, is widely available in server software, and is critical for protecting users against harvest-now, decrypt-later attacks.
- **Use P-384 where you cannot.** Mozilla recommends P-384 for TLS key exchange where the hybrid is not deployable, and says it is supported even by servers limited to TLS 1.2 and may offer better protection in the interim.
- **Automate certificates.** Mozilla says post-quantum certificate options are not yet available, and suggests supporting automated certificate lifecycle systems such as ACME so that certificates can be replaced without manual work and incidents can be answered more quickly.

Beyond what the sources say, these suggestions are this post's own:

- **Inventory first.** List where you use RSA, elliptic curve and other public-key cryptography, including in internal services, firmware updates and signing.
- **Plan for a mixed state.** Some of your dependencies will move before others, so test with hybrid and classical connections both enabled.
- **Do not rely on rumours about which algorithm is affected.** Wait for details from NIST, your vendors or the government before replacing algorithms that the sources do not name.

## Closing

The practical message in both sources is to move to post-quantum cryptography, and the companies and Mozilla each say they are accelerating their own timelines. The open question is which existing cryptography is weaker than assumed, and the companies say they are not publishing their methods or exact discovery timelines. Until that changes, treat this as a prompt to inventory and migrate rather than a reason to panic.
