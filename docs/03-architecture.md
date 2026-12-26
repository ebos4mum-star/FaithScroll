# 03 · Reusable media provider architecture

```
App.tsx ─ header (Feed | Notes | Probe, mute, diagnostics)
 ├─ FeedScreen            vertical FlatList, 1 page = 1 screen, windowing, jump-to-post
 │    ├─ PostPage         media fills the area above a compact native bar; 8 actions
 │    ├─ InfoSheet        story · heritage · context · meaning · application · Scripture · prayer
 │    ├─ CommentSheet     DEMO comments (not notes)
 │    └─ NoteSheet        per-post My Bible Notes
 ├─ NotesScreen           search · filter · edit · delete · go to post · backup/restore
 │         └─ EmbedPlayer provider-agnostic WebView host, state machine, lifecycle
 │              └─ ProviderAdapter  (youtube | tiktok | instagram | facebook)
 ├─ ProbeScreen           paste any URL, see adapter + capabilities + live status
 └─ db/Repository         SQLite (expo-sqlite): catalog, local demo state, notes, prefs
```

## My Bible Notes
- **Separate from comments.** Comments are a demo (`demo_comments` table, labelled demo, never counted or shown as engagement). Notes live in `bible_notes`.
- **Self-contained records.** On creation, `snapshotFromPost` copies: catalog `postId`, `mediaKey` (`provider:id`), title, original media URL, creator name/URL, biblical location, Scripture references, default topics, plus `createdAt`/`updatedAt`. Editing changes only body/topics/`updatedAt`.
- **No foreign key to `posts`.** A note outlives its post, a catalog release that removes it, or media that has become unavailable. The Notes screen shows "no longer in the app" and still offers *Open original*.
- **Privacy:** no account, no sync, no network. Export goes through the OS share sheet (`Share.share`), so no file-system dependency was added.
- **Backup format** `faithscroll-notes` v1 (JSON, tolerant, sanitised on import, merge by `uid`, newest edit wins). A readable Markdown export is also provided.
- **Migrations:** `PRAGMA user_version`; v1→v2 renames `local_notes` → `demo_comments` and adds `bible_notes` (tested on a real v1 database).
- **Search:** SQL `LIKE` with escaping across body, title, creator, location, Scripture and topics; Scripture/location/topic filters are exact. (FTS5 is a Phase 2 option.)

## Page layout (Reels refinement)
The player rectangle is `screenWidth × (pageHeight − 152)`: **≥ 68 % of the page on every tested phone size**, edge-to-edge. The same rectangle is used for videos, images and slideshows; each provider letterboxes or scrolls inside it. The 152 px native bar holds attribution (platform chip → original, creator → profile, location), a 2-line title and the eight actions (Like, Comment, Save, Share, **Note**, | Heritage, Scripture, Prayer). Nothing overlaps the player.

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
