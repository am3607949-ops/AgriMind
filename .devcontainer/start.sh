#!/usr/bin/env bash
# Starts the AgriMind app (API + built UI) on port 8000 in the background.
cd "$(dirname "$0")/../backend"
pkill -f "uvicorn main:app" 2>/dev/null
nohup setsid uvicorn main:app --host 0.0.0.0 --port 8000 > /tmp/agrimind.log 2>&1 &
echo "AgriMind is starting on port 8000 (log: /tmp/agrimind.log)"
