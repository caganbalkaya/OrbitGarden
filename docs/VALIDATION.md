# Validation — 2026-12-11

- Node.js 22: 10 automated physics tests passed; static build passed.
- Orbit test checks radius throughout one complete orbital period; binary test checks separation and center of mass across 100 simulated seconds.
- Actual browser interaction: drag-and-release increased the body count from 5 to 6; Space paused; Binary preset and + Planet produced 3 bodies; help dialog opened and closed correctly.
- Desktop screenshot from the real paused simulation after a manual launch.
- Mobile viewport 390×844: document width 390px, no horizontal overflow; controls and simulation visible. Temporary viewport override reset after checking.
- No browser console errors during the checked flows.
- No external runtime libraries or assets. Local checks documented here; hosted publication runs the same tests and static build through GitHub Actions.
- Physical touchscreen hardware, every browser and assistive technology combination were not tested. Canvas interaction is visual.
