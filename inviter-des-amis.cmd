@echo off
title Cap Comete - lien pour les amis
where cloudflared >nul 2>nul
if errorlevel 1 (
  echo Il manque cloudflared, l'outil gratuit de Cloudflare qui cree le lien.
  echo Installe-le avec cette commande, puis relance ce fichier :
  echo.
  echo     winget install --id Cloudflare.cloudflared
  echo.
  pause
  exit /b 1
)
echo Lance d'abord jouer.cmd et laisse-le ouvert.
echo L'adresse en trycloudflare.com ci-dessous est celle a ouvrir et a envoyer a tes amis.
echo Elle change a chaque lancement. Ferme cette fenetre pour couper l'acces.
echo.
cloudflared tunnel --url http://localhost:3500
pause
