# FaithScroll — UI / UX Audit

Baseline: commit `9df6696`. Audit only; no code changed. Evidence tags as in `FAITHSCROLL_FULL_PRODUCT_AUDIT.md` §0: `[RAN]` executed, `[READ]` read from code, `[DEVICE]` needs a physical device or a visual look. **I have not seen this app running.** Nothing here is a visual judgement; where a judgement about look-and-feel is needed it is labelled and left to the owner.

## 1. Verdict

Does FaithScroll deliver a *premium, immersive Christian social-media experience*?

- **Structure and intent: yes.** One typographic voice (serif headings for scripture-adjacent content, system sans for UI), a restrained gold-on-warm-dark/ivory palette, one icon family, consistent cards/pills/buttons (`src/ui/kit.tsx`), five clear tabs, honest empty/"not live" states, and an explicit rule that nothing is drawn over provider players.
- **Immersion: constrained by design and by provider rules.** Actions sit *below* the player (YouTube forbids overlays; `docs/05`), Instagram/Facebook are tap-to-play and cannot be paused/muted/looped by the app, and only one WebView is ever mounted (`src/media/windowing.ts`: `preloadAhead: 0`), so every swipe starts a cold browser page behind a skeleton with a 20 s timeout (`EmbedPlayer.tsx:11`). That is memory-friendly but is the opposite of the instant, full-bleed feel of a reels app. Whether it still *feels* premium is a `[DEVICE]` question I cannot answer.
- **Polish defects that would undermine "premium" on first contact:** unreadable light-mode banners (UX-01), no keyboard handling in sheets (UX-03), all state discarded on every tab switch (UX-04), possibly placeholder icons (UX-08).

## 2. Findings

### UX-01 · P1 · Every `Banner` is unreadable in light mode `[RAN: contrast computed]` `[READ]`
`src/ui/kit.tsx:68` hard-codes `backgroundColor: '#2A2112'` (a dark brown) for `banner`, while the text colours come from the active palette: `bannerText` uses `colors.text`, `bannerTitle` uses `colors.dawn`. In the light palette `text` is `#231D12` and `dawn` is `#8A6414`.
- `#231D12` on `#2A2112` → contrast **1.05 : 1** (invisible).
- `#8A6414` on `#2A2112` → **2.95 : 1** (fails even large-text 3 : 1).
- Affected: the guest banner in the Prayer Wall, "community wall is not live", Profile "Private by design", Account explanations, moderation notices — i.e. all the privacy, guest and "what is real" messaging, in light mode. `__tests__/design.test.ts` checks palette pairs only, never composed components, so it passes. Fix is a palette token (`bannerBg`) instead of a literal.

### UX-02 · P2 · Secondary text and several accent pairs are below WCAG AA `[RAN: contrast computed]`
Computed from `src/theme.ts` palettes:
| Pair | Dark | Light | AA small text (4.5) |
|---|---|---|---|
| `textFaint` on `bg` | 4.84 | **4.47** | light fails by 0.03 |
| `textFaint` on `surface` | 4.58 | 4.78 | ok |
| `textFaint` on `surfaceHi` | **4.20** | **3.99** | fails |
| `goldDim` on `bg` (used for borders/quote rules) | 3.48 | **1.94** | decorative only; light border nearly invisible |
| `disputed`, `application`, `evidence`, `account` on `bg`/`surface` | ≥ 7.2 | ≥ 4.42 on `surfaceHi` (`evidence` 4.42) | `evidence` on `surfaceHi` in light fails narrowly |
`design.test.ts:14` asserts only `textFaint ≥ 3.5` "decorative/secondary only", but `textFaint` is used for placeholders, fine print, counts and metadata in 8+ files (`NotesScreen`, `NoteEditor`, `PostPage`, `AccountScreen`, `CommunityWall`…). The five claim-basis colours (the visual core of the heritage panel) are not contrast-tested at all.

### UX-03 · P1 · No keyboard avoidance in any bottom sheet or composer `[READ]` + `[DEVICE]`
`grep KeyboardAvoidingView src App.tsx` → **0 results**. Text inputs live in `Modal` sheets (`NoteSheet`, `RemoteCommentSheet`, `MoreSheet` report details) and inline composers (Prayer Wall, Account, Notes editor). On iOS, a `Modal` does not resize for the keyboard, so inputs anchored at the bottom of a sheet (comment compose bar) are very likely covered while typing. Android `adjustResize` (Expo default) usually copes. Needs a device; the code gives no mitigation.

### UX-04 · P2 · State is thrown away on tab switches and on appearance change `[READ]`
- Only Home stays mounted (`App.tsx:93-96`); Discover, Prayer, Daily and Profile mount/unmount with the tab. A half-written prayer request, Discover search/facet, open Profile sub-screen, or unsaved Daily step is lost by tapping another tab (PR-02).
- Appearance switching remounts the whole shell (`<Shell key={scheme}>`, `App.tsx` `App()`), restoring only tab, mute and feed position (`src/state/session.ts`). `setScheme()` is also called during render (`App.tsx`, side effect in render), which is legal here only because the remount keys on it. Any in-flight WebView reloads on a palette change.

### UX-05 · P2 · Immersion limits to verify with the owner on a device `[DEVICE]`
(a) One WebView at a time → blank/skeleton interval on every swipe; (b) Instagram/Facebook `scrollEnabled` WebViews (`EmbedPlayer.tsx:` `scrollEnabled={provider === 'instagram' || 'facebook'}`) inside a vertically paging `FlatList` risk gesture capture (documented as unresolved, `docs/05`); (c) native fullscreen may bypass paging state; (d) no preloading, so slow networks show the skeleton for up to 20 s before the fallback card. Mitigations that exist: skeleton behind the WebView, retry, "Open on <provider>" fallback.

### UX-06 · P2 · Accessibility is partial and unverified `[READ]` + `[DEVICE]`
- Positive: 85 `accessibilityLabel/Role` props; tab bar uses `tablist`/`tab` with `selected`; `Pill`/`Button` set role+label+state; inputs have labels; errors use `accessibilityRole="alert"`; headings use `header`.
- Gaps: `Pill` height 36 + `hitSlop 4` (`kit.tsx` `pill`) gives ~44 pt only if every edge is free; 23 text styles use `fontSize` ≤ 11; no `allowFontScaling`/`maxFontSizeMultiplier` policy anywhere, so Dynamic Type / Android font scale may clip fixed-height elements (action rail `height: 16` badge, `PostPage.tsx:132`); no reduced-motion handling; WebView players are opaque to screen readers (provider-controlled); no VoiceOver/TalkBack pass has ever been done (`docs/05` says "no accessibility audit beyond labels/roles").

### UX-07 · P3 · The design system tokenises colour only
`src/theme.ts` exports palette, fonts (`serif`) and `BASIS_LABEL`; spacing, radii, type scale and elevation are literals repeated per file (e.g. `borderRadius: 14/18/28`, paddings 8/10/12/14/16/20). Seven stray hex colours remain in `EmbedPlayer.tsx` (player letterbox/fallback, defensible) and one in `kit.tsx` (the defect in UX-01). Impact is consistency drift rather than a user-visible bug today.

### UX-08 · P2 · App icon / splash may still be placeholders `[DEVICE: visual]`
`docs/11-brand-assets-and-privacy.md` heading says current files are "Expo template placeholders" while Phase 3 notes say icons were produced. `assets/` contains `icon.png` (393 KB), adaptive foreground/background/monochrome, `splash-icon.png`, `favicon.png`. I could not judge them visually. The bundle id is still `app.faithscroll.prototype` and the app name is a "temporary name" per the brief.

### UX-09 · P3 · Loading/empty copy is inconsistent
Feed: bare spinner (no text, no empty state, PR-04); wall: "Loading the wall…"; profile: "Opening your library…"; Discover/Daily have none (bundled data). `FeedScreen.tsx:252` shows developer text to users. Glyphs: "＋ Share a prayer request" uses a full-width plus rather than the icon set (the emoji test in `design.test.ts` does not cover it).

### UX-10 · P2 · Large-content and long-text behaviour is untested `[DEVICE]`
Notes UI untested with long notes/large fonts (`docs/05`). The heritage/Scripture panels render long paragraphs in a paging sheet; no test covers overflow, and the sheet height is `maxHeight: '75%'` (`SocialSheets.tsx`), which on small phones plus large text could leave a very small scroll area.

### UX-11 · P2 · Onboarding does not tell new users that embeds are third-party
`Onboarding.tsx` collects interests only (no "videos are played from YouTube/TikTok/Instagram/Facebook inside the app; those companies may collect data" notice). The disclosure exists only in `docs/11`. Related: SEC-13.

### UX-12 · P3 · Prayer private list shows a meaningless "Show as Anonymous" switch (PR-07).

## 3. Consistency across screens (code-based)
| Aspect | Observation |
|---|---|
| Titles | `ScreenTitle` (serif 30) used on Discover, Prayer, Profile, Daily; sub-screens via `Sub` → consistent. |
| Back navigation | Profile sub-screens: arrow + "Profile" label; Scripture explorer: its own Back; no hardware-back (PR-06). |
| Primary actions | `Button` primary (gold) / ghost / danger used consistently; destructive actions confirm via `Alert`. |
| Empty states | Use `Empty` text; no illustration; adequate. |
| Guest vs signed-in | Same layout; composers appear only when signed in with a handle; explained by `Banner` (unreadable in light mode, UX-01). |
| Claim-basis chips | Five colours + labels (Biblical account, Tradition, Historical evidence, **Disputed interpretation**, Spiritual application) — a clear, useful device for the heritage panel. |
| Dark vs light | Same components via lazy palette proxy; defects: UX-01, UX-02. |

## 4. Items that need the owner's eyes or hands (cannot be settled in code)
1. Light and dark screenshots of Home, Discover, Scripture explorer, Prayer, Profile and each sheet.
2. A swipe-through of the feed on a mid-range Android phone and an older iPhone (cold-start latency per post).
3. VoiceOver/TalkBack walk-through of the five tabs and the post action row; Dynamic Type at the largest sizes.
4. Typing in every composer with the on-screen keyboard open (UX-03).
5. Icon/splash appearance and the final app name.

## 5. Strengths worth keeping
Honest "demonstration data" labelling; heritage panel that separates account / tradition / evidence / disputed / application; "Experience this Scripture" integrated into existing panels with a single clear explanation ("FaithScroll does not contain the Bible text"); calm copy in guidelines and empty states; consistent hit areas on the tab bar (54 pt); appearance switch preserving feed position by design.
