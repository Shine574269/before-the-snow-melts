Makes `src/js/02a_people.js` (the figures and faces used in the game) from the 3D figures in `tools/cg/people.js`.

1. Copy this folder and `../people.js` to `/tmp/w`, then `mkdir t out; cd t; npm i three playwright-core`.
2. `node atlas.js g`, `node atlas.js t`, `node atlas.js p` (side view, front view, faces; about a minute each).
3. `python3 pack.py`, then `./build.sh` in the repository.
