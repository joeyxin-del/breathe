@echo off
chcp 936 >nul
echo 启动 Breathe 项目
echo.

echo [1/3] 启动后台服务（节奏追踪器）...
start "Breathe Backend" cmd /k "cd backend && python rhythm_tracker.py"

timeout /t 2 /nobreak >nul

echo [2/3] 启动数据文件服务器...
start "Breathe Data Server" cmd /k "cd backend && python data_server.py"

timeout /t 2 /nobreak >nul

echo [3/3] 启动前端开发服务器...
cd frontend
start "Breathe Frontend" cmd /k "npm run dev"

echo.
echo 启动完成！
echo 后台服务正在运行（每30秒更新一次数据）
echo 数据服务器: http://localhost:8000
echo 前端应用将在浏览器中自动打开
echo.
pause

