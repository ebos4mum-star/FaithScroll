#!/usr/bin/env bash
# Cloudflare Pages build command for the PRIVATE content repository (project: faithscroll-catalog). No GitHub Actions needed.
#   Build command:    bash cloudflare-build.sh
#   Output directory: content/dist
#   Variables:        NODE_VERSION=22   CODE_REF=<full 40-character commit SHA of the public FaithScroll code>   CATALOG_SIGNING_KEY_ID=k1
#   Secret:           CATALOG_SIGNING_KEY (encrypted; never in this repository)
# CODE_REF must be an immutable commit SHA: the code that signs the catalog is reviewed once and then pinned, so a later push to any public
# branch can never change what runs here. To upgrade the tooling, review the new commit, then change CODE_REF.
set -euo pipefail
case "${CODE_REF:-}" in
  [0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]) ;;
  *) echo "CODE_REF must be a full 40-character commit SHA (got '${CODE_REF:-}')." >&2; exit 1;;
esac
rm -rf code
git init -q code
git -C code fetch -q --depth 1 https://github.com/ebos4mum-star/FaithScroll "$CODE_REF"
git -C code checkout -q FETCH_HEAD
test "$(git -C code rev-parse HEAD)" = "$CODE_REF" || { echo "fetched code does not match CODE_REF" >&2; exit 1; }
npm ci --prefix code --no-audit --no-fund
node code/scripts/cloudflare-catalog-build.mjs
