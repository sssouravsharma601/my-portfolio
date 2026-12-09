---
title: "Post-quantum SSH and a host key rotation on the Hugging Face Hub"
description: Hugging Face rotates SSH host keys on 9 December and adds post-quantum options. What changes, how to update known_hosts and CI safely, and why it matters.
date: 2026-12-09
tags: [Security]
sources:
  - title: Post-quantum SSH on the Hub, Hugging Face
    url: https://huggingface.co/blog/ssh-post-quantum
  - title: Secure Shell, Wikipedia
    url: https://en.wikipedia.org/wiki/Secure_Shell
  - title: Post-quantum cryptography, Wikipedia
    url: https://en.wikipedia.org/wiki/Post-quantum_cryptography
aiAssisted: true
---

Hugging Face is changing the SSH host keys of its Git and compute endpoints today, 9 December 2026, and is adding post-quantum algorithms. The announcement, [Post-quantum SSH on the Hub](https://huggingface.co/blog/ssh-post-quantum), includes guidance for teams that pin SSH host keys in CI, and this post summarises it. The steps below are Hugging Face's and have not been independently tested here.

## What happened

According to Hugging Face, at 09:00 UTC on 9 December it will rotate the SSH host keys of three endpoints: hf.co (Git over SSH), ssh.hf.space (Spaces) and ssh.hf.jobs (Jobs). Each new set includes a post-quantum host key. The company says tokens and HTTPS access are not affected, and that people using `https://huggingface.co/` remotes do not need to do anything.

The post lists the other changes:

- The servers offer the hybrid post-quantum key exchange `mlkem768x25519-sha256`, live since 3 December.
- Since 7 December, users can add `ssh-mldsa44-ed25519` keys to their accounts.
- The endpoints refuse RSA signatures that use SHA-1 (`ssh-rsa`) from the rotation. Hugging Face says RSA keys of any size keep working with OpenSSH clients since version 7.2, which sign with SHA-2, and only older clients or libraries that always sign with SHA-1 are affected.
- DSA keys are no longer accepted. Ed25519, ECDSA and RSA keys keep working.

## Why it matters technically

Wikipedia's overview of post-quantum cryptography says NIST finalised its first standards in August 2024, including the lattice-based ML-KEM for key establishment and ML-DSA for signatures, and cites "harvest now, decrypt later" as a motivation for early adoption. Hugging Face's post describes the two new algorithms as hybrids: `mlkem768x25519-sha256` combines ML-KEM-768 (NIST FIPS 203) with X25519, and the connection stays secure as long as either part holds. `ssh-mldsa44-ed25519` combines ML-DSA-44 (NIST FIPS 204) with Ed25519, and a signature is valid only if both parts verify. It says OpenSSH supports the key type from version 10.6, and that clients older than that ignore the `ssh-mldsa44-ed25519` lines in `known_hosts`.

The more transferable lesson is operational. SSH relies on clients recognising a server's host key, and Wikipedia's article on [Secure Shell](https://en.wikipedia.org/wiki/Secure_Shell) notes that SSHFP DNS records can publish host key fingerprints to help verify a host. In this post's own reading, a rotation breaks that trust relationship unless clients learn the new key through a channel they trust.

## What this means for engineering teams

Hugging Face's guidance for the cutover is specific:

- **Pin new and old keys together before the rotation.** Hugging Face says SSH accepts a key that matches any line in `known_hosts`, so adding the new lines next to the old ones keeps jobs working through a cutover that takes a few minutes.
- **Remove old keys afterwards, carefully.** The post warns that `ssh-keygen -R` with a hostname removes all lines for that host, including the new ones, so edit the file or add the new lines back.
- **Keep strict host key checking in CI.** It recommends `StrictHostKeyChecking=yes`, and says to make sure pinned keys are in the `known_hosts` file that Git reads.
- **Do not fill `known_hosts` with `ssh-keyscan`.** Hugging Face says its output is not authenticated.
- **Expect no automatic update.** The servers do not support OpenSSH's `UpdateHostKeys` extension, so clients will not pick up new keys on their own.
- **Verify fingerprints out of band.** If a client is prompted, compare the key type and full SHA256 fingerprint with the list Hugging Face publishes, and stop if anything differs.

Beyond that post, these are this post's own suggestions:

- **Inventory what pins what.** Search images, deploy scripts and CI configuration for pinned host keys and `ssh-keyscan` calls before the next provider rotation.
- **Test with an old client.** If anything in your estate predates OpenSSH 7.2, check whether it signs with SHA-1.
- **Retire DSA and SHA-1 keys now.** Hugging Face's change shows providers can stop accepting them.

## Closing

Hugging Face's announcement pairs the move towards post-quantum algorithms with a concrete procedure for changing host keys. Whether or not you use the Hub, this post's suggestion is to reuse that checklist for your own rotations, and the first step is finding out where your pins live.
