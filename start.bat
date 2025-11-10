@echo off
chcp 65001 >nul
echo Starting Breathe Project...
echo.

echo [1/3] Starting backend service (rhythm tracker)...
start "Breathe Backend" cmd /k "cd backend && python rhythm_tracker.py"

timeout /t 2 /nobreak >nul

echo [2/3] Starting data file server...
start "Breathe Data Server" cmd /k "cd backend && python data_server.py"

timeout /t 2 /nobreak >nul

echo [3/3] Starting frontend development server...
cd frontend
start "Breathe Frontend" cmd /k "npm run dev"

echo.
echo Startup complete!
echo Backend service is running (updates every 30 seconds)
echo Data server: http://localhost:8000
echo Frontend app will open in browser automatically
echo.
pause

