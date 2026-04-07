#!/bin/bash
# DrugShield - Start All Services

echo "============================================"
echo "  DrugShield - Starting All Services"
echo "============================================"
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
  echo "⚠️  MongoDB is not running. Please start it first:"
  echo "   sudo systemctl start mongod   (Linux)"
  echo "   brew services start mongodb-community  (Mac)"
  echo ""
fi

# Kill any existing processes on our ports
echo "Cleaning up ports 5000, 5173, 8000..."
lsof -ti:5000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
sleep 1

echo ""
echo "[1/3] Starting Backend (Node.js :5000)..."
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

sleep 2

echo "[2/3] Starting Frontend (React :5173)..."
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

sleep 1

echo "[3/3] Starting AI Engine (Python :8000)..."
cd ai-engine && uvicorn api:app --reload --port 8000 &
AI_PID=$!
cd ..

echo ""
echo "============================================"
echo "  ✅ All services started!"
echo ""
echo "  Frontend  → http://localhost:5173"
echo "  Backend   → http://localhost:5000"
echo "  AI Engine → http://localhost:8000/docs"
echo ""
echo "  HQ Login  → HQ-ADMIN-001"
echo "  Password  → Admin@DrugShield2024"
echo "============================================"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait and clean up on exit
trap "kill $BACKEND_PID $FRONTEND_PID $AI_PID 2>/dev/null; echo 'All services stopped.'" EXIT
wait
