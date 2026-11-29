---
title: "Inside the Codex sandbox: OS-level limits for a coding agent"
description: OpenAI explains how Codex confines commands with macOS Seatbelt, Linux bubblewrap and seccomp. What the defaults allow and how teams can tune them.
date: 2026-11-29
tags: [AI, Security]
sources:
  - title: Inside the Codex sandbox, OpenAI
    url: https://openai.com/index/inside-the-codex-sandbox/
  - title: seccomp, Wikipedia
    url: https://en.wikipedia.org/wiki/Seccomp
aiAssisted: true
---

Coding agents run commands on real machines, which makes the boundary around those commands a security question rather than a convenience. On 18 November 2026 OpenAI published [Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/), an engineering write-up by Michael Bolin on how its Codex agent limits what a command can touch. It is unusually concrete, and it is useful reading even if you never use Codex.

## What happened

The post describes a defence-in-depth approach. Training and alignment are one layer; the Codex harness adds another by running commands inside a sandbox with filesystem and network limits that users control.

The built-in `:workspace` profile is deliberately conservative. According to the post, with a Git repository as the workspace root it allows writes within the workspace while keeping directories such as `.git` and `.codex` read-only, so Codex can edit source without asking permission each time but cannot directly change Git hooks or its own configuration. It allows broad filesystem reads, because compilers and build tools depend on files outside the repository, and it disables network access.

OpenAI is candid about what that leaves open. Because reads are broad, sensitive files elsewhere on the machine, such as config files containing API keys, may remain readable. It also gives an example of harm that survives the sandbox: an agent could modify a locally installed package such as `node_modules/prettier`. That change might not show up in `git status` because `node_modules` is often ignored, and if the user's editor runs that copy of Prettier on save, the code would execute outside the sandbox.

## Why it matters technically

According to OpenAI, rather than moving work into a virtual machine or container, Codex uses each platform's own sandboxing facilities to constrain commands in the user's existing environment. The post's reasoning is practical: reproducing a laptop's setup in Docker takes work, and some tools, such as an iOS build toolchain and simulator, need the host.

Policy is expressed as named permission profiles in `config.toml`. Filesystem entries can be `read`, `write` or `deny`, and profiles can extend built-in ones:

```toml
[permissions.dev]
extends = ":workspace"

[permissions.dev.filesystem.":workspace_roots"]
".vscode" = "read"
"**/*.env" = "deny"
```

For networking there are roughly three options: disabled, fully enabled, or restricted through a proxy that applies domain rules. Explicit deny rules take precedence over allow rules. The post makes a subtle point about ordering: because even a DNS lookup can leak information encoded in a hostname, the proxy resolves a hostname only after deciding it is allowed or approved. It adds that broad wildcard rules or access to DNS services can still permit DNS-based exfiltration.

Enforcement differs by operating system:

- **macOS** uses Seatbelt, with policies written in Sandbox Profile Language and invoked through `sandbox-exec`. The post notes that command is documented as deprecated and that Apple does not document the language for third-party use, but says other software, including Chrome and Chromium, still relies on Seatbelt.
- **Linux** combines bubblewrap, which builds an isolated filesystem view in a separate mount namespace, with seccomp-bpf for system-call filtering. Wikipedia's [seccomp article](https://en.wikipedia.org/wiki/Seccomp) describes seccomp as a Linux kernel facility that lets a process make a one-way transition into a "secure" state with a very limited set of permitted system calls, with seccomp-bpf extending it to filter system calls using a configurable policy written as Berkeley Packet Filter rules. OpenAI's launcher also sets the `no_new_privs` flag so that child processes cannot gain extra privileges, for example through a setuid executable.
- **Windows** is in transition. The post says Codex is replacing its existing sandbox with one built on Microsoft's MXC library, citing the old design's need for administrator access and its persistent setup state on the host.

## What this means for engineering teams

Whether you adopt Codex or evaluate any other coding agent, the post prompts a set of questions.

- **Treat read access as a data-exposure decision.** Broad reads are a trade-off the vendor itself acknowledges. If secrets live in your workspace, deny them explicitly; the profile syntax above shows how in Codex.
- **Remember that "inside the sandbox" is not "safe".** The `node_modules` example shows how a write that the sandbox permits can run later, outside it. Review what your tooling executes automatically, such as formatters on save and Git hooks.
- **Prefer a proxy with domain rules to blanket network access.** Keep deny rules for known-bad destinations, and be wary of wildcards, given the DNS caveat.
- **Sandbox the helpers too.** The post says the harness does not sandbox the command used to start a stdio MCP server by default, because it cannot reliably infer what the server needs. It shows how to wrap such a server with the `codex sandbox` command and a profile that disables network access, so that is worth doing for servers you do not fully trust.
- **Constrain choices centrally.** The post describes layered configuration and administrator-supplied requirements that limit which permission profiles users can select. Large organisations should use that rather than relying on individual discipline.
- **Test your profiles.** The `codex sandbox` command runs an arbitrary command under a profile, so you can confirm that a write you meant to block really fails.

## Closing

The strongest idea in the post is its honesty about limits: a sandbox narrows what a command can do, and each default is a trade-off between usefulness and exposure. Reading the choices OpenAI made, and where it says they fall short, is a good template for threat-modelling any agent that runs code on your behalf.
