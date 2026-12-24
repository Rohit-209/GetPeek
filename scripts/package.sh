#!/usr/bin/env bash
# Build a Chrome Web Store upload: dist/getpeek-<version>.zip containing only
# the extension (no web/, docs or dev files).
set -euo pipefail

cd "$(dirname "$0")/.."

FILES=(manifest.json background content options sidepanel shared icons LICENSE)

version=$(node -p "require('./manifest.json').version")
out="dist/getpeek-${version}.zip"

# Debug logging must be off in a release build.
if grep -q "^const DEBUG = true" background/service-worker.js; then
  echo "error: DEBUG is true in background/service-worker.js" >&2
  exit 1
fi

# Every file the manifest references must be in the package.
node -e '
  const m = require("./manifest.json");
  const fs = require("fs");
  const refs = [
    m.background.service_worker,
    m.options_page,
    m.side_panel.default_path,
    ...Object.values(m.icons),
    ...Object.values(m.action.default_icon),
    ...m.content_scripts.flatMap(c => [...(c.js || []), ...(c.css || [])])
  ];
  const missing = refs.filter(f => !fs.existsSync(f));
  if (missing.length) { console.error("error: manifest references missing files:", missing.join(", ")); process.exit(1); }
'

mkdir -p dist
rm -f "$out"
zip -qr "$out" "${FILES[@]}" -x "*.DS_Store" "icons/icon.svg"

echo "Built $out ($(du -h "$out" | cut -f1), $(unzip -Z1 "$out" | grep -vc '/$') files)"
