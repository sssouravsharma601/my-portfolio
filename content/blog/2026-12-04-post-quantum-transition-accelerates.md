---
title: "Post-quantum cryptography: what Mozilla and eight tech firms said this week"
description: Mozilla is accelerating its post-quantum plans and eight tech firms back US guidance to migrate. What was said, what is unknown, and what operators should do.
date: 2026-12-04
tags: [Security, Research]
sources:
  - title: Accelerating Mozilla's post-quantum cryptography transition, The Mozilla Blog
    url: https://blog.mozilla.org/en/mozilla/post-quantum-transition/
  - title: Joint statement on transition to post-quantum cryptography, OpenAI
    url: https://openai.com/index/joint-statement-post-quantum-cryptography/
  - title: Post-quantum cryptography, Wikipedia
    url: https://en.wikipedia.org/wiki/Post-quantum_cryptography
aiAssisted: true
---

Two statements this week put the post-quantum transition back on the agenda for anyone who runs a web server. On 2 December 2026 a group of eight companies published a [joint statement](https://openai.com/index/joint-statement-post-quantum-cryptography/) supporting US government guidance on migration, and on 3 December Mozilla set out [how it is accelerating its own plans](https://blog.mozilla.org/en/mozilla/post-quantum-transition/). Mozilla attributes its move to news of US National Security Agency advice, but neither statement explains the underlying technical discovery, so this post sticks to what was said and what operators can do about it.

## What happened

The joint statement is short. It comes from Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle. They say they strongly support guidance from the US government urging organisations to move to the algorithms in the NIST Post-Quantum Cryptography standards, and to accelerate the migration as soon as possible. The statement links to that guidance, but this post does not describe the guidance itself, only how the companies and Mozilla characterise it. The statement does not say whether it refers to the same NSA advice that Mozilla cites.

Mozilla's post is more detailed. Its authors say they are responding to news that the US National Security Agency is advising an "immediate transition" to post-quantum cryptography following "recent discoveries that impact the security of some cryptographic systems currently in use". Mozilla says the nature of those discoveries has not been disclosed to it, but that it understands there has been a substantial advance in classical cryptanalysis of at least one widely deployed public-key cryptosystem. It also quotes a joint statement from US agencies saying the advances "do not present an immediate and widespread threat". Mozilla's working assumption is that at least one widely deployed asymmetric cryptosystem could now be within reach of well-resourced state actors, which it describes as an immediate but narrow threat to high-value targets. That is Mozilla's assumption, not a confirmed finding.

## Why it matters technically

Some background helps. According to Wikipedia's overview, NIST finalised its first three post-quantum standards in August 2024, including ML-KEM (FIPS 203) for key establishment and ML-DSA (FIPS 204) for signatures. The same article notes that "harvest now, decrypt later" is a motivation for early adoption: traffic recorded today may still be sensitive years from now. One plausible reading, which is this post's own inference and not stated in the sources, is that key exchange is the more urgent part: recorded traffic can be attacked later, while a forged signature generally has to be useful when it is presented.

Mozilla's post gives concrete numbers and choices:

- Firefox has supported post-quantum encryption in TLS since October 2024, and Mozilla says 52% of Firefox-initiated TLS handshakes are already protected. Mozilla says wider use is limited by servers that have not deployed the algorithms.
- Firefox offers the hybrid X25519MLKEM768 key share alongside classical ones. Mozilla will keep preferring the hybrid, and where it is unavailable it will promote the P-384 curve ahead of X25519 and P-256.
- Post-quantum authentication in TLS landed in Firefox last month and is usable with private certificate infrastructure. Mozilla says there are no publicly trusted post-quantum certificate authorities yet, and that it believes Merkle Tree Certificates are the right path for the web.
- Mozilla says Certificate Transparency, CRLite and OneCRL make it hard to abuse a targeted key without detection and narrow the window in which a compromised signing key is useful. It says these systems let it protect Firefox users within 3 hours of disclosure of last month's eMudhra incident.

## What this means for operators and engineers

Mozilla's post gives specific advice, which is the most actionable part of this week's news. Items marked as suggestions are this post's own additions, not Mozilla's.

- **Enable X25519MLKEM768 in your TLS stack.** Mozilla says it is widely available in server software and critical for protecting users against harvest-now, decrypt-later attacks. Suggestion: check your load balancers, CDN and TLS terminators, not only your origin servers.
- **Use P-384 where you cannot.** Mozilla recommends enabling P-384 for key exchange where the hybrid cannot be deployed, and says it works even on servers limited to TLS 1.2. That is Mozilla's recommendation for the interim, not a replacement for migration.
- **Automate certificate renewal.** Post-quantum certificate options are not yet available, so Mozilla suggests preparing with ACME so you can replace certificates quickly when needed, including after an incident.
- **Inventory your own cryptography (suggestion).** Mozilla says some of its own components still use P-256, Curve25519 or RSA-2048 and that it is deciding whether to move first to stronger classical algorithms or straight to post-quantum ones.
- **Prioritise by data lifetime (suggestion).** Anything that must stay confidential for years, and anything an adversary might already be recording, comes first.
- **Do not over-read the news (suggestion).** The facts in these sources are limited: advice to move, an advance that Mozilla says has not been disclosed to it, and a US agency statement, as quoted by Mozilla, that there is no immediate and widespread threat. Avoid emergency changes that you cannot test.

## Closing

Both statements point towards the standardised post-quantum algorithms, and Mozilla adds interim classical measures and easier certificate replacement. The unresolved question is which cryptosystem the advance affects, which Mozilla says it has not been told. Until the government or researchers say more, treat Mozilla's reading as an informed assumption and plan around the controls you can verify today.
