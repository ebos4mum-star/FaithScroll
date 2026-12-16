# Native readiness and the Bible reader

## Native build status (checked in this repository)
- `npx expo export --platform ios --platform android` succeeds: Android 1139 modules, iOS 1138 modules, each a ~10 MB Hermes bundle that includes the bundled World English Bible.
- App id `app.faithscroll.prototype`, version 1.0.0. `eas.json` has `development` (dev client, internal), `preview` (internal) and `production` profiles.
- **Not done:** no installable iOS/Android build has been produced or run on a device. The build service cannot be reached from the cloud sandbox and iOS device builds need Apple signing credentials. No device results are claimed anywhere in the docs.

## Build for a phone (owner steps)
1. Android, no store account: `npx eas-cli build --profile preview --platform android` (installable APK link).
2. iPhone: needs an Apple Developer account; `npx eas-cli build --profile preview --platform ios`, then install via the link or TestFlight.
3. Then follow `07-physical-device-testing-guide.md` and the checklist below.

## What differs between web and native
| Area | Web | Native |
| --- | --- | --- |
| Bible text | fetched per book, cached by the service worker | bundled in the app, works fully offline from first launch |
| Copy verse | clipboard | opens the system Share sheet |
| Embed consent | localStorage-backed per provider | same prompt, stored on device |
| Daily reminders | not available | local notifications (permission prompt) |
| Video playback | proven in headless Chromium only | unverified on devices |

## Device test checklist
- Video: embed plays, sound control, rotation, switching apps and returning, one player at a time while swiping.
- Bible: airplane mode, open a chapter, search "shepherd", highlight, bookmark, add a note, change text size, quit and reopen to continue reading.
- Navigation and scrolling: five tabs, Discover Explore | Bible switch, back behaviour, smooth scrolling in long chapters.
- Performance: cold start time, memory after 20 swipes, search over all 66 books.
- Background: lock the phone during video, return after a minute, check the feed position and reminders.

## Bible reader
Search across all 66 books, verse highlights (4 colours), verse bookmarks, notes on verses (existing Notes), text size, serif or sans, line spacing, light or dark, continue reading, copy and share. Personal marks are stored in the existing preferences table, are included in the library backup, and are erased by Clear data. Reach it from Discover (Explore | Bible), Profile (Read the Bible), or "Open in Bible" in a story or Daily Faith passage.

## Navigation (three tabs)
Home, Bible and Daily Faith are the only bottom tabs. Discover, Saved and Settings open from small icons on Home and return with "‹ Home". Bible has Read, Notes, Highlights and Bookmarks. Daily Faith has Today, Prayer and Journey (streak, reflections, prayer and journey history), with a gold dot on the tab until today's session is done. Old `/prayer` and `/profile` links open Daily Faith → Prayer and Settings. No personal record moved: the same tables and preferences are used. In production the Prayer section shows no sample community requests.
