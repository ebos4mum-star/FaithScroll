# 19 · FaithScroll design system and design review

This records the visual identity, the shared components, what was reviewed, and what is **not** verified. Screenshots for the owner are in `design-review/` (see its README). They are **Chromium web screenshots only**. They are not evidence of how the iOS or Android apps look.

## 1. Identity

Warm ivory and deep charcoal, a muted gold for emphasis, and a quiet olive for calm, secondary states (answered prayers, private-by-design, reflection). No gradients, no large religious symbols, few borders (surfaces are separated by tone, not outlines).

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F6F1E6` ivory | `#12110E` charcoal | page |
| `surface` / `surfaceHi` | `#FDFAF3` / `#ECE4D2` | `#1A1915` / `#25231D` | cards, grouped lists, inputs |
| `text` / `textDim` | `#23201A` / `#585243` | `#F1EAD9` / `#ABA38D` | copy |
| `gold` | `#85621A` | `#C7A65E` | actions, current tab, references |
| `olive` / `oliveSoft` | `#585F30` / `#E6E6CF` | `#A4AF74` / `#2A2D1E` | calm accents, reflection, answered |
| `stage` | `#14130F` (both) | | media stage: always dark so provider players sit on a neutral field |

Contrast is checked in `__tests__/design.test.ts` (text 7:1, secondary text and gold 4.5:1, claim-basis colours 4.5:1 on every surface, both appearances).

**Typography.** Navigation, labels and controls use the platform sans. Stories, prayers, Scripture, reflections and large titles use an editorial serif: Iowan Old Style / Palatino / Georgia on the web, Georgia on iOS, the system serif on Android. All come from the operating system: no font files, no font CDN, nothing requested from a third party (this preserves the CSP and privacy posture). Tokens: `space`, `radius`, `type` and the reading measure (`reading`: 18/30, 640 px column) in `src/theme.ts`.

## 2. Shared components

`src/ui/kit.tsx`: `Eyebrow`, `Skeleton`, `StateCard` (empty / error / offline pattern), `Cover` (original tonal collection art), `Card`, `Pill`, `Button` (pill, 44 pt minimum), `Banner`, `Section`.
`src/feed/Publication.tsx`: `Column`, `PubHeader`, `PubSection`, `Para`, `ClaimBlock`, `ReflectionPanel`, `PrayerBlock`, `ScriptureEntry`, `Footnote`: the "digital publication" building blocks for Heritage, Scripture, Five Minutes with God and any future long-form screen.
`src/prayer/PrayerCard.tsx`: `PrayerCard`, `PrayAction`, `QuietAction`, `Quote`.
`src/media/MediaCard.tsx`: consent, unavailable, error and loading states of the media stage.

## 3. What changed, by area

- **Home.** Media area unchanged in priority (nothing is drawn over a provider player). The bar below it is quieter: provider and creator credit is small text ("YouTube ↗ · by Creator · Video", the creator credit is kept), the title is serif, the place has an olive pin. Like / Comment / Save / Share are icon-only (counts appear when they exist; each keeps its spoken label); Note / Heritage / Scripture / Prayer sit together in a tinted group with captions so the study tools are easy to find. Loading shows a calm pulsing ring behind the player (never over it). Consent, "no longer available" and error states are one designed card each, with the provider named and an "Open on …" escape.
- **Discover.** Text lists became collection covers (locations, characters, miracles, events, Scripture, themes), a 2–4 column grid by width, with a larger "Stories to explore" list. Search is a rounded field with an icon; empty results use `StateCard`.
- **Heritage / Scripture / Prayer panels.** Reading column, serif body with a larger opening paragraph, serif section headings, claim basis shown as a colour rule plus plain label (no outlined badges), reflection questions in an olive panel, prayers set apart (centred italic serif between thin gold rules), Scripture references as serif headings with a quoted passage set off by a rule. Sheets are capped at 820 px and centred on wide screens.
- **Five Minutes with God.** A greeting by time of day, today's date, a thin five-step progress line (numbers and checks, no points or streaks), the same publication components for each step, a calm completion message.
- **Prayer Wall.** Requests are cards that read like letters: person or "Anonymous" (a distinct soft mark), serif text, one warm action ("I prayed for you"), quiet text actions for the rest, an olive "Answered" treatment with the testimony set apart, encouragements as quotations. Counts read "Prayed for by N", not likes, and nothing is ranked.
- **Profile.** Grouped lists (Your library, Community, Privacy and help, Your device) in one rounded surface per group; "Private by design" is an olive panel, not an alert.
- **Onboarding.** Editorial welcome, twelve topics with "More topics" so Continue is visible without scrolling, privacy note at the end.
- **Web.** Left rail with a serif wordmark on wide screens, bottom tabs on narrow ones; reading columns centred (640 px) and wide screens use 3–4 column Discover grids; story pages (no JavaScript needed) use the same palette, serif and a dark-mode media query. A bug where the pre-rendered story text sat below a blank screen when JavaScript is off was fixed (`#root:empty{display:none}`).

## 4. Audit checklist (every screen)

Typography, spacing and radius use tokens (enforced by a test). Icons are one family (Lucide, 1.75 stroke). Touch targets are 44 pt or more for buttons, tabs and actions. Bottom sheets share one frame. Loading uses `Skeleton` or the media pulse; empty/error/offline use `StateCard`. Accessibility: roles, labels and selected state are kept on every control (tests find controls by label), text scales to 1.6x, keyboard operation and named controls are checked in the browser e2e. Light and dark are both captured. Responsive: phone, tablet and desktop are captured.

## 5. Not verified / limits

- **No native visual verification.** iOS and Android rendering (fonts, safe areas, notch, shadows, gesture feel, scroll snapping) was not seen. Georgia / system serif and the platform sans will look different from the web captures.
- **Authorized photography (supported, none shipped).** A story pack may carry an optional `coverImage` (https URL, alt text, credit line, licence/permission, a named person and date who confirmed the rights). Discover covers show the photograph only when *every* field is complete and `rightsConfirmed` is true (`src/content/coverImage.ts`); otherwise the original tonal cover art is used. FaithScroll never fetches, copies or re-hosts images: the owner supplies a link to an image they are entitled to use. The dashboard has a cover-photograph editor that states what is missing; the catalog validator flags incomplete entries and the app ignores them. The bundled catalog contains **no photographs**, because none have been licensed yet (test-enforced). Native image loading and real photo layout are unverified.
- **Provider players are never styled or overlaid.** Their look is theirs; playback was not verified.
- Scroll transitions: the feed keeps the native paging snap (`pagingEnabled`); no custom transition was added because custom transforms over paging lists are risky for the active-player logic. Feel on a device is unverified.
- The two serif fallbacks depend on fonts installed on the viewer's system.
