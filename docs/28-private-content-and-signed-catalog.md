# 28 · Private content repository and signed catalog (Cloudflare-native, no GitHub Actions)

## Architecture
```
phone dashboard (behind Cloudflare Access, later) ─► private repo FaithScroll-content  (entries.json, reviewers, evidence, notes)
                                                              │  Cloudflare Pages Git integration (project faithscroll-catalog)
                                                              ▼  build: bash cloudflare-build.sh   output: content/dist
                       public code (this repo) ── tooling ──► validate → sign (encrypted secret CATALOG_SIGNING_KEY) → leak scan
                                                              ▼
                                       https://faithscroll-catalog.pages.dev/  (manifest + signature + hashed items; public, no confidential text)
apps ─► fetch catalog (CORS open, read-only) ─► verify Ed25519 signature with the PUBLIC key built into the app ─► show published items. No app update.
```
- **Only entries with status `ready` can be published**, and validation requires reviewer sign-offs, rights confirmation and a duration. Draft, review, approved, rejected and unpublished entries never enter the catalog (tests: `__tests__/publishing.test.ts`).
- **Signing key:** regenerated on 2026-12-16 when the catalog project was recreated as a Git-connected project, and stored only as the encrypted Pages secret `CATALOG_SIGNING_KEY` on `faithscroll-catalog` (key id `k1`). It was never written to disk, a log or any repository. Cloudflare cannot show it again. If it is ever lost or suspected leaked: generate a new key, add it as `k2`, ship `k1:…,k2:…` in `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS` (a web rebuild), then switch signing to `k2`.
- **Public key** (safe to publish): `k1:k+jTLLurWvs9Qpj1RBB2giDf6NVpsS3omnKLsgTXOSc=` — set as `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS` on `faithscroll-app`.
- **Version continuity:** Pages builds cannot commit back to git, so each build restores the live catalog as the baseline and numbers the new release above it; devices never see a lower version. `content/releases/` snapshots (which hold full confidential entries) are deleted before deployment. Signed-rollback (`catalog rollback`) therefore needs the release snapshots, which only exist where `content/releases` is committed (a local run); this is a known limitation.
- **Leak scan:** `scripts/cloudflare-catalog-build.mjs` deletes the output and fails the build if it holds anything but manifest, signature, hashed item files, `_headers` and `robots.txt`, key material, or any reviewer/approval/notes text from `entries.json`.

## Private repository (created and populated 2026-12-16)
`ebos4mum-star/FaithScroll-content` (private, branch `main`) holds the pushed history of `content/` plus the template files; file hashes were verified identical to the public copies before the public copies were removed. The public repository now carries only `content/entries.json` as an empty skeleton (guarded by `__tests__/publicRepoGuard.test.ts`), `content/example.entry.json` and the public draft pack library.

### Original preparation notes
The history of `content/` (4 commits) plus the template files (`content-repo/`) was prepared as a ready-to-push repository. Contents: `content/entries.json` (6 drafts), `content/example.entry.json`, `content/library/packs.json`, `content/sources/candidates.json`, `cloudflare-build.sh`, `README.md`, `.gitignore`, and the optional `publish-content.yml` Actions fallback. After it is pushed and verified, the public repository's `content/entries.json` is emptied (so reviewer data can never be committed publicly) and the staff dashboard is pointed at the private repository.

## Public history audit (2026-12-16, all 71 commits, all refs)
- No tokens, API keys, service keys, `eyJ…` JWTs, Cloudflare/GitHub/Slack/AWS credentials, key files or `.env` files were ever committed. The only "PRIVATE KEY" text is a string in a test that asserts keys never reach the catalog.
- No email addresses were ever committed.
- `content/entries.json` appears in 2 commits: six DRAFT entries (public YouTube links, generic sourcing notes). No reviewer or approver names, no permission evidence. Nothing confidential.
- `supabase/migrations/0009_service_roles_grant.sql` only contains SQL grants for the `service_role` database role; no secret.
- The Supabase URL, the Cloudflare account id and the public catalog host appear in workflows and docs. None is secret (the Supabase anon key is public by design and is not committed).
- **Remediation: none required; no history rewrite.** Rule from now on: real editorial records live only in the private repository.

## Cloudflare Pages settings
| Project | Setting |
|---|---|
| `faithscroll-app` | Git: public repo, branch `claude/beautiful-einstein-hetdn8`; preview deployments **off**; PR comments off; variables incl. `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS` |
| `faithscroll-catalog` | Git: private repo `FaithScroll-content` (to connect); build `bash cloudflare-build.sh`; output `content/dist`; variables `NODE_VERSION=22`, `CODE_REF=<full 40-character commit SHA, enforced by cloudflare-build.sh>`, `CATALOG_SIGNING_KEY_ID=k1`; secret `CATALOG_SIGNING_KEY` (set) |
| `faithscroll-dashboard` | untouched until Cloudflare Access is enabled |

## Bug fixed on the way
The app read its settings through a dynamic `process.env` object, which Expo does not inline, so a production build silently ignored the catalog URL and public key (the app could never have synced a catalog). Settings are now read through `src/config/buildEnv.ts` (static reads), a test forbids the old pattern, and `scripts/verify-production-bundle.mjs` fails a build whose configured catalog URL or key is not inside the bundle.

## Production status (2026-12-16)
- `faithscroll-catalog` is a Git-connected Cloudflare Pages project on the private repository (`main`), previews and PR comments off, `CODE_REF` pinned to commit `26c899fe87bc212c79bcb6601dad0e224613995c`. Pushes to `main` build automatically (verified with a documentation-only commit: trigger `github:push`, build succeeded, live catalog unchanged at v1 with a valid signature).
- Live catalog v1 is a signed EMPTY catalog (no entry is `ready`; the six drafts stay private and unpublished). The live app fetched `manifest.json` and `manifest.sig.json` (HTTP 200, no CORS/CSP errors) and stored `catalog.version=1`.
- Upgrading the signing tooling: review the new public commit, then change `CODE_REF` on the project.

## Daily operation: staff dashboard, Cloudflare Access and recovery

- The staff dashboard is a static page (`npm run dashboard:build` → `dist-dashboard`). It has no server of its own: it reads and writes `content/entries.json` in the private content repository through the GitHub API using a fine-grained token pasted on the owner's device (limited to `FaithScroll-content`, Contents read/write; no Actions permission is needed). The token is never stored in the repository.
- **Do not deploy the dashboard before Cloudflare Access is enabled.** Protect `faithscroll-dashboard.pages.dev` and `*.faithscroll-dashboard.pages.dev` with an Allow policy for the owner's email only.
- Saving an entry with status `ready` is the publish request: the push to the private repository's `main` triggers the Cloudflare catalog build, which signs a new higher-version catalog. Nothing is dispatched through GitHub Actions. Approve keeps an entry private; only Publish makes it `ready`.
- **Recovery:** the dashboard lists saved states (private repository history of `entries.json`). Restoring one commits the old content as a NEW commit, so the next build is signed at a higher version than the live catalog. Anti-rollback is never weakened. Restoring a state that would re-publish withdrawn items requires explicit confirmation. Covered by real-git tests in `__tests__/cloudflareCatalogBuild.test.ts` and `__tests__/remoteDashboard.test.ts`.
