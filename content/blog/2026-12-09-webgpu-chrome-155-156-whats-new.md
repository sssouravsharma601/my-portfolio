---
title: "WebGPU in Chrome 155 and 156: linear wide-gamut canvas, unaligned textures and more"
description: Chrome's WebGPU update covers early-Z hints, unaligned compressed textures, linear wide-gamut canvas colour and f16 on Linux. What each does and how to detect.
date: 2026-12-09
tags: [Frontend, Web Platform]
sources:
  - title: What's New in WebGPU (Chrome 155-156), Chrome for Developers
    url: https://developer.chrome.com/blog/new-in-webgpu-155-156
  - title: WebGPU API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
  - title: WGSLLanguageFeatures, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/WGSLLanguageFeatures
  - title: GPUCanvasContext configure() method, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/GPUCanvasContext/configure
aiAssisted: true
---

The Chrome team's roundup for versions 155 and 156, [What's New in WebGPU](https://developer.chrome.com/blog/new-in-webgpu-155-156), was last updated on 15 October 2026. This post summarises it and adds a few suggestions, which are labelled as such.

## What happened

Chrome's post lists several additions. The main items are:

- **A `fragment_depth` WGSL extension.** Writing to the `frag_depth` built-in in a fragment shader typically makes drivers disable early-Z optimisation for the whole draw call, because they cannot guarantee the written depth matches the interpolated depth. The extension lets you declare a `less` or `greater` mode, so the GPU can keep the optimisation. Chrome's post carries a warning that this extension is temporarily disabled on all platforms because of shader compilation errors on Windows.
- **The `texture-compression-unaligned` feature.** It allows compressed textures whose dimensions are not integer multiples of the block size, such as 4x4 for BC, ETC2 and ASTC formats, so you no longer have to pad or scale textures. Chrome credits an external contributor for the feature, specification and conformance test work.
- **The `srgb-linear` and `display-p3-linear` colour spaces.** The WebGPU canvas context can render directly into extended-range linear spaces for wide-gamut displays. Chrome's example configures the canvas with the `rgba16float` format and the `display-p3-linear` colour space.
- **A `snorm10-10-10-2` vertex format**, a packed 32-bit format for attributes such as normals.
- **`shader-f16` support on Linux** for recent NVIDIA GPU drivers.

The post also says bindless rendering is available for early experimentation on Android, Linux and Windows, and points to a separate article for how to enable it.

## Why it matters technically

Chrome says the linear colour spaces maintain a linear relationship between pixel values and physical luminance, which it calls ideal for physical light rendering in games and for spatial processing such as anti-aliasing, interpolation and decimation. For unaligned compressed textures, Chrome says that removing the need to pad or scale textures preserves the original compression fidelity without scaling distortion.

The detection patterns in Chrome's examples are worth copying. WGSL language extensions are checked with `navigator.gpu.wgslLanguageFeatures`, and Chrome recommends adding a `requires` directive at the top of the shader to signal possible non-portability. Optional features such as `texture-compression-unaligned` are checked on the adapter and then requested explicitly when creating the device.

MDN's [WebGPU API overview](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) says the API is not Baseline because it does not work in some of the most widely used browsers, and that it is available only in secure contexts. Its page on [`WGSLLanguageFeatures`](https://developer.mozilla.org/en-US/docs/Web/API/WGSLLanguageFeatures) says not all WGSL extensions are available in all browsers that support WebGPU, that the exact set varies across implementations and devices and may change over time, and recommends thorough testing of any extensions you choose to use.

## What this means for frontend engineers

- **Suggestion: feature-detect everything.** Check the WGSL language feature set and adapter features before using them, and keep a fallback path. MDN's own advice is to test any extensions you choose to use.
- **Suggestion: treat `fragment_depth` as unavailable for now.** Chrome says it is temporarily disabled on all platforms, so avoid depending on it until the warning is removed.
- **Suggestion: plan wide-gamut rendering deliberately.** MDN's [`configure()` page](https://developer.mozilla.org/en-US/docs/Web/API/GPUCanvasContext/configure) lists only `srgb` (the default) and `display-p3` as colour space values, so the linear options described by Chrome are not reflected there. Check the current documentation and test on a wide-gamut display.
- **Suggestion: test on more than one GPU vendor.** Chrome's list includes vendor- and platform-specific items such as the NVIDIA-on-Linux `shader-f16` change and a Windows-specific disabled extension.
- **Suggestion: log which features your pipeline used.** Recording the enabled features in diagnostics makes graphics bugs far easier to reproduce on other machines.
- **Suggestion: have a non-WebGPU path.** Because MDN says the API is not Baseline, keep a WebGL or static fallback for users whose browsers lack it.

## Closing

Chrome's 155 and 156 roundup lists several specific additions, and one of them, `fragment_depth`, is currently switched off. The post's suggestion is to adopt each feature behind detection, check its status in Chrome's notes, and treat WebGPU as an enhancement over a fallback while MDN lists it as not Baseline.
