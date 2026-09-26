@echo off
REM Rebuilds data/content-bundle.js from the .json files in data/, then
REM launches the game. Double-click this file instead of index.html.

cd /d "%~dp0"

echo Updating game content from data files...
node tools\build-content.mjs

if errorlevel 1 (
    echo.
    echo Could not rebuild the content bundle - see the error above.
    echo If "node" was not recognized, install Node.js from https://nodejs.org
    echo and try again.
    pause
    exit /b 1
)

echo Launching Fish Happens...
start "" "index.html"
