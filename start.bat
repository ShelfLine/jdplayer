@echo off
cd /d "%~dp0"
echo Starting NoiseFit Pulse 2 Pro Web Studio on http://127.0.0.1:8080 ...
start "" "http://127.0.0.1:8080/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
