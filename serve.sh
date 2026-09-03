#!/usr/bin/env bash
# Starts a little web server in this folder so the game can read its data files.
# Stop it later with Ctrl+C.

cd "$(dirname "$0")" || exit 1

echo ""
echo "  Fish Happens is being served at:  http://localhost:8000"
echo "  Press Ctrl+C in this window to stop it."
echo ""

if command -v python3 >/dev/null 2>&1; then
    python3 -m http.server 8000
elif command -v python >/dev/null 2>&1; then
    python -m http.server 8000
elif command -v npx >/dev/null 2>&1; then
    npx --yes serve . --listen 8000
else
    echo "Could not find python3, python or npx on this computer."
    echo "Install Python from https://www.python.org/downloads/ and try again."
    exit 1
fi
