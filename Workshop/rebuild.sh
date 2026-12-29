#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p built
g++ -shared -fPIC -O2 deps/vcacheoptimizer.cpp -o deps/opt.so
g++ -std=c++17 -shared -fPIC -O2 track.cpp -o deps/track.so
for i in 0 1 2 3 4 5 6 7
do
  python3 wardrobe.py "$i"
done
