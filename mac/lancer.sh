#!/bin/bash
# Lance Cap Comète sur Mac. Usage : lancer.sh "<titre>" "<fin de l'adresse>" [--local]
# Appelé par les fichiers .command ; équivalent des .cmd de Windows.
TITRE="$1"; SUITE="$2"; shift 2
export PORT=3500
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")/.." || exit 1
printf '\033]0;%s\007' "Cap Comète - $TITRE"

fin() { echo; read -r -n 1 -p "Appuie sur une touche pour fermer. "; echo; exit "$1"; }

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js est introuvable. Installe la version LTS depuis https://nodejs.org"; fin 1
fi
if [ ! -d node_modules ]; then
  npm install --no-audit --no-fund || { echo "L'installation a échoué. Vérifie la connexion internet."; fin 1; }
fi

# Ferme l'ancien jeu resté sur ce port, sinon c'est lui qui répondrait. Ne touche qu'à node.
occupants() { lsof -nP -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null; }
for pid in $(occupants); do
  nom="$(basename "$(ps -o comm= -p "$pid")")"
  if [ "$nom" = "node" ]; then kill "$pid" 2>/dev/null
  else echo "Le port $PORT est pris par un autre programme : $nom. Ferme-le puis relance."; fin 1; fi
done
for _ in 1 2 3 4 5 6 7 8 9 10; do [ -z "$(occupants)" ] && break; sleep 0.3; done
if [ -n "$(occupants)" ]; then echo "L'ancien jeu ne s'est pas fermé. Ferme sa fenêtre puis relance."; fin 1; fi

# Ouvre le navigateur dès que le serveur répond.
(
  for _ in $(seq 1 60); do
    curl -s -o /dev/null "http://localhost:$PORT/" && { open "http://localhost:$PORT/$SUITE"; break; }
    sleep 0.25
  done
) &

node server.js "$@"
fin 0
