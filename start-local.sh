#!/bin/bash
# Runs the 2018 site locally at http://localhost:5050
# Port 5050 because macOS AirPlay already uses 5000.
# Google login is off: the values below are placeholders, not real credentials.
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.nvm/versions/node/v16.17.0/bin:$PATH"

[ -d node_modules ] || npm install || exit 1
# --ignore-scripts skips an old optional macOS file watcher that no longer compiles
[ -d client/node_modules ] || npm ci --prefix client --ignore-scripts || exit 1
[ -d client/build ] || npm run build --prefix client || exit 1

export NODE_ENV=production
export PORT="${PORT:-5050}"
export MONGO_URI="${MONGO_URI:-mongodb://127.0.0.1:27017/personal-website}"
export COOKIE_KEY="${COOKIE_KEY:-local-only}"
export GOOGLE_CLIENT_ID="${GOOGLE_CLIENT_ID:-not-configured}"
export GOOGLE_CLIENT_SECRET="${GOOGLE_CLIENT_SECRET:-not-configured}"
# Newer Node versions stop the whole server on one failed request; 2018 Node only warned
exec node --unhandled-rejections=warn index.js
