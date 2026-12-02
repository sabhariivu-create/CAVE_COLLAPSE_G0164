# CAVE COLLAPSE

**Game ID:** G0164  
**Phase:** 11 — Level 2: Final Collapse

CAVE COLLAPSE is a 2D HTML5 survival game project built with HTML5 Canvas, CSS3, and vanilla JavaScript. Level 1, **Cave Escape**, is an easy cave level with branching platforms, safe zones, environmental hazards, checkpoint beacons, and a visible exit. Find the Torch, Rope, and Pickaxe along the route; the exit stays locked until all three are in the field kit. Ceiling fractures warn before rocks fall onto selected ledges; impacts throw dust and debris, shake the cave, and can injure the explorer. Level 2, **Final Collapse**, is a harder blue-lit rift cave with narrow ledges, moving platforms, more floor hazards, faster rockfalls, and a final exit. Both levels use original Canvas graphics without external assets or game-engine dependencies.

## Project files

- `index.html` — accessible page structure, canvas, and startup/game screens
- `style.css` — responsive layout, visual styling, and reduced-motion support
- `game.js` — startup flow, canvas renderer, game state, input, and animation loop

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or network connection is required.

Select **Begin Descent** to start at the cave entrance. Collect the Torch near the start, the Rope on the raised route, and the Pickaxe near the exit approach by pressing **E** when close. The field-kit HUD tracks progress; repeated collection is prevented, and each pickup triggers a brief visual effect and an original Web Audio chime. Tools award 100 points each; newly secured checkpoints award 250 points. Reach the Level 1 exit with all three tools and press **E** to complete the level. Completion shows the score, checkpoints, and collected items. Select **Continue to Level 2** to load Final Collapse while keeping the score and field kit. Reach its final exit and press **E** to see the final-completion screen. A mid-run return to the title preserves score and progress.

Move with **A/D** or the **left/right arrow keys**, run with **Shift**, jump with **W**, **Up**, or **Space**, and fast-fall with **S** or **Down**. Press **E** near tools to collect them, at an unlocked exit to leave, or near the glowing crystal and wall torch to inspect them in Level 1. In Final Collapse, time jumps across the moving platforms and avoid the floor hazards and falling rocks. Watch for glowing rockfall markers and move away before the warning ends. The health meter shows three hits; damage grants brief invulnerability and animates the health display. Losing all health ends the run. Restarting Level 1 resets the run; restarting Level 2 restores health at the latest checkpoint while retaining the score and field kit. Avoid the sharp floor rocks. Press **P** or select **Pause Descent** to pause and resume. Press **Escape** or select **Return to Title** to go back to the startup screen.
