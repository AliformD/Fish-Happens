#!/bin/bash
# The Mac version of edit.bat. Rebuilds data/content-bundle.js from the
# .json files in data/, then opens the content editor. Chrome or Edge is
# used when it is there, because only they can save straight into the
# game folder.

cd "$(dirname "$0")" || exit 1

# Double-clicked scripts don't always see Node.js if it was installed with
# Homebrew, so look in the usual install places too.
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

echo "Updating game content from data files..."
if ! node tools/build-content.mjs; then
    echo
    echo "Could not rebuild the content bundle - see the error above."
    echo "The editor still opens, but shows the content from the last good build."
    echo "If it says \"node: command not found\", install Node.js from"
    echo "https://nodejs.org"
    echo
    read -r -p "Press Enter to open the editor anyway..."
fi

echo "Opening the Fish Happens editor..."
open -a "Google Chrome" "editor.html" 2>/dev/null \
    || open -a "Microsoft Edge" "editor.html" 2>/dev/null \
    || open "editor.html"
