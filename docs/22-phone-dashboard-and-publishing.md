# Phone dashboard and publishing (Cloudflare + signed catalogs)

Status: **built and tested against a fake GitHub; not yet connected to your real repository, Cloudflare or signing key.** Nothing here is deployed, and nothing has been published. Every step in section 3 is yours (or needs your approval first).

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
3. **Signing key** (Option B only). In a free browser Codespace for the repo: `npm ci && npm run admin -- catalog keygen`. Copy the **public** key (starts the line after "Public key"). Put the **private** key text into the repository secret `CATALOG_SIGNING_KEY` (Settings → Secrets and variables → Actions → New repository secret). Send me only the public key. Never paste the private key into chat or the repo.
4. **Cloudflare** (free plan; **I need your approval before anything is created**): Workers & Pages → Create → Pages → *Direct Upload* → name it e.g. `faithscroll-catalog` (this serves the catalog) and again `faithscroll-dashboard` (the dashboard). Create an API token with permission *Cloudflare Pages: Edit*; note your Account ID.
5. **GitHub secrets/variables**: secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; variables `CATALOG_PAGES_PROJECT=faithscroll-catalog`, `DASHBOARD_PAGES_PROJECT=faithscroll-dashboard`.
6. **Protect the dashboard**: Cloudflare Zero Trust (free plan) → Access → Applications → add `faithscroll-dashboard.pages.dev`, allow only your e-mail. Without this anyone could open the (secret-free) page, though they still could not do anything without your token.
7. **GitHub token for your phone**: Settings → Developer settings → Fine-grained tokens → this repo only → permissions *Contents: Read and write*, *Actions: Read and write*. Paste it into the dashboard when asked.
8. **Deploy the dashboard once**: GitHub → Actions → *Deploy dashboard* → Run workflow. Open `https://faithscroll-dashboard.pages.dev` on your phone and "Add to Home Screen".
9. **Point the apps at the catalog**: build variables `EXPO_PUBLIC_CATALOG_URL=https://faithscroll-catalog.pages.dev/` and `EXPO_PUBLIC_CATALOG_PUBLIC_KEYS=k1:<public key>` (Cloudflare Pages build settings for the web app; EAS for iOS/Android).

## 4. Day to day (phone)

1. Open the dashboard → *New photo slideshow* or paste a video link → fill the structured fields (your own title, creator, rights, Scripture, prayer) → **Save**.
2. Work the 8-step checklist at the top. A named person must have watched/seen the media and confirmed attribution and rights; biblical, historical and theological reviewers must sign the teaching text. The software never ticks those for you.
3. Move to *review* → *Publish*, then **Generate catalog** (it checks, then starts the workflow). About a minute later apps can see it. *Unpublish* + generate withdraws it everywhere (tombstone).
4. Restoring an older release is done from the repository / a computer (`npm run catalog:rollback`), not from the phone.

## 5. What was verified

* Verified by automated tests: data layer against a fake GitHub (token only sent to api.github.com, stale-save refusal, malformed content refused before any write, workflow started only when valid, plain-language GitHub errors); phone-size browser run of the built dashboard against a fake GitHub (connect, new slideshow, structured photo fields, save, no sideways scroll, tap targets ≥ 40 px, token never rendered into the page); the Publish workflow and signing/sync path are covered by the existing catalog tests.
* **Not verified (needs your accounts):** a real GitHub token, real workflow run, real Cloudflare upload, Cloudflare Access, a real iPhone Safari session. The two workflow files are syntax-checked only.
