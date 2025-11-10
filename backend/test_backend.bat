@echo off
chcp 65001 >nul
echo Testing backend service...
echo.

python generate_initial_data.py

if errorlevel 1 (
    echo.
    echo ERROR: Failed to generate data files
    echo Please check the error messages above
    pause
    exit /b 1
)

echo.
echo Data files should be created in ../data/ directory
echo.
pause

