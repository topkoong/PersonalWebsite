#!/bin/bash
# Runs a practice copy of the site at http://localhost:5070, to show to others.
# It has a database of its own, so nothing you do there changes your real one.
#   ./start-demo.sh           goes on where you stopped
#   ./start-demo.sh --reset   deletes what you did in the demo, and starts again from the samples
set -e
cd "$(dirname "$0")"

# Use the Node version in .nvmrc when nvm is installed.
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
  nvm install >/dev/null
fi

[ -d node_modules ] || npm ci
npm run build
node server/src/database/demo.js "$@"

# Only the sample people can sign in here, so no real account appears on the screen.
export MONGO_URI=mongodb://127.0.0.1:27017/personal-website-demo
export PORT=5070 DEV_LOGIN=true GOOGLE_CLIENT_ID= GOOGLE_CLIENT_SECRET= SITE_URL=
exec npm start
