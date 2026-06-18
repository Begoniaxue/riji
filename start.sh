#!/bin/bash

echo "🚀 启动个人日记项目"
echo "====================="

# 检查 Python 和 Node
if ! command -v python3 &> /dev/null; then
    echo "❌ 请先安装 Python3"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ 请先安装 Node.js"
    exit 1
fi

# 安装后端依赖
echo "📦 安装后端依赖..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt -q

# 在后台启动后端
echo "🖥️  启动后端服务 (端口 8001)..."
uvicorn main:app --reload --host 0.0.0.0 --port 8001 &
BACKEND_PID=$!

# 安装前端依赖并启动
cd ../frontend
echo "📦 安装前端依赖..."
if [ ! -d "node_modules" ]; then
    npm install --silent
fi

echo "🌐 启动前端服务 (端口 5173)..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ 项目启动完成！"
echo "📱 前端地址: http://localhost:5173"
echo "🔌 后端API: http://localhost:8001"
echo "📖 API文档: http://localhost:8001/docs"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
trap "echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
