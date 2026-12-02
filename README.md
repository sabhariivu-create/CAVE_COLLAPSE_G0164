# CAVE COLLAPSE

**Game ID:** G0164  
**Phase:** 07 — Collectible Survival Tools

CAVE COLLAPSE is a 2D HTML5 survival game project built with HTML5 Canvas, CSS3, and vanilla JavaScript. Level 1, **Cave Escape**, is an easy, single-screen cave level with branching platforms, safe zones, environmental hazards, checkpoint beacons, and a visible exit. Find the Torch, Rope, and Pickaxe along the route; the exit stays locked until all three are in the field kit. The original cave environment features layered rock formations, glowing crystals and torches, drifting fog, floating dust, and an animated explorer without external assets or game-engine dependencies.

## Project files

- `index.html` — accessible page structure, canvas, and startup/game screens
- `style.css` — responsive layout, visual styling, and reduced-motion support
- `game.js` — startup flow, canvas renderer, game state, input, and animation loop

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or network connection is required.

Select **Begin Descent** to start at the cave entrance. Collect the Torch near the start, the Rope on the raised route, and the Pickaxe near the exit approach by pressing **E** when close. The field-kit HUD tracks progress; repeated collection is prevented, and each pickup triggers a brief visual effect and an original Web Audio chime. Reach the glowing checkpoints and proceed to the exit after collecting all tools. Move with **A/D** or the **left/right arrow keys**, run with **Shift**, jump with **W**, **Up**, or **Space**, and fast-fall with **S** or **Down**. Press **E** near the glowing crystal or wall torch to inspect it. Avoid the sharp floor rocks. Press **P** or select **Pause Descent** to pause and resume. Press **Escape** or select **Return to Title** to go back to the startup screen.
