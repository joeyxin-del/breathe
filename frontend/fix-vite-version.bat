@echo off
chcp 65001 >nul
echo Fixing Vite version for older Node.js...
echo.

echo Current Node.js version:
node --version
echo.

echo Downgrading Vite to version 4 (compatible with Node.js 14.18+)...
echo.

npm install vite@^4.5.0 @vitejs/plugin-react@^4.2.0 --save-dev

if errorlevel 1 (
    echo.
    echo ERROR: Failed to downgrade Vite
    echo Please check your npm installation
    pause
    exit /b 1
)

echo.
echo Vite has been downgraded to version 4
echo You can now run: npm run dev
echo.
pause

