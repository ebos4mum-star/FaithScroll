# Phone dashboard and publishing (Cloudflare + signed catalogs)

Status (2026-12-15):
* **Created on Cloudflare (free plan):** Pages projects `faithscroll-app`, `faithscroll-catalog`, `faithscroll-dashboard`. Permanent URLs: app `https://faithscroll-app.pages.dev/`, signed catalog `https://faithscroll-catalog.pages.dev/`, dashboard `https://faithscroll-dashboard.pages.dev/`. **They are empty/not serving yet** (see blockers).
* **Blocker 1 (yours):** GitHub reports "your account is locked due to a billing issue", so no GitHub Actions job can start (the CI on pull request #1 failed for that reason, not because of the code). The publish, deploy and key workflows all need Actions.
* **Blocker 2 (yours):** Cloudflare Access (Zero Trust) is not enabled on the account and the token I was given cannot enable it.
* The direct-upload path I could reach from my sandbox cannot upload Pages files (my network proxy overwrites the upload token), so the first real deployment must come from the GitHub workflows below once Actions work.
* Not yet done: key creation, merge into `main`, a real publish run, Cloudflare Access, live verification that content reaches the apps.

## 1. How it works

```
 phone browser ──► dashboard (static page on a private Cloudflare Pages project, behind Cloudflare Access)
        │  edits content/entries.json with YOUR fine-grained GitHub token (kept only on your phone)
        ▼
 private GitHub repo, branch `content`
        │  you press Publish → starts the "Publish content" workflow (never runs by itself)
        ▼
 GitHub Actions: validate every entry (same rules as the app) → sign the catalog with your Ed25519 key (an encrypted secret)
        │  commits content/dist + content/releases back (public data, no secrets)
        ▼
 Cloudflare Pages project "catalog": serves content/dist  ──►  apps check it every ~12 h, verify the signature, and show new stories
```

* The dashboard page contains **no secrets**. On first use you paste a token limited to this one repository; it stays in your phone browser only (untick "Remember on this device" to keep it for the session only).
* The dashboard cannot sign or upload anything. Only the workflow can, and only when you start it.
* The same validation as the app runs everywhere (dashboard, workflow, and again inside every app on download): nothing without recorded rights, named human review and complete attribution reaches users. Drafts stay private in the repo.
* Slideshows and videos use the same flow. Photos are never downloaded or re-hosted: you supply an https link and the app loads it from there, with the credit and licence shown on screen.
* The local dashboard (`npm run admin`, `127.0.0.1`) still exists for use on a computer, with the signing key kept offline.

## 2. Decision for you: where does the signing key live?

| Option | What it means |
|---|---|
| **A. Key kept offline (current default)** | Most secure. Publishing requires a computer. The phone dashboard can only save drafts and validate; press Publish later from a computer/Codespace with `npm run catalog:build`. |
| **B. Key stored as a GitHub Actions secret** | Lets you publish from your phone. The key is encrypted by GitHub and only the Publish workflow reads it. Risk: anyone who gains write access to your repo or GitHub account could publish content signed as you. Protect the account with two-factor authentication, keep the repo private, use a token limited to this one repo. If you ever suspect exposure, generate a new key and ship its public key in the next app build. |

I have **not** chosen for you. The workflow only works if you create the secret (Option B).

## 3. One-time setup (do in order; each step is on github.com or dash.cloudflare.com in a phone browser)

1. **GitHub** — Open a pull request from `claude/beautiful-einstein-hetdn8` into your main branch and merge it (GitHub only lets workflows be started from the default branch). Tell me and I will open the pull request if you want it.
2. **GitHub** — Make sure the repo is **private**. Create a branch named `content` from main (Branch menu → type `content` → Create).
3. **Signing key, created inside GitHub** (Option B): add a temporary secret `BOOTSTRAP_TOKEN` (fine-grained token, this repo only, *Secrets: Read and write* + *Contents: Read and write*), run **Actions → Create signing key**. The workflow creates the key on GitHub's runner, stores the private half directly as the secret `CATALOG_SIGNING_KEY`, and publishes only the public key to `content/signing-public-key.txt`. The private key is never printed or shown to any browser, app, person or assistant. Then delete `BOOTSTRAP_TOKEN` and its token.
4. **Cloudflare**: the three Pages projects already exist. Create a **new, narrow API token** (My Profile → API Tokens → Custom → Account · Cloudflare Pages · Edit, nothing else) for GitHub to use.
5. **GitHub secret**: `CLOUDFLARE_API_TOKEN` = that token. Variable `EXPO_PUBLIC_SUPABASE_ANON_KEY` = the Supabase publishable (anon) key (public by design; never the service key).
6. **Protect the dashboard**: Cloudflare Zero Trust (free plan; Cloudflare may ask for a payment method even though the plan is free) → Access → Applications → self-hosted → `faithscroll-dashboard.pages.dev`, policy *Allow* only your e-mail. Without this anyone could open the (secret-free) page, though they still could not do anything without your token.
7. **GitHub token for your phone**: Settings → Developer settings → Fine-grained tokens → this repo only → permissions *Contents: Read and write*, *Actions: Read and write*. Paste it into the dashboard when asked.
8. **Deploy once**: GitHub → Actions → run *Deploy dashboard*, *Deploy web app*, then *Publish content* (the last needs at least the first release to be valid). Open `https://faithscroll-dashboard.pages.dev` on your phone and "Add to Home Screen".
9. **Point the apps at the catalog**: build variables `EXPO_PUBLIC_CATALOG_URL=https://faithscroll-catalog.pages.dev/` and `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS=k1:<public key>` (Cloudflare Pages build settings for the web app; EAS for iOS/Android).

## 4. Day to day (phone)

1. Open the dashboard → *New photo slideshow* or paste a video link → fill the structured fields (your own title, creator, rights, Scripture, prayer) → **Save**.
2. Work the 8-step checklist at the top. A named person must have watched/seen the media and confirmed attribution and rights; biblical, historical and theological reviewers must sign the teaching text. The software never ticks those for you.
3. Move to *review* → *Publish*, then **Generate catalog** (it checks, then starts the workflow). About a minute later apps can see it. *Unpublish* + generate withdraws it everywhere (tombstone).
4. Restoring an older release is done from the repository / a computer (`npm run catalog:rollback`), not from the phone.

## 5. What was verified

* Verified by automated tests: data layer against a fake GitHub (token only sent to api.github.com, stale-save refusal, malformed content refused before any write, workflow started only when valid, plain-language GitHub errors); phone-size browser run of the built dashboard against a fake GitHub (connect, new slideshow, structured photo fields, save, no sideways scroll, tap targets ≥ 40 px, token never rendered into the page); the Publish workflow and signing/sync path are covered by the existing catalog tests.
* **Not verified (needs your accounts):** a real GitHub token, real workflow run, real Cloudflare upload, Cloudflare Access, a real iPhone Safari session. The two workflow files are syntax-checked only.
