# 20 — Private preview, decisions log, and what still needs the owner

## Private preview (interactive, iPhone-friendly)
- Built with `npm run preview:build` → `dist-preview/` (real web app compiled with `EXPO_PUBLIC_PREVIEW=1`), published as a **private** artifact (visible only to its owner until the owner shares it).
- It runs inside a locked-down viewer frame, so the preview flavour differs from the public web app:
  - **Community is a fictional in-memory demo** (`src/community/demo.ts`): sign in with any email and code `123456`. Resets on reload. No Supabase.
  - **Videos do not play inline** (the viewer forbids embedding other sites): each post shows "Watch on <provider>" with a link. Provider playback is **not verified** by this preview.
  - No service worker/PWA, no browser-history routing; the notes/library use an in-page SQLite (asm.js) that may not persist between visits.
  - Confirmation dialogs are in-page (`src/ui/alert.ts`); external links fall back to a tappable link card (`src/web/openExternal.ts`).
- Verified: boots and runs every main flow inside a CSP + sandboxed-iframe harness (`e2e/preview-sandbox.mjs`, Chromium) and loads in the artifact viewer emulator. **Not verified on a real iPhone/Safari.**

## Frontend completion pass (this round)
- **One sheet component** (`BottomSheet` in `src/ui/kit.tsx`) now serves My Bible Notes, local and community comments, More/Report and backup restore: serif title, close button, centred max width, consistent scrim label.
- **Restyled to the editorial identity:** My Bible Notes (screen, sheet, editor), comment sheets, Account/registration, Notifications (states, unread rows), Legal/Privacy/Terms/Safety/Contact, About, Community guidelines, Support. No new features.
- **Authorized photography: supported, none shipped.** Optional `coverImage` with recorded rights; Discover covers show it only when every field is complete (`src/content/coverImage.ts`, validator, dashboard editor, tests). The bundled catalog has no photographs because none are licensed.
- **Long titles:** story titles clamp to two lines, creator and place to one; checked at 320, 360, 390 and 430 pt widths.
- **Home action bar:** 48 pt-tall buttons; the 8 actions fit at all four widths. At ≤ 340 pt (very old/small phones) study actions switch to icon-only so labels never truncate. Social icons are 28–39 pt wide on 320–430 pt screens (wider than tall targets are 48 pt high); this is a small-screen trade-off, not verified on a device.
- **Dashboard:** an 8-step publishing checklist (Link → Title and creator → Context → Scripture → Prayer → Rights → Human review → Checks) updates as you type; labels are now linked to inputs; cover-photograph rights editor. Human steps are only ticked from what a person records.
- **Journey review:** `e2e/journey-crawl.mjs` clicked every labelled button on all five tabs (59 buttons): no errors; the only no-op controls were already-selected filters and "Refresh". All 16 Profile sub-screens open with a working Back. Not a substitute for a human walkthrough.
- The preview banner is now a small pill so it never covers a Back button.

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
