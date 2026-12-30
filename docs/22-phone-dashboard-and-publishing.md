# Phone dashboard and publishing (Cloudflare + signed catalogs)

> **RESUMED 2026-12-16 (Phase 4).** Status below: the GitHub Actions billing lock is still active (jobs fail with "not started because your account is locked due to a billing issue"), so nothing can be deployed yet. From the build sandbox, direct Cloudflare uploads are refused (authorization failure on `/pages/assets/check-missing`), so deployment must run from GitHub Actions. Cloudflare Access is not enabled on the account. The three Pages projects exist and are reused; their `*.pages.dev` URLs return HTTP 500/522 until a real deployment is made. Added tests prove that only `ready` entries enter the signed catalog and that reviewer names, notes and keys never appear in uploaded files.
>
> **Previously ON HOLD (owner decision, 2026-12-15).** The private content repository, GitHub Actions publishing and Cloudflare Access are paused until the app and the first content library are ready. Everything built is preserved: the three Cloudflare Pages projects, the workflows, the phone dashboard and the private-repo template. Development continues on media, content and core features. Resume from the setup steps below when you are ready.

The code repository is **public** (kept public until development is complete). Because of that, **nothing confidential lives in it**:

| Where | What | Visibility |
|---|---|---|
| `ebos4mum-star/FaithScroll` (this repo) | App code, dashboard code, workflows that need no signing key, the public library of *unreviewed draft* teaching packs | Public |
| **Private content repository** `FaithScroll-content` (you create it; template in `content-repo/`) | `content/entries.json` with drafts, reviewer names, permission evidence and notes; release records; the publish workflow | **Private** |
| GitHub Secrets of the private repo | `CATALOG_SIGNING_KEY` (created inside GitHub, never shown), `CLOUDFLARE_API_TOKEN` | Secret |
| Cloudflare Pages `faithscroll-catalog` | The signed, **public** catalog. It contains no reviewer names, evidence notes or owner notes: reviews appear only as "Reviewer on file" plus the date | Public |
| Cloudflare Pages `faithscroll-dashboard` behind Cloudflare Access | The dashboard page (no secrets inside) | Private (only your account) |

The dashboard refuses to connect to a public repository, so confidential records cannot be saved publicly by mistake. Tests prove reviewer names, evidence and notes never appear in the generated catalog.

## Flow
```
phone ─► dashboard (Cloudflare Access login) ─► saves content/entries.json in the PRIVATE repo (your fine-grained token, kept on your phone only)
      └─ Publish ─► starts "Publish content" in the private repo ─► validate → sign (secret key) → deploy to faithscroll-catalog.pages.dev
apps (web, iOS, Android) ─► check the catalog every ~12 h, verify the Ed25519 signature with the public key built into the app, show new stories. No rebuild.
```
Signing-key decision recorded: key stored as a GitHub Actions secret so you can publish from your phone (you chose this). Protect the GitHub account with two-factor authentication.

## Permanent URLs (created on the Cloudflare free plan)
* Web app: `https://faithscroll-app.pages.dev/`
* Signed catalog: `https://faithscroll-catalog.pages.dev/`
* Dashboard: `https://faithscroll-dashboard.pages.dev/` (must be put behind Access before you use it; see step 7)

## Status
* Pages projects exist; **nothing is served yet.** A direct upload from my sandbox is rejected (my network proxy overwrites Cloudflare's upload token), so the first deployment comes from the GitHub workflows.
* **GitHub blocker:** Actions cannot start while the account shows "locked due to a billing issue" (CI on PR #1 failed for that reason only).
* **Cloudflare Access blocker:** Zero Trust is not enabled on the account and my token cannot enable it.

## One-time setup (phone browser, in order)
1. **GitHub billing:** clear the billing lock (Settings → Billing and plans). Free GitHub plans include Actions minutes; public repositories are free.
2. **Create the private repo** `FaithScroll-content` (private, empty). Tell me its name; I will add the template files from `content-repo/` (workflows, empty `entries.json`, library) — or copy them yourself.
3. **Cloudflare token for publishing:** My Profile → API Tokens → Create → Custom → *Account · Cloudflare Pages · Edit* only. Save it as secret `CLOUDFLARE_API_TOKEN` in **both** repos (public repo for the web/dashboard deploys, private repo for catalog publishing).
4. **Signing key:** in the private repo add the temporary secret `BOOTSTRAP_TOKEN` (fine-grained token, private repo only, *Secrets* and *Contents* read/write); run **Actions → Create signing key**. The private key goes straight into the secret `CATALOG_SIGNING_KEY` and is never printed. Then delete `BOOTSTRAP_TOKEN` and its token.
5. **Public repo variables:** `EXPO_PUBLIC_SUPABASE_ANON_KEY` (public anon key) and `CATALOG_PUBLIC_KEY` (the public key from the signing-key run summary).
6. **Merge** pull request #1 into `main` (after its checks pass), then run **Deploy dashboard** and **Deploy web app** (public repo → Actions).
7. **Protect the dashboard:** Cloudflare → Zero Trust (choose the free plan; Cloudflare may ask for a payment method but charges nothing) → Access → Applications → Self-hosted → `faithscroll-dashboard.pages.dev` → Policy *Allow* → Emails → your e-mail only. Test in a private tab: another account must be refused.
8. **Dashboard token:** fine-grained token for the private repo only: *Contents* read/write, *Actions* read/write. Paste it on the dashboard's connect screen (owner, `FaithScroll-content`, branch `main`).
9. **Native apps** use the same catalog: build variables `EXPO_PUBLIC_CATALOG_URL=https://faithscroll-catalog.pages.dev/` and `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS=k1:<public key>` (EAS later). The public key is the app's trust anchor, so it is set at build time; after that, content needs no rebuild.

## Day to day (phone)
Add a video link or *New photo slideshow* → structured fields (own title, creator, rights, Scripture, explanation, prayer, reflection) → **Save** (draft). Work the 8-step checklist; record reviewer names and permission evidence (private repo only). *Move to review* → *Publish* → **Generate catalog**. About a minute later apps can see it. *Unpublish* + generate withdraws it everywhere. Unreviewed content cannot pass validation, so it can never be published.

## What is verified
Automated: GitHub data layer vs a fake GitHub; phone-size browser run of the built dashboard; public-repo refusal; catalog contains no reviewer names/notes; signing/sync path. **Not yet verified (needs Actions + your accounts):** real workflow runs, real Cloudflare upload, Cloudflare Access, live catalog reaching the web app.
