#!/usr/bin/env bash
# Cloudflare Pages build command for the PRIVATE content repository (project: faithscroll-catalog). No GitHub Actions needed.
#   Build command:    bash cloudflare-build.sh
#   Output directory: content/dist
#   Variables:        NODE_VERSION=22   CODE_REF=<branch or commit of the public FaithScroll code>   CATALOG_SIGNING_KEY=<encrypted secret>
# The signing key is an ENCRYPTED Pages secret. It is never in this repository.
set -euo pipefail
CODE_REF="${CODE_REF:-main}"
rm -rf code
git clone --depth 1 --branch "$CODE_REF" https://github.com/ebos4mum-star/FaithScroll code
npm ci --prefix code --no-audit --no-fund
node code/scripts/cloudflare-catalog-build.mjs
