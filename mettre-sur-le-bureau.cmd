@echo off
rem A ouvrir une seule fois : pose l'icone Cap Comete sur le bureau. A refaire si le dossier du jeu change de place.
rem Le raccourci passe par cmd.exe : Windows refuse d'epingler un .cmd a la barre des taches.
title Cap Comete - icone du bureau
set "JEU=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $d=$env:JEU.TrimEnd('\'); $l=Join-Path ([Environment]::GetFolderPath('Desktop')) ('Cap Com'+[char]232+'te.lnk'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut($l); $s.TargetPath=$env:ComSpec; $s.Arguments='/c jouer.cmd'; $s.WorkingDirectory=$d; $s.IconLocation=(Join-Path $d 'public\icones\cap-comete.ico')+',0'; $s.WindowStyle=7; $s.Save()"
if errorlevel 1 (echo L'icone n'a pas pu etre posee. & pause & exit /b 1)
echo C'est fait : l'icone Cap Comete est sur ton bureau.
echo Double-clique dessus pour jouer. Le jeu tourne dans la fenetre reduite en bas de l'ecran : ferme-la pour l'arreter.
pause
