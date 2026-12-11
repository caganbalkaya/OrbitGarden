# Orbit Garden

**Plant a planet. Find an orbit.**

A small interactive gravity playground. Drag back and release to launch a body, watch its trail, and discover what stays in orbit. Built with JavaScript, Canvas and browser APIs, with no runtime dependencies or downloaded assets.

![Orbit Garden running in the browser](docs/screenshots/desktop.jpg)

[Play in your browser](https://caganbalkaya.github.io/OrbitGarden/) · [Download v1.0.0](https://github.com/caganbalkaya/OrbitGarden/releases/tag/v1.0.0)

## Play

- Drag within the simulation area to set a launch position and velocity. Pull back like a slingshot.
- Choose small, medium or large bodies. Touching bodies merge.
- Explore Solar (fixed central star), Binary (two moving stars), Swarm (unstable cluster), or Empty.
- **+ Planet** adds a body with a circular-orbit starting velocity around the fixed star, when present. This also provides a keyboard alternative to dragging.
- Space pauses/resumes; R resets. Buttons support normal keyboard navigation.
- Cycle time between 1×, 2× and 4×. Leaving the tab/window pauses automatically.

## Run

Requires Node.js 22+ for the local server. No npm install is needed.

```sh
npm test
npm run dev
```

Open the loopback URL printed in the terminal. Windows users can double-click `start.bat`. To build static files, run `npm run build`; serve `dist/` with any static HTTP host. Direct `file://` loading is unsupported because the app uses ES modules.

## How it works

The independent physics module uses pairwise softened Newtonian gravity, velocity Verlet integration at 120 fixed steps per simulated second, and inelastic collisions that conserve mass and momentum for moving bodies. Fixed stars act as external anchors. The integrator caps browser frame catch-up; there are at most 64 bodies and 220 trail samples per body. Bodies that escape far beyond the visible world are discarded.

This is a playful approximation, not a scientific astronomy tool. There is no camera pan or zoom; the centered simulation area keeps the same world proportions on all screens. Reduced-motion preferences hide trails; the simulation itself still moves until paused.

## Privacy and accessibility

No analytics, accounts, external requests, storage, or score uploads. All interactions run in the browser. Static hosting may log ordinary asset requests. Local play works offline after Node.js is installed.

Labeled buttons, visible focus, keyboard controls and a text body counter are provided. The canvas is visual and is not fully screen-reader playable. Physical touchscreen devices have not been separately tested.

## Development

`src/physics.js` is DOM-free and tested with Node's built-in test runner. `src/app.js` handles input, rendering and fixed-step scheduling. Automated tests cover orbit stability, conservation during collisions, anchoring, limits, invalid inputs and replay determinism. GitHub Actions runs tests and the static build.

## License

MIT © 2026 Çağan Balkaya. Original code and vector/canvas artwork. No third-party libraries, fonts, images or sounds are bundled. Node.js, browsers and GitHub Actions are external tools and are not distributed with this project.
