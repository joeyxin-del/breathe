@echo off
chcp 65001 >nul
echo Installing Breathe project dependencies...
echo.

echo [1/2] Installing Python backend dependencies...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Python dependencies installation failed, please check Python environment
    pause
    exit /b 1
)
cd ..

echo.
echo [2/2] Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR: Frontend dependencies installation failed, please check Node.js environment
    pause
    exit /b 1
)
cd ..

echo.
echo Dependencies installation completed!
echo.
pause

