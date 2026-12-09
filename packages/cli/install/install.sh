#!/bin/sh
# Installs the pokki CLI:  curl -fsSL https://pokki.me/install.sh | sh
# Env: POKKI_VERSION (default: latest), POKKI_INSTALL_DIR (default: ~/.local/bin),
#      POKKI_INSTALL_URL (default: https://pokki.me), POKKI_SKIP_VERIFY=1 (skip the checksum check),
#      POKKI_SKIP_SKILL=1 (do not install the agent skill).
set -eu

base="${POKKI_INSTALL_URL:-https://pokki.me}"
base="${base%/}"
dir="${POKKI_INSTALL_DIR:-$HOME/.local/bin}"

die() {
  printf 'pokki install: %s\n' "$*" >&2
  exit 1
}

case "$(uname -s)" in
  Linux) os=linux ;;
  Darwin) os=darwin ;;
  *) die "unsupported OS $(uname -s). On Windows, run in PowerShell: irm $base/install.ps1 | iex" ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) arch=x64 ;;
  aarch64 | arm64) arch=arm64 ;;
  *) die "unsupported CPU $(uname -m): pokki is built for x86_64 and arm64" ;;
esac

if command -v curl >/dev/null 2>&1; then
  fetch() { curl -fsSL "$1" -o "$2"; }
elif command -v wget >/dev/null 2>&1; then
  fetch() { wget -qO "$2" "$1"; }
else
  die "needs curl or wget to download"
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

version="${POKKI_VERSION:-}"
if [ -z "$version" ]; then
  fetch "$base/cli/latest" "$tmp/latest" || die "could not reach $base/cli/latest"
  version="$(tr -d ' \r\n' <"$tmp/latest")"
fi
version="${version#v}"
name="pokki-$os-$arch"

fetch "$base/cli/v/$version/$name" "$tmp/$name" || die "could not download pokki $version for $os-$arch"

if [ "${POKKI_SKIP_VERIFY:-}" = 1 ]; then
  echo "pokki install: warning: POKKI_SKIP_VERIFY=1, not verifying the download" >&2
else
  fetch "$base/cli/v/$version/SHA256SUMS" "$tmp/SHA256SUMS" || die "could not download SHA256SUMS for pokki $version"
  if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$tmp/$name" | cut -d ' ' -f 1)"
  elif command -v shasum >/dev/null 2>&1; then
    actual="$(shasum -a 256 "$tmp/$name" | cut -d ' ' -f 1)"
  else
    die "found no sha256sum or shasum to verify the download: install one, or set POKKI_SKIP_VERIFY=1 to skip"
  fi
  expected="$(awk -v f="$name" '$2 == f || $2 == "*" f { print $1; exit }' "$tmp/SHA256SUMS")"
  [ -n "$expected" ] && [ "$expected" = "$actual" ] || die "checksum mismatch for $name: refusing to install"
fi

mkdir -p "$dir"
chmod +x "$tmp/$name"
# Copy then rename, so a running pokki is replaced atomically instead of failing with "text file busy".
cp "$tmp/$name" "$dir/.pokki.new"
mv -f "$dir/.pokki.new" "$dir/pokki"
echo "Installed pokki $version to $dir/pokki"

cmd=pokki
case ":$PATH:" in
  *":$dir:"*) ;;
  *)
    echo
    echo "$dir is not on your PATH. Add it:"
    case "${SHELL:-}" in
      */fish) echo "  fish_add_path $dir" ;;
      */zsh) echo "  echo 'export PATH=\"$dir:\$PATH\"' >> ~/.zshrc && exec zsh" ;;
      *) echo "  echo 'export PATH=\"$dir:\$PATH\"' >> ~/.bashrc && exec bash" ;;
    esac
    # Until the shell is restarted, the full path is what works.
    cmd="$dir/pokki"
    ;;
esac
# The agent skill, through skills.sh; without Node the command says how to set it up, and the install still succeeds.
if [ "${POKKI_SKIP_SKILL:-}" != 1 ]; then
  echo
  echo "Installing the Pokki skill for your coding agents (npx skills add)..."
  "$dir/pokki" skill </dev/null || true
fi
echo
echo "Next, make a page (no account needed): $cmd create doc --title \"Hello\""
echo "To keep your pages, sign in: $cmd login"
