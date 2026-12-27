@echo off
title Cap Comete - essai Ascenseur pour les gros gaz
set PORT=3500
cd /d "%~dp0"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node >nul 2>nul || (echo Node.js est introuvable. Installe la version LTS depuis https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install --no-audit --no-fund
rem Ferme l'ancienne fenetre du jeu restee sur ce port, sinon c'est elle qui repondrait.
powershell -NoProfile -Command "Get-NetTCPConnection -State Listen -LocalPort %PORT% -ErrorAction SilentlyContinue | ForEach-Object { Get-Process -Id $_.OwningProcess } | Where-Object { $_.Name -eq 'node' } | Stop-Process -Force"
start "" "http://localhost:3500/?essai=ascenseur"
node server.js --local
pause
