# 04 · Performance & memory assessment

## What was measured
| Item | Result | How |
|---|---|---|
| Android and iOS JS bundles | **1.8 MB Hermes bytecode each**, build clean | `npx expo export --platform android --platform ios` |
| Type check | passes (`tsc --noEmit`, strict) | CI-style |
| Automated tests | **199 passing** in 8 suites: provider adapters, state machine, windowing, layout, catalog/depth, SQLite (catalog, notes, migration, backup), UI with mocked WebView | `npm test` |
| SQLite seed + read | correct and idempotent (real SQL, in-memory) | `repository.test.ts` |

## Notes performance (SQL, in-memory, not on-device)
Search uses `LIKE` over a handful of columns with no index; fine for thousands of notes, and untested beyond a few. Large backups are shared as text through the OS share sheet; very large exports (hundreds of KB) may be truncated by some share targets (📱 to check).

## What was **not** measured (no device, no emulator in the build container)
Native memory per WebView, frame rate while paging, time-to-first-frame per provider, battery, thermals, cold-start time, behaviour under low-memory kill. **I make no numeric memory claims.**

## Design expectations (hypotheses to be confirmed on device)
- Each embed is a full browser renderer (WebView + provider's JS player). Mounting one per page for a 13-item feed would be unsafe; hence `preloadAhead = 0` and unmount on leave.
- Cost trade-off: no pre-mount means each swipe waits for provider load (expect hundreds of ms to seconds). The in-app diagnostics panel records `ms-to-ready` per provider so the choice of `preloadAhead = 1` can be made with data.
- Instagram/Facebook cannot be paused, so unmounting is the only way to stop audio.

## Built-in instrumentation
Header 📊 button shows: players mounted now, **peak mounted** (should be 1), total mounts, errors, average ms-to-ready per provider, and the last 8 lifecycle events. A leak shows up as `mounted now` > 1 or growing.

## Procedure for the real assessment
1. Android release-like build (`npx expo run:android --variant release`) on a mid-range device; iPhone equivalent.
2. Baseline: `adb shell dumpsys meminfo app.faithscroll.prototype` (note TOTAL PSS, "WebViews" and Native Heap) at launch.
3. Swipe through all 13 posts, 3 full passes; sample `dumpsys meminfo` after each pass and after 2 min idle. Expected shape if healthy: PSS plateaus; growth per pass ≈ 0.
4. Repeat with `DEFAULT_WINDOW = { preloadAhead: 1, preloadBehind: 0 }`; compare PSS peak and ms-to-ready.
5. `adb shell dumpsys gfxinfo` (janky frames) while paging; Xcode Instruments (Allocations, Core Animation FPS) on iOS.
6. Background the app for 60 s with a YouTube playing: audio must stop (AppState pause).
7. Record results in a table here; **do not** treat this document as evidence until filled in.
