# Catalog signing and privacy (audit SEC-06, SEC-13)

## Why
A hash-only manifest proves a file matches its manifest, not who published it. Anyone able to write to the static host could replace both. The catalog is therefore signed with an **Ed25519 key that only the owner holds**; the app ships only the public key.

## One-time setup (owner, on the owner's machine)
1. `npm run catalog:build -- keygen` prints a public key and a private PEM. Store the **private PEM offline** (password manager or hardware key). It must never be committed or put in the app or any CI secret you do not control.
2. Put the public key in the build variable `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS=k1:<public key>` (comma-separate several to allow rotation).
3. Set `EXPO_PUBLIC_CATALOG_URL` to the static host.

## Each release
`FAITHSCROLL_SIGNING_KEY_FILE=/path/outside/repo/key.pem npm run catalog:build` writes `content/dist/` including `manifest.sig.json`. Unsigned output is refused unless `--unsigned-dev` is passed (local testing only).

## What the app enforces
- No configured key => no sync at all (unless the development flag `EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED=1` is set).
- Missing or invalid signature => rejected; nothing changes locally.
- Rollback: an older version, or a different catalog claiming the version already installed, is ignored.
- Freeze: `expiresAt` (default 180 days after build). The owner must re-publish before then; an expired manifest is ignored and the installed catalog keeps working.
- Items are still verified by SHA-256 and strict validation; tombstones (`removed`) can withdraw bundled sample posts.

## Rotation / compromise
Ship an app update with the new public key while still trusting the old one, then sign with the new key. If the private key is lost, no catalog update can be published until an app update ships a new key.

## Embeds and privacy
YouTube plays from `youtube-nocookie.com` with third-party cookies off and a non-persistent WebView store; other providers keep the cookies their players need. WebViews allow only HTTPS provider hosts and never open the browser by themselves. **Needs a physical-device check** that each provider still plays with these settings.

## Rolling back a release (AD-08)

A rollback is never a downgrade. Clients reject any catalog whose version is not higher than the one they hold, and that rule is unchanged. To "go back" you publish an **older entry set as a new, higher, signed release**.

- Each written release saves a snapshot, `content/releases/v<N>.json` (the entry set that release was built from).
- Dashboard: sidebar **Release history** → **Restore…** shows a preview: what would be republished, added and removed. If the restore would put back items that a later release took down, it requires an explicit confirmation ("republish").
- CLI: `npm run catalog:rollback -- <N>` previews; add `--apply` to write, and `--confirm-republish` when the preview warns.
- Writing needs the signing key (same as any release). Without it, the restore is refused and `entries.json` is put back as it was. An unsigned dev build is only possible with the explicit dev flag.
- Evidence: `__tests__/publishing.test.ts` (client at v3 accepts signed v4; a replayed older signed v2 is rejected; unsigned restore refused; missing snapshot refused) and `e2e/admin.e2e.mjs` (real browser against a temp folder with a throw-away key).

## Full publishing workflow (as tested)

URL → context (attribution, rights, heritage) → Scripture links → prayer/reflection → review and rights gate (software never marks anything reviewed; a named human must) → signed catalog build → client sync on every platform (same signed files for iOS, Android and web) → takedown/tombstone → restore as a new release. The automated version of this walk-through uses a throw-away key and a temp folder (`__tests__/publishing.test.ts`); it is a test of the pipeline, not of any real content or the real key.
