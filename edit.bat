@echo off
REM Rebuilds data/content-bundle.js from the .json files in data/, then
REM opens the content editor. Chrome or Edge is used when it is there,
REM because only they can save straight into the game folder.

cd /d "%~dp0"

echo Updating game content from data files...
node tools\build-content.mjs

if errorlevel 1 (
    echo.
    echo Could not rebuild the content bundle - see the error above.
    echo The editor still opens, but shows the content from the last good build.
    echo If "node" was not recognized, install Node.js from https://nodejs.org
    pause
)

echo Opening the Fish Happens editor...
set "EDITOR_PAGE=%~dp0editor.html"
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" >nul 2>&1 && (start "" chrome "%EDITOR_PAGE%" & exit /b 0)
reg query "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" >nul 2>&1 && (start "" chrome "%EDITOR_PAGE%" & exit /b 0)
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" >nul 2>&1 && (start "" msedge "%EDITOR_PAGE%" & exit /b 0)
start "" "editor.html"
