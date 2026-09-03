@echo off
REM Starts a little web server in this folder so the game can read its data files.
REM Close this window or press Ctrl+C to stop it.

cd /d "%~dp0"

echo.
echo   Fish Happens is being served at:  http://localhost:8000
echo   Press Ctrl+C in this window to stop it.
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 8000
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    npx --yes serve . --listen 8000
    goto :eof
)

echo Could not find python or npx on this computer.
echo Install Python from https://www.python.org/downloads/ and try again.
pause
