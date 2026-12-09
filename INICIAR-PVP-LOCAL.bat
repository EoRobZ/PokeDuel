@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Instale Node.js 20 ou superior antes de testar.
  pause
  exit /b 1
)
echo Abra http://localhost:8787/pvp.html em duas janelas do navegador.
node multiplayer/server.cjs
pause
