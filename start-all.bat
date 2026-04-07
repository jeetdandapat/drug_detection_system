@echo off
echo ============================================
echo   DrugShield - Starting All Services
echo ============================================

echo.
echo [1/3] Starting Backend (Node.js)...
start "DrugShield Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/3] Starting Frontend (React + Vite)...
start "DrugShield Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo [3/3] Starting AI Engine (Python FastAPI)...
start "DrugShield AI Engine" cmd /k "cd ai-engine && uvicorn api:app --reload --port 8000"

echo.
echo ============================================
echo   All services starting...
echo   Frontend  : http://localhost:5173
echo   Backend   : http://localhost:5000
echo   AI Engine : http://localhost:8000
echo ============================================
echo.
pause
