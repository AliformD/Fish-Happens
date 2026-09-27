#!/bin/bash
# The Mac version of play.bat. Rebuilds data/content-bundle.js from the
# .json files in data/, then launches the game. Double-click this file
# instead of index.html.

cd "$(dirname "$0")" || exit 1

# Double-clicked scripts don't always see Node.js if it was installed with
# Homebrew, so look in the usual install places too.
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

echo "Updating game content from data files..."
if ! node tools/build-content.mjs; then
    echo
    echo "Could not rebuild the content bundle - see the error above."
    echo "If it says \"node: command not found\", install Node.js from"
    echo "https://nodejs.org and try again."
    echo
    read -r -p "Press Enter to close this window..."
    exit 1
fi

echo "Launching Fish Happens..."
open "index.html"
