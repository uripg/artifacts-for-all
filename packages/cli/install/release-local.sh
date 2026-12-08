#!/bin/sh
# Emergency release from this machine. Covers ONE platform only: it builds the host target and uploads
# that binary plus a SHA256SUMS listing just that file; other platforms 404 for this version.
# It never moves `latest`; install with POKKI_VERSION=<version>, or move latest by hand (printed below).
# Normal releases: push a cli-v<version> tag (.github/workflows/cli-release.yml).
# Needs cargo and wrangler auth (wrangler login, or CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID).
set -eu

crate="$(cd "$(dirname "$0")/.." && pwd)"
repo="$(cd "$crate/../.." && pwd)"
cd "$crate"
version="$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml | head -n 1)"

case "$(uname -s)" in
  Linux) os=linux ;;
  Darwin) os=darwin ;;
  MINGW* | MSYS* | CYGWIN*) os=windows ;;
  *) echo "unsupported OS $(uname -s)" >&2; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) arch=x64 ;;
  aarch64 | arm64) arch=arm64 ;;
  *) echo "unsupported CPU $(uname -m)" >&2; exit 1 ;;
esac
ext=""
[ "$os" = windows ] && ext=".exe"
name="pokki-$os-$arch$ext"

# A CI release's SHA256SUMS lists every platform; overwriting it would break verification for all others.
if curl -fsI "https://pokki.me/cli/v/$version/SHA256SUMS" >/dev/null 2>&1; then
  echo "v$version is already published; bump the version in Cargo.toml first." >&2
  exit 1
fi

cargo build --release --locked
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
cp "target/release/pokki$ext" "$out/$name"
(cd "$out" && { sha256sum "$name" 2>/dev/null || shasum -a 256 "$name"; } >SHA256SUMS)

put() { pnpm --dir "$repo/apps/web" exec wrangler r2 object put "pokki-cli/v$version/$1" --file "$out/$1" --remote; }
put "$name"
put SHA256SUMS

echo "Uploaded $name for v$version (this platform only)."
echo "Install: curl -fsSL https://pokki.me/install.sh | POKKI_VERSION=$version sh"
echo "Make it latest (other platforms will 404): printf $version > latest && wrangler r2 object put pokki-cli/latest --file latest --remote"
