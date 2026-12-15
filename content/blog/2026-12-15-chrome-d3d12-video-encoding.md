---
title: "Chrome 158 on Windows adds Direct3D 12 video encoding: HDR and 4:4:4 in hardware"
description: Chrome 158 on Windows uses Direct3D 12 for hardware video encoding, adding 10-bit HDR and 4:4:4 or 4:2:2 profiles. Requirements, WebCodecs checks and caveats.
date: 2026-12-15
tags: [Frontend, Web Platform]
sources:
  - title: Direct3D 12 video encoding ships in Chrome on Windows, Chrome for Developers
    url: https://developer.chrome.com/blog/d3d12-video-encoding
  - title: VideoEncoder, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/VideoEncoder
aiAssisted: true
---

The Chrome team's post [Direct3D 12 video encoding ships in Chrome on Windows](https://developer.chrome.com/blog/d3d12-video-encoding), published on 11 December 2026, describes a change in Chrome 158 that adds hardware encoding options on Windows that Chrome did not have before.

## What happened

According to Chrome, starting in Chrome 158 the browser on Windows uses the Direct3D 12 video encoding API for hardware-accelerated video encoding. Chrome says apps that encode with WebCodecs, WebRTC or MediaRecorder use it automatically on supported GPUs, with no code changes.

Previously, Chrome says, it encoded through Media Foundation transforms, components that GPU vendors ship with their drivers, each controlling how it builds the bitstream, manages reference frames and regulates bitrate, so behaviour varied between GPUs. With Direct3D 12, Chrome says it manages reference frames, configures rate control and writes the codec headers itself, while the GPU does the heavy encoding work. Frames already in GPU memory, such as camera or canvas frames, stay on the GPU.

## Why it matters technically

Chrome describes the following additions on Windows:

- **10-bit HDR.** HEVC Main 10 and AV1 Main at 10 bits are available in hardware, with the colour space signalled in the bitstream, including BT.2020 primaries and the PQ and HLG transfer functions. If input frames carry HDR10 static metadata, the encoder writes it into the stream.
- **Higher chroma resolution.** AV1 High profile at 4:4:4, and HEVC Range Extensions with 4:2:2 and 4:4:4 at 10 bits. Chrome explains that most video uses 4:2:0, which blurs coloured text and fine lines in screen content, and says the new profiles are a good fit for screen sharing, remote desktop and cloud gaming, and for production workflows where 4:2:2 is common.
- **Rate control and scalability.** Where the GPU supports them, constant and variable bitrate, per-frame quantizers and L1T2 temporal scalability.

Chrome gives some practical details about codec strings. For AV1 High profile, the string must include the monochrome and chroma subsampling fields, because without them it implies 4:2:0, which hardware High profile encoding does not accept. For HEVC Range Extensions, it reads bit depth and chroma format from constraint flags in the string.

MDN's page on [`VideoEncoder`](https://developer.mozilla.org/en-US/docs/Web/API/VideoEncoder) describes the WebCodecs interface that encodes `VideoFrame` objects into `EncodedVideoChunk` objects. It marks the feature as not Baseline, available only in secure contexts, and usable in dedicated web workers.

## What this means for frontend engineers

Chrome is clear that availability depends on the machine:

- **Know the requirements.** Chrome says the D3D12 encoder is used when Chrome 158 or later runs on Windows 11 version 24H2 (build 26100.2033) or later, on an Intel GPU from Gen 11 to Xe3 or an NVIDIA GPU up to the RTX 5090, with an up-to-date driver, and the GPU supports the requested codec and profile.
- **Expect fallbacks.** Otherwise, including on AMD and Qualcomm GPUs, Chrome keeps using Media Foundation encoders. VP9 also stays on Media Foundation, because the D3D12 API does not cover it. If no hardware encoder supports a configuration, WebCodecs falls back to software unless you set `hardwareAcceleration: 'prefer-hardware'`.
- **Check support in code.** Chrome says to always check with `VideoEncoder.isConfigSupported()`, and its 10-bit example tries an AV1 Main and then an HEVC Main 10 codec string in order, with a comment saying to fall back to 8-bit or software encoding if neither is supported.
- **Verify which encoder is active.** Chrome points to `chrome://media-internals` for WebCodecs, `chrome://webrtc-internals` for WebRTC and `chrome://gpu` for supported profiles.
- **Suggestion: test on several GPU vendors.** Chrome says that taking control of how bitstreams are built makes encoding behaviour more consistent across GPUs. This post's own reading is that Chrome's list of conditions still leaves a wide hardware matrix, so testing on more than one vendor is sensible.
- **Suggestion: log the chosen codec and encoder.** This post's own suggestion is that having it in diagnostics may help when someone reports a colour or quality problem.

## Closing

Moving hardware encoding to Direct3D 12 gives web apps on supported Windows machines HDR and 4:4:4 or 4:2:2 options that Chrome on Windows did not have before, and Chrome says no code changes are needed to use the new encoder. The conditions list matters as much as the features. This post's suggestion: treat the new profiles as an enhancement behind `isConfigSupported()`, and keep a tested fallback for everyone else.
