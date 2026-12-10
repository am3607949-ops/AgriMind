@echo off
echo ========================================================
echo Launching AgriMind-AI Full-Stack Platform...
echo ========================================================

start "AgriMind-AI Backend" cmd /c "run_backend.bat"
timeout /t 3 /nobreak > nul
start "AgriMind-AI Frontend" cmd /c "run_frontend.bat"

timeout /t 2 /nobreak > nul
start http://127.0.0.1:5173

echo.
echo ========================================================
echo AgriMind-AI is running!
echo Frontend: http://127.0.0.1:5173
echo Backend:  http://127.0.0.1:8000
echo Swagger:  http://127.0.0.1:8000/docs
echo ========================================================
pause
