# The Party

Companion app for our D&D group. Each player signs in with email and opens only their own character; the DM can review everyone.

- `index.html`, `img/`: the app (built from the Claude project's `dimtor/web`).
- `fb.js`: Firebase login layer (built from `src/fb.js` with esbuild).
- `config.js`: Firebase web config (public by design; privacy is enforced by `src/firestore.rules`).
