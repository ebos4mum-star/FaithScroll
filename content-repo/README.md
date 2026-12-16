# FaithScroll content (PRIVATE)

Confidential editorial records: `content/entries.json` (drafts, reviewers, permission evidence, notes), `content/sources/`, and the teaching-pack library.
**Never make this repository public. Never put keys or tokens in it.**

Publishing: Cloudflare Pages (project `faithscroll-catalog`) builds this repository with `bash cloudflare-build.sh`, signs the catalog with the encrypted
secret `CATALOG_SIGNING_KEY`, and deploys only `content/dist` (signed manifest + hashed items; no reviewer names, notes or evidence).
Only entries with status `ready` can ever appear. See the public repository's `docs/28-private-content-and-signed-catalog.md`.
