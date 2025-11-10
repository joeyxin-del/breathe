@echo off
chcp 65001 >nul
echo Checking Node.js version...
echo.

node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js 18 or higher:
    echo https://nodejs.org/
) else (
    echo.
    echo Node.js is installed
    echo.
    echo Note: Node.js 18+ is required to run Vite 5
    echo If version is below 18, please upgrade Node.js
)

echo.
pause

