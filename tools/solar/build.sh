#!/bin/sh
# 태양계 앱 코드(tools/solar/app.src.js)를 three.js와 합쳐 solar/app.js 하나로 만들어요.
# 처음 한 번: 이 폴더에서 npm i three@0.187.0 esbuild
set -e
cd "$(dirname "$0")"
npx esbuild app.src.js --bundle --minify --format=iife --target=es2020 --outfile=../../solar/app.js
