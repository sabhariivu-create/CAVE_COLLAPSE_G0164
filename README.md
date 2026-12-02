# CAVE COLLAPSE

**Game ID:** G0164  
**Phase:** 15 — Main Menu and Game Interface

CAVE COLLAPSE is a 2D HTML5 survival game project built with HTML5 Canvas, CSS3, and vanilla JavaScript. The dark cave-themed menu provides Play Game, Instructions, Controls, and a sound-effects toggle. Level 1, **Cave Escape**, is an easy cave level with branching platforms, hazards, checkpoints, and a visible exit. Find the Torch, Rope, and Pickaxe; the exit stays locked until all three are in the field kit. Level 2, **Final Collapse**, is a harder blue-lit rift cave with narrow and moving platforms, timed collapsing ledges, rolling boulders, floor hazards, frequent rockfalls, and five survival items: a Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. Survive its 90-second countdown, heed the timer warnings and cave hazards, and collect all five items before the final exit unlocks. Both levels use original Canvas graphics without external assets or game-engine dependencies.

## Project files

- `index.html` — accessible page structure, canvas, and startup/game screens
- `style.css` — responsive layout, visual styling, and reduced-motion support
- `game.js` — startup flow, canvas renderer, game state, input, and animation loop

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or network connection is required.

Select **Play Game** to start at the cave entrance. Use **Instructions** and **Controls** from the menu for objectives and key bindings. **Sound Effects** toggles pickup and timer-warning audio and remains available during the run. Collect the Torch, Rope, and Pickaxe in Level 1 by pressing **E** when close. The field-kit HUD tracks progress; repeated collection is prevented, and pickups trigger a brief visual effect and an original Web Audio chime. Tools and Level 2 survival items award 100 points each; newly secured checkpoints award 250 points. Complete Level 1 to continue to Final Collapse while keeping the score and field kit. In Level 2, collect the Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. The HUD shows progress out of five; only after collecting them all can you press **E** at the final exit. A mid-run return to the title preserves score and progress.

Move with **A/D** or the **left/right arrow keys**, run with **Shift**, jump with **W**, **Up**, or **Space**, and fast-fall with **S** or **Down**. Press **E** near Level 1 tools or Level 2 survival items to collect them, and at an unlocked exit to leave. In Final Collapse, the 90-second timer pauses with gameplay and resumes when you do; its HUD flashes and sounds warnings below 30 seconds and intensifies below 10. Run out of time or lose all health and the run ends. Time jumps across the moving platforms, leave unstable ledges before their warnings expire, and avoid the telegraphed rolling boulders, floor hazards, and faster rockfalls. Restarting Level 1 resets the run; restarting Level 2 restores health at the latest checkpoint and resets its timer while retaining the score and collected inventory. Press **P** or select **Pause Descent** to pause and resume. Press **Escape** or select **Return to Title** to go back to the startup screen.
