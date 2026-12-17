@echo off
cd /d "%~dp0"
echo Starting game server on port 5173...
start "Circuit Abyss Server" /min cmd /c "node server.js"
timeout /t 2 /nobreak >nul
echo Starting persistent public tunnel (Localtunnel)...
node tunnel.js
pause
