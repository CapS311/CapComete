#!/bin/bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v cloudflared >/dev/null 2>&1; then
  echo "Il manque cloudflared, l'outil gratuit de Cloudflare qui crée le lien."
  echo "Avec Homebrew (https://brew.sh) : brew install cloudflared"
  echo; read -r -n 1 -p "Appuie sur une touche pour fermer. "; echo; exit 1
fi
echo "Lance d'abord jouer.command et laisse-le ouvert."
echo "L'adresse en trycloudflare.com ci-dessous est celle à ouvrir et à envoyer à tes amis."
echo "Elle change à chaque lancement. Ferme cette fenêtre pour couper l'accès."
echo
cloudflared tunnel --url http://localhost:3500
echo; read -r -n 1 -p "Appuie sur une touche pour fermer. "; echo
