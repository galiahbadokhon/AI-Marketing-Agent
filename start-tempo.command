#!/bin/bash
# Double-click to run Tempo. Installs/updates packages first (needs internet), then opens the app.
cd "$(dirname "$0")"
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js is not installed. Download it from https://nodejs.org (LTS), then double-click this file again."
  read -n 1 -s -r -p "Press any key to close"; exit 1
fi
echo "Checking packages..."
npm install --no-audit --no-fund || { read -n 1 -s -r -p "Install failed. Press any key to close"; exit 1; }
(sleep 6; open "http://localhost:3000/login") &
npm run dev
