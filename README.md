# CAVE COLLAPSE

**Game ID:** G0164  
**Phase:** 12 — Level 2 Survival Items

CAVE COLLAPSE is a 2D HTML5 survival game project built with HTML5 Canvas, CSS3, and vanilla JavaScript. Level 1, **Cave Escape**, is an easy cave level with branching platforms, hazards, checkpoints, and a visible exit. Find the Torch, Rope, and Pickaxe; the exit stays locked until all three are in the field kit. Level 2, **Final Collapse**, is a harder blue-lit rift cave with narrow ledges, moving platforms, floor hazards, faster rockfalls, and five survival items: a Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. Collect all five before the final exit unlocks. Both levels use original Canvas graphics without external assets or game-engine dependencies.

## Project files

- `index.html` — accessible page structure, canvas, and startup/game screens
- `style.css` — responsive layout, visual styling, and reduced-motion support
- `game.js` — startup flow, canvas renderer, game state, input, and animation loop

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or network connection is required.

Select **Begin Descent** to start at the cave entrance. Collect the Torch, Rope, and Pickaxe in Level 1 by pressing **E** when close. The field-kit HUD tracks progress; repeated collection is prevented, and pickups trigger a brief visual effect and an original Web Audio chime. Tools and Level 2 survival items award 100 points each; newly secured checkpoints award 250 points. Complete Level 1 to continue to Final Collapse while keeping the score and field kit. In Level 2, collect the Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. The HUD shows progress out of five; only after collecting them all can you press **E** at the final exit. A mid-run return to the title preserves score and progress.

Move with **A/D** or the **left/right arrow keys**, run with **Shift**, jump with **W**, **Up**, or **Space**, and fast-fall with **S** or **Down**. Press **E** near Level 1 tools or Level 2 survival items to collect them, and at an unlocked exit to leave. In Final Collapse, time jumps across the moving platforms and avoid the floor hazards and falling rocks. Watch for glowing rockfall markers and move away before the warning ends. The health meter shows three hits; damage grants brief invulnerability. Losing all health ends the run. Restarting Level 1 resets the run; restarting Level 2 restores health at the latest checkpoint while retaining the score and collected inventory. Press **P** or select **Pause Descent** to pause and resume. Press **Escape** or select **Return to Title** to go back to the startup screen.
