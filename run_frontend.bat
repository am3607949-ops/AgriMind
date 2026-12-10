@echo off
echo ========================================================
echo Starting AgriMind-AI Frontend Server (Vite + React)...
echo ========================================================
cd frontend
call npm run dev -- --host 127.0.0.1 --port 5173
pause
