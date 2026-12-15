# 20 — Private preview, decisions log, and what still needs the owner

## Private preview (interactive, iPhone-friendly)
- Built with `npm run preview:build` → `dist-preview/` (real web app compiled with `EXPO_PUBLIC_PREVIEW=1`), published as a **private** artifact (visible only to its owner until the owner shares it).
- It runs inside a locked-down viewer frame, so the preview flavour differs from the public web app:
  - **Community is a fictional in-memory demo** (`src/community/demo.ts`): sign in with any email and code `123456`. Resets on reload. No Supabase.
  - **Videos do not play inline** (the viewer forbids embedding other sites): each post shows "Watch on <provider>" with a link. Provider playback is **not verified** by this preview.
  - No service worker/PWA, no browser-history routing; the notes/library use an in-page SQLite (asm.js) that may not persist between visits.
  - Confirmation dialogs are in-page (`src/ui/alert.ts`); external links fall back to a tappable link card (`src/web/openExternal.ts`).
- Verified: boots and runs every main flow inside a CSP + sandboxed-iframe harness (`e2e/preview-sandbox.mjs`, Chromium) and loads in the artifact viewer emulator. **Not verified on a real iPhone/Safari.**

## Decisions (defaults taken without asking)
- Artifact host reserves `_`-prefixed names → Expo's `_expo/` folder is renamed `app/` by the build script.
- Demo community selected by build flag, never in production builds.
- Design identity unchanged (ivory/charcoal/gold/olive, serif editorial); see docs/19.
- Admin dashboard stays local-only (127.0.0.1) and is not part of the preview.

## Still needs the owner (not done / cannot be done here)
- **Approvals:** the design identity and flows after you try the preview; V1 scope sign-off.
- **Human content review:** every catalog entry's theology, attribution and Scripture claims (CT-01, CT-09); no content is marked human-reviewed.
- **Legal/policy review:** privacy policy, terms, community guidelines, moderation and safeguarding policy (PR-11, CT-07).
- **Media rights/permissions:** creator permission or platform-terms confirmation for each embedded video; Discover uses original art only (no photos).
- **Live infrastructure:** Supabase project + migrations applied, catalog signing key, static hosting for the public web app and catalog, domain/TLS, push/email providers.
- **Physical-device verification:** native iOS/Android rendering, share/export, notifications, and real provider playback (YouTube/TikTok/Instagram/Facebook) — nothing native has been run.
- **Browsers:** Firefox and WebKit e2e are skipped here (not installed); Chromium only.
