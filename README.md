# CAVE COLLAPSE

**Game ID:** G0164  
**Status:** Five-level playable release

CAVE COLLAPSE is an original, responsive 2D cave-survival game built with HTML5 Canvas, CSS, and vanilla JavaScript. Explore five underground levels, collect essential gear, avoid cave hazards, and escape before the final collapse. The game is self-contained: it needs no backend, build step, package installation, external assets, or network requests to play.

## Features

- Five sequential levels: **Cave Escape**, **Final Collapse**, **The Crystal Caverns**, **The Lava Chamber**, and **The Final Collapse**.
- Original Canvas cave environments, explorer animations, crystals, torches, fog, dust, lighting, and collapse effects.
- Platforming physics, checkpoints, health, scoring, collectible inventories, and exit objectives.
- Level-specific tools and objectives, including crystal cores, heat-shield tools, and five final escape charges.
- Falling rocks, rolling boulders, lava pools, floor hazards, moving platforms, fire traps, and unstable platforms with warnings and recovery.
- A 90-second Level 2 timer and a 75-second final escape countdown, both with warning and critical states.
- Main menu, five-level selection with saved unlock progress, pause/resume, level completion, GAME COMPLETED, Game Over, restart, and Play Again flows.
- Generated sound effects and cave ambience with sound toggle and volume control. Gameplay continues if Web Audio is unavailable.
- Responsive layouts, touch controls, multi-touch input, scroll locking during gameplay, and reduced-motion support.

## Play

Open `index.html` in a modern browser and choose **Play Game**. No server is required for local play.

In **Cave Escape**, collect the Torch, Rope, and Pickaxe to unlock the exit. Complete each level to unlock the next; progress is saved in browser storage. The Crystal Caverns requires four crystal cores, the Lava Chamber requires four survival tools, and The Final Collapse requires five escape charges and a sprint to the lift before its 75-second timer expires. The HUD shows the player's three health points, score, level objectives, and collectible progress. Damage grants brief invulnerability.

Items award 100 points each; newly reached checkpoints award 250 points. Timers stop while paused and after winning. A run ends if health reaches zero or a countdown expires. Continuing to the next level carries health, score, and collected items forward. Restarting a level restores its starting score and inventory; selecting a level from the level-selection screen begins a fresh run.

Gameplay pauses automatically when the browser tab becomes hidden, so cave countdowns do not continue while you are away. Resume manually when you return.

## Controls

| Action | Keyboard | Touch screen |
| --- | --- | --- |
| Move | `A` / `←` left; `D` / `→` right | Hold the left/right buttons |
| Run | Hold `Shift` while moving | No dedicated touch run button |
| Jump | `W` / `↑` / `Space` | Tap **JUMP** |
| Fast-fall | `S` / `↓` | — |
| Collect / interact | `E` | Tap **USE** |
| Pause / resume | `Esc`, `P`, or **Pause Descent** | Tap **Pause Descent** |

On touch-sized screens the on-screen arrows are hold controls; **JUMP** and **USE** are tap controls. Gameplay prevents page scrolling while those controls are active.

## GitHub Pages deployment

The repository root is ready to serve as a static GitHub Pages site:

1. Keep `index.html`, `style.css`, `game.js`, and this README in the repository root.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the release branch (for example, `main`) and the `/(root)` folder, then save.
4. Wait for the Pages deployment to finish. Open the URL shown in Settings → Pages, usually `https://<owner>.github.io/<repository>/`.

`index.html` is the entry point. Its stylesheet and script references are relative (`style.css` and `game.js`), so they also work when Pages hosts the repository beneath a project subpath. No workflow, server configuration, environment variables, or repository-history changes are needed.

## Compatibility and project contents

- `index.html` — accessible page structure, menu, HUD, canvas, and game screens.
- `style.css` — visual theme, responsive layouts, touch controls, animations, and reduced-motion rules.
- `game.js` — Canvas renderer, game loop, physics, levels, audio, input, and state management.

The game uses browser Canvas 2D, `requestAnimationFrame`, and standard DOM/CSS features available in current evergreen browsers. Web Audio is optional; if it is unsupported or unavailable, the game continues without sound. The project was smoke-tested in Chromium; other browsers and physical mobile devices should be independently checked before a wider compatibility claim.
