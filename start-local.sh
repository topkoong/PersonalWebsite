#!/bin/bash
# Builds the site and runs it at http://localhost:5050
set -e
cd "$(dirname "$0")"

# Use the Node version in .nvmrc when nvm is installed.
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
  nvm install >/dev/null
fi

[ -d node_modules ] || npm ci
[ -f .env ] || cp .env.example .env
npm run build
exec npm start
