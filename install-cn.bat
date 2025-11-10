@echo off
chcp 936 >nul
echo 安装 Breathe 项目依赖
echo.

echo [1/2] 安装 Python 后台依赖...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo 错误: Python 依赖安装失败，请检查 Python 环境
    pause
    exit /b 1
)
cd ..

echo.
echo [2/2] 安装前端依赖...
cd frontend
call npm install
if errorlevel 1 (
    echo 错误: 前端依赖安装失败，请检查 Node.js 环境
    pause
    exit /b 1
)
cd ..

echo.
echo 依赖安装完成！
echo.
pause

