# Password Crime Scene

A fictional detective puzzle built with React, GSAP and Vite. Run with Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use the on-screen keys or type letters and digits, Backspace and Enter. Each case saves its clue position, guesses and draft in localStorage on this origin. Retry resets only the unsolved case.

## Browser checks

With the dev server running, run these in another terminal.

```sh
npx playwright install chromium
npm test
```

Set CHROME to an existing Chromium executable if preferred. Set URL to test a different local server. Tests use isolated browser contexts and save screenshots under /tmp.

## Static build

Run `npm run build` and serve `dist/` at the site root. Use `npm run preview` to try the build locally. No API, remote fonts or external assets are required at runtime.

Case scripts and answers live in `src/cases.js`. They are visible in the client bundle. These are puzzle answers only. Never enter a real password.
