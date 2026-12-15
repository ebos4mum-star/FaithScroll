# 03 · Reusable media provider architecture

```
App.tsx ─ header (mute, Feed/Probe, diagnostics)
 ├─ FeedScreen            vertical FlatList, 1 page = 1 screen, windowing, local state
 │    └─ PostPage         player rect + native attribution/actions beneath (never overlapping)
 │         └─ EmbedPlayer provider-agnostic WebView host, state machine, lifecycle
 │              └─ ProviderAdapter  (youtube | tiktok | instagram | facebook)
 ├─ ProbeScreen           paste any URL, see adapter + capabilities + live status
 └─ db/Repository         SQLite (expo-sqlite): catalog, local demo state, notes, prefs
```

## Adding a provider
Implement `ProviderAdapter` (`src/types.ts`):
`parse(url)` → `MediaRef`, `aspectRatio`, `buildSource` (HTML + Referer base URL, or URI), `commandScript(play|pause|mute|unmute)` (return `null` if the provider has no documented API), `parseMessage(raw)` → normalised `PlayerEvent`, `capabilities`, `allowedHosts`. Register it in `src/media/registry.ts`. `EmbedPlayer` needs no change; capabilities decide whether it sends commands.

## Key decisions
- **Capabilities are declared, not assumed.** Instagram/Facebook declare `remotePlayPause: false`; the player never injects commands for them and tests assert it. Pausing them = unmounting.
- **Host-driven playback.** Embeds load with autoplay off; after `ready`, the host sends `mute` then `play` only if the post is active. This satisfies YouTube's visible/one-at-a-time rules and gives one code path for every provider.
- **State machine** (`playerState.ts`, pure and tested): `idle → loading → ready → playing/paused/buffering/ended`, plus `error` (retryable, incl. 20 s timeout) and `unavailable` (removed/private/embedding disabled → native card + "Open on {provider}").
- **Windowing** (`windowing.ts`): only the active page holds a WebView (`preloadAhead = 0`). Tunable, but each extra WebView is a full renderer.
- **Layout rule:** the player rectangle is never overlapped. Because YouTube forbids overlays, the "TikTok-style right rail over video" is deliberately not used; actions sit in a native panel under the media. 16:9 videos therefore appear as a centred band, 9:16 as a narrower full-height column.
- **Navigation lock-down:** WebView may navigate only to the provider's hosts; anything else (ad click-throughs, profile links) opens in the system browser.
- **Local-first data:** SQLite holds the catalog (rebuilt when `CONTENT_VERSION` changes) and user tables (kept). The repository depends on a 4-method `SqlDb` interface so it is tested with real SQL (`node:sqlite`) and runs on `expo-sqlite`.
- **No simulated engagement shown as real:** no counts anywhere; labels say demo/local only; comments are private notes.
- **Zero extra dependencies** beyond `react-native-webview` and `expo-sqlite` (runtime) and Jest tooling (dev).

## Known type-level workaround
`react-native-webview@14` typings reject a typed `ref` under current React types; `EmbedPlayer` uses a minimal ref type cast. Revisit when the package updates.
