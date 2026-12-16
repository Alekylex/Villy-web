#!/bin/bash
# Mac verze "OTEVRIT WEBY.bat": stahne novou verzi z GitHubu, spusti server a otevre oba weby.
cd "$(dirname "$0")"
echo "Stahuji nejnovejsi verzi webu z GitHubu..."
git pull --ff-only origin main || echo "Stazeni se nepovedlo, otviram posledni stazenou verzi."
if ! nc -z localhost 8090 2>/dev/null; then
  python3 -m http.server 8090 --bind 127.0.0.1 >/dev/null 2>&1 &
  sleep 1
fi
open "http://localhost:8090/Horizon-Villa-website/Tenerife%20website/site/index.html"
open "http://localhost:8090/Seaside-Villa-website/site/index.html"
