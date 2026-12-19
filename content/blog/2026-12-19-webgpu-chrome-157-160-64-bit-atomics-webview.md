---
title: "WebGPU in Chrome 157-160: 64-bit atomic min and max, a test flag and a WebView switch"
description: Chrome 157 to 160 adds 64-bit atomic min and max to WebGPU, a compatibility-mode test flag and a WebView off switch. What changed and how to feature-detect it.
date: 2026-12-19
tags: [Frontend, Web Platform]
sources:
  - title: What's new in WebGPU (Chrome 157-160), Chrome for Developers
    url: https://developer.chrome.com/blog/new-in-webgpu-157-160
  - title: GPUSupportedFeatures, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/GPUSupportedFeatures
  - title: GPUAdapter requestDevice() method, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapter/requestDevice
  - title: WebGPU API, MDN Web Docs
    url: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
aiAssisted: true
---

The Chrome team's [What's new in WebGPU (Chrome 157-160)](https://developer.chrome.com/blog/new-in-webgpu-157-160), published on 15 December 2026, covers four Chrome releases in one post. This post picks the items most relevant to people who write, ship or embed WebGPU code.

## What happened

**64-bit atomic min and max.** Chrome adds a GPU feature called `atomic-vec2u-min-max`. According to the post, it lets WGSL shaders run 64-bit unsigned integer atomic minimum and maximum operations on an atomic value made of two 32-bit parts, even though WGSL has no 64-bit integer type. The post's example is a visibility buffer for software rasterisation: each invocation packs a 32-bit depth into the most significant bits and a 32-bit payload, such as a triangle ID, into the least significant bits, so one atomic write records both for the closest fragment.

The post lists rules that limit it. The variables must be in the storage address space with read-write access, and are not allowed in the workgroup address space. Only the new `atomicStoreMin()` and `atomicStoreMax()` built-ins work on them, so functions such as `atomicLoad()` do not, and the result has to be read in a later pass or by copying the buffer back. Neither function returns a value, so they cannot be used to synchronise invocations. Chrome says the feature covers only min and max because some devices support 64-bit atomics but not every 64-bit atomic operation, and this keeps it available on as many devices as possible.

**Other changes in the post:**
- **Unsafe features in `chrome://gpu`.** With the `--enable-unsafe-webgpu` flag, the adapter supported features list now includes unsafe WebGPU features.
- **Compatibility-mode test flag.** A new "Use WebGPU adapter" flag, at `chrome://flags/#force-webgpu-adapter`, makes WebGPU use the OpenGL ES backend, so you can test compatibility mode on devices that would normally get a Vulkan or D3D adapter. It is available on Android, Linux and Windows. Chrome's example also needs the shader to declare the feature with an enable directive, `enable atomic_vec2u_min_max;`.
- **WebView off switch.** Android apps using WebView can turn off WebGPU for a WebView instance with the `setWebGraphicsEnabled()` method on WebSettings, available through the AndroidX WebKit library when the `WEB_GRAPHICS_ENABLED` feature is supported. It also turns off WebGL 1 and 2, and web graphics stay on by default. When off, `navigator.gpu.requestAdapter()` resolves to null and logs a console warning.
- **Dawn.** Chrome's WebGPU implementation, Dawn, now marks stable APIs in a version file and adds an `allow_experimental_apis` instance toggle that rejects experimental features when off. The post says it is off by default for now but will soon be on by default.

## Why it matters technically

MDN's WebGPU page describes the API as the successor to WebGL with first-class support for general-purpose GPU computation, and says WebGPU will keep getting new features. Chrome's example for 64-bit atomics checks the adapter's features before requesting the feature, which suggests treating it as optional. MDN's page for `GPUSupportedFeatures` says not all features are available in all browsers that support WebGPU, even if the hardware supports them, because of constraints in the system, browser or adapter.

The usage pattern follows MDN's documentation for `requestDevice()`. You check the adapter's `features` set, then list what you need in `requiredFeatures`. MDN says the call fails if the adapter cannot provide a required feature. Chrome's example does exactly this, throwing an error when the adapter lacks `atomic-vec2u-min-max`.

## What this means for frontend engineers

- **Feature-detect, then degrade.** Suggestion: treat 64-bit atomics as an optimisation path, not a requirement. Check `adapter.features.has(...)` and keep a fallback path for devices that lack it. The post gives no cross-browser support information, so check other engines before relying on it.
- **Test compatibility mode.** If you target a wide device range, the new flag gives a way to see how your app behaves on the OpenGL ES backend without owning such a device. Suggestion: treat the result as a quick check, since the post gives only the flag's purpose.
- **Mind WebView.** If you ship an Android app with a WebView, the new setting lets the host app switch WebGPU and WebGL off. Your page should handle a null result from `requestAdapter()` gracefully, as the post says that is what it returns when disabled.
- **Do not depend on unsafe flags.** The `--enable-unsafe-webgpu` flag is a Chrome launch flag, and the post says only that it exposes unsafe features in `chrome://gpu`. Suggestion: do not assume your users have it set.

## Closing

This release series is incremental: one new compute primitive, a flag for testing compatibility mode and a control for embedders. The recurring lesson is to detect features at runtime and design for the device that does not have them.
