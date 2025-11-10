#!/bin/bash

echo "🌬️ 启动 Breathe 项目"
echo ""

echo "[1/3] 启动后台服务（节奏追踪器）..."
cd backend
python3 rhythm_tracker.py &
BACKEND_PID=$!
cd ..

sleep 2

echo "[2/3] 启动数据文件服务器..."
cd backend
python3 data_server.py &
DATA_PID=$!
cd ..

sleep 2

echo "[3/3] 启动前端开发服务器..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ 启动完成！"
echo "📊 后台服务 PID: $BACKEND_PID"
echo "📁 数据服务器 PID: $DATA_PID (http://localhost:8000)"
echo "🌐 前端应用正在启动..."
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待中断信号
trap "kill $BACKEND_PID $DATA_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait

