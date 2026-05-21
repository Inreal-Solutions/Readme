#!/usr/bin/env bash
# curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/readme-now/main/scripts/install.sh | bash
set -euo pipefail

REPO="YOUR_USERNAME/readme-now"
BINARY="readme-now"
INSTALL_DIR="${INSTALL_DIR:-/usr/local/bin}"

# Detect OS and architecture
OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
ARCH="$(uname -m)"

case "$OS" in
  linux)  OS="linux"  ;;
  darwin) OS="macos"  ;;
  *)      echo "Unsupported OS: $OS" >&2; exit 1 ;;
esac

case "$ARCH" in
  x86_64)        ARCH="x64"   ;;
  aarch64|arm64) ARCH="arm64" ;;
  *)             echo "Unsupported architecture: $ARCH" >&2; exit 1 ;;
esac

# Fetch latest release tag
echo "Fetching latest release…"
LATEST="$(curl -fsSL "https://api.github.com/repos/${REPO}/releases/latest" \
  | grep '"tag_name"' | head -1 | cut -d'"' -f4)"

if [ -z "$LATEST" ]; then
  echo "Could not determine latest release. Check https://github.com/${REPO}/releases" >&2
  exit 1
fi

URL="https://github.com/${REPO}/releases/download/${LATEST}/readme-now-${OS}-${ARCH}"
echo "Downloading ${BINARY} ${LATEST} for ${OS}/${ARCH}…"

TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

curl -fsSL "$URL" -o "$TMP"
chmod +x "$TMP"

if [ -w "$INSTALL_DIR" ]; then
  mv "$TMP" "${INSTALL_DIR}/${BINARY}"
else
  echo "Writing to ${INSTALL_DIR} requires sudo…"
  sudo mv "$TMP" "${INSTALL_DIR}/${BINARY}"
fi

echo ""
echo "✓ Installed ${BINARY} ${LATEST} → ${INSTALL_DIR}/${BINARY}"
echo "  Run: readme-now --help"
