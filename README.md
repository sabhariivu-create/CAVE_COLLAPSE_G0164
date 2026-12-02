# CAVE COLLAPSE

**Game ID:** G0164  
**Phase:** 18 — Game States and Restart System

CAVE COLLAPSE is a responsive 2D HTML5 survival game built with HTML5 Canvas, CSS3, and vanilla JavaScript. Canvas dimensions and pixel density adapt to the game frame, including orientation changes. Phone and tablet layouts provide touch movement, jump, and interaction controls with a compact HUD; desktop keyboard controls remain available. The dark cave-themed menu provides Play Game, Instructions, Controls, a sound-effects toggle, and a volume slider. Gameplay audio is synthesized with the Web Audio API: generated cave ambience, footsteps, jumps, pickups, falling rocks and impacts, damage, timer warnings, victory, and Game Over cues. Audio runs only during active play, pauses with the game, and can be muted or adjusted; gameplay remains available if Web Audio is unsupported. Cave crystals, torches, the explorer's lamp, dust, collapse impacts, damage feedback, and camera shake use original Canvas effects without external assets or game-engine dependencies.

Level 1, **Cave Escape**, is an easy cave level with branching platforms, hazards, checkpoints, and a visible exit. Find the Torch, Rope, and Pickaxe; the exit stays locked until all three are in the field kit. Level 2, **Final Collapse**, is a harder blue-lit rift cave with narrow and moving platforms, timed collapsing ledges, rolling boulders, floor hazards, frequent rockfalls, and five survival items: a Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. Survive its 90-second countdown, heed the timer warnings and cave hazards, and collect all five items before the final exit unlocks.

## Project files

- `index.html` — accessible page structure, canvas, and startup/game screens
- `style.css` — responsive layout, visual styling, and reduced-motion support
- `game.js` — startup flow, canvas renderer, game state, input, and animation loop

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or network connection is required.

Select **Play Game** to start at the cave entrance. Use **Instructions** and **Controls** from the menu for objectives and key bindings. **Sound Effects** toggles all generated audio; adjust the volume slider in Sound Settings. Ambience plays during active gameplay and stops while paused or between screens. Collect the Torch, Rope, and Pickaxe in Level 1 by pressing **E** when close. The field-kit HUD tracks progress; repeated collection is prevented, and pickups trigger a brief visual effect and an original Web Audio chime. Tools and Level 2 survival items award 100 points each; newly secured checkpoints award 250 points. Complete Level 1 to continue to Final Collapse while keeping the score and field kit. In Level 2, collect the Field Medkit, Air Filter, Emergency Flare, Crystal Cell, and Signal Beacon. The HUD shows progress out of five; only after collecting them all can you press **E** at the final exit. Level 1 completion offers **Continue to Level 2**; escaping Level 2 shows the final **Victory** screen.

Move with **A/D** or the **left/right arrow keys**, run with **Shift**, jump with **W**, **Up**, or **Space**, and fast-fall with **S** or **Down**. On touch-sized screens, hold the on-screen arrows to move and tap **JUMP** or **USE** to jump or interact. The touch controls support multi-touch and do not scroll the page during gameplay. Press **E** near Level 1 tools or Level 2 survival items to collect them, and at an unlocked exit to leave. In Final Collapse, the 90-second timer pauses with gameplay and resumes when you do; its HUD flashes and sounds warnings below 30 seconds and intensifies below 10. Run out of time or lose all health and the run ends. Time jumps across the moving platforms, leave unstable ledges before their warnings expire, and avoid the telegraphed rolling boulders, floor hazards, and faster rockfalls. Pause to access **Restart Level**; restarting Level 1 resets the run, while restarting Level 2 returns to its entrance and clears that level's item pickups while retaining the score and tools carried from Level 1. Returning to the main menu preserves an in-progress run. Press **P** or select **Pause Descent** to pause and resume. Select **Return to Main Menu** to go back to the menu.
