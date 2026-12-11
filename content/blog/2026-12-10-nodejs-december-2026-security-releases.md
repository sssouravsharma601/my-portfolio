---
title: "Node.js December 2026 security releases: four high-severity fixes to check first"
description: Node.js 26.15.0, 24.24.0 and 22.24.0 fix four high-severity bugs, including TLS renegotiation and IPv6 checks. What each affects and how to triage.
date: 2026-12-10
tags: [Security]
sources:
  - title: Wednesday, December 9, 2026 Security Releases, Node.js
    url: https://nodejs.org/en/blog/vulnerability/december-2026-security-releases
  - title: Node.js 24.24.0 (LTS), Node.js
    url: https://nodejs.org/en/blog/release/v24.24.0
  - title: TLS (SSL), Node.js documentation
    url: https://nodejs.org/api/tls.html
aiAssisted: true
---

Node.js published its pre-announced security releases on 9 December 2026. According to the project's [security advisory](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases), updates for the 26.x, 24.x and 22.x lines fix a batch of vulnerabilities, four of them rated high. The pre-announcement said the highest severity would be high, and that is what shipped.

## What happened

The three fixed versions are 26.15.0, 24.24.0 and 22.24.0. The release notes for [24.24.0](https://nodejs.org/en/blog/release/v24.24.0) describe it as a security release and list each security fix with its CVE identifier, contributor and severity. The advisory itself runs to many issues. Node.js says its note applies to the 26.x, 24.x and 22.x lines, and repeats its standing warning that End-of-Life versions are always affected when a security release occurs.

The four high-severity issues, summarised here in the advisory's order:

- **HTTP/2 use-after-free.** A remote, unauthenticated client can crash a server that uses `stream.respondWithFD()`. The advisory says the attack works over TLS and cleartext HTTP/2 with default settings, by resetting the stream while a file read is still pending.
- **TLS renegotiation keeps `authorized` set.** On TLS 1.2, a client that renegotiates and switches to a certificate that fails verification can still be reported as authorized.
- **Bracketed IPv6 literal skips IP SAN matching.** The advisory describes this as an incomplete fix for an earlier issue.
- **PEM public key blocks the event loop.** A PEM key with encryption headers can make OpenSSL wait for a pass phrase on stdin or the terminal.

## Why it matters technically

In this post's view, the renegotiation bug is the one most likely to need a design review. The advisory says it affects servers configured with `requestCert`, a `ca` and `rejectUnauthorized` set to false that check `authorized` together with the certificate identity to authenticate users. In that setup, a client that first connects with a valid certificate from the trusted CA can renegotiate with a certificate for another identity, issued by an untrusted CA, and still appear authorized. Node's own [TLS documentation](https://nodejs.org/api/tls.html) says `tlsSocket.authorized` indicates whether the client was verified by one of the server's supplied certificate authorities, that unauthorized connections may still be accepted depending on settings, and that TLS 1.3 does not support renegotiation.

The IPv6 issue affects clients. The advisory says `tls.checkServerIdentity()` did not recognise a bracketed IPv6 literal such as the form returned by `new URL().hostname`, so it compared it against certificate DNS names instead of IP address entries. An attacker who can present a certificate, typically from a private or internal CA, could impersonate the server to clients that pass the bracketed hostname to `https.request()` or `tls.connect()`.

The advisory also lists a larger set of medium-severity issues, including HTTP/2 memory limits, mutual TLS session resumption, SNI trust policy handling, a `net.Server` block list that is dropped when a server is transferred to a worker, and a Permission Model path race on 26.x. It lists one low-severity issue in the Permission Model as well.

## What this means for engineering teams

- **Upgrade to the fixed versions.** 26.15.0, 24.24.0 or 22.24.0, depending on your line. The advisory says all users of the affected lines are affected by the high-severity issues.
- **Check for End-of-Life runtimes.** The advisory says End-of-Life versions are always affected when a security release occurs, and points readers to the Node.js Release Schedule to choose an up-to-date version.
- **Suggestion: triage by exposure.** Teams using `respondWithFD()` on HTTP/2 servers, client-certificate authentication with `rejectUnauthorized` disabled, bracketed IPv6 hostnames in outbound TLS, or untrusted PEM input to the crypto functions listed in the advisory should look first.
- **Suggestion: search code for the affected calls.** A repository search for those APIs gives a quick inventory before the upgrade is rolled out.
- **Suggestion: prefer rejecting unauthorised clients at the TLS layer.** The renegotiation issue shows the risk of relying on an application-level `authorized` check.
- **Suggestion: pin runtime versions in CI and images.** That makes a rollout like this a single change, and shows which services are lagging.

## Closing

The advisory is long, but its structure helps: four high-severity issues to look at first, a larger group of medium ones, several of which depend on how you configure TLS and HTTP/2, and an End-of-Life warning that applies to everyone on an unsupported release. This post's suggestion is to upgrade first, then to check which of your services use the affected features.
