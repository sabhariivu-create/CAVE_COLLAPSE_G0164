(() => {
  "use strict";

  const BOOT_STEPS = [
    { progress: 34, label: "Mapping the entrance", note: "Carving out the world..." },
    { progress: 68, label: "Lighting the way", note: "Waking the lantern..." },
    { progress: 100, label: "Ready to descend", note: "All systems are online." }
  ];

  class CaveRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.context = canvas.getContext("2d");
      this.width = 0;
      this.height = 0;
      this.pixelRatio = 1;
      this.motes = [];

      if (!this.context) {
        throw new Error("This browser could not create a 2D canvas context.");
      }
    }

    resize() {
      const bounds = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, bounds.width);
      this.height = Math.max(1, bounds.height);
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.pixelRatio);
      this.canvas.height = Math.round(this.height * this.pixelRatio);
      this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
      this.motes = Array.from({ length: Math.max(18, Math.round(this.width / 13)) }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.78,
        radius: 0.7 + Math.random() * 1.6,
        drift: 3 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2
      }));
    }

    draw(state) {
      const ctx = this.context;
      const w = this.width;
      const h = this.height;
      if (!w || !h) return;

      const elapsed = state.elapsed;
      ctx.clearRect(0, 0, w, h);

      const atmosphere = ctx.createLinearGradient(0, 0, w, h);
      atmosphere.addColorStop(0, "#26342b");
      atmosphere.addColorStop(0.48, "#28352a");
      atmosphere.addColorStop(1, "#101713");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.59, h * 0.43, 2, w * 0.59, h * 0.43, Math.max(w, h) * 0.62);
      glow.addColorStop(0, "rgba(190, 207, 129, 0.19)");
      glow.addColorStop(0.5, "rgba(111, 143, 88, 0.08)");
      glow.addColorStop(1, "rgba(8, 12, 9, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      this.drawCaveWalls(ctx, w, h);
      this.drawFloor(ctx, w, h);
      this.drawExplorer(ctx, w, h, state.player, elapsed);
      this.drawMotes(ctx, elapsed);
    }

    drawCaveWalls(ctx, w, h) {
      ctx.fillStyle = "#111713";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.38, 0);
      ctx.bezierCurveTo(w * 0.32, h * 0.08, w * 0.38, h * 0.14, w * 0.31, h * 0.24);
      ctx.bezierCurveTo(w * 0.25, h * 0.34, w * 0.36, h * 0.37, w * 0.28, h * 0.51);
      ctx.bezierCurveTo(w * 0.23, h * 0.63, w * 0.31, h * 0.7, w * 0.23, h * 0.82);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.68, 0);
      ctx.bezierCurveTo(w * 0.72, h * 0.1, w * 0.65, h * 0.2, w * 0.72, h * 0.32);
      ctx.bezierCurveTo(w * 0.78, h * 0.43, w * 0.68, h * 0.52, w * 0.76, h * 0.66);
      ctx.bezierCurveTo(w * 0.81, h * 0.76, w * 0.73, h * 0.83, w * 0.79, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      const ceiling = ctx.createLinearGradient(0, 0, 0, h * 0.32);
      ceiling.addColorStop(0, "#111713");
      ceiling.addColorStop(1, "rgba(17, 23, 19, 0)");
      ctx.fillStyle = ceiling;
      ctx.fillRect(w * 0.26, 0, w * 0.54, h * 0.36);

      ctx.strokeStyle = "rgba(167, 187, 124, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.25);
      ctx.lineTo(w * 0.19, h * 0.31);
      ctx.lineTo(w * 0.17, h * 0.38);
      ctx.moveTo(w * 0.85, h * 0.2);
      ctx.lineTo(w * 0.81, h * 0.28);
      ctx.lineTo(w * 0.84, h * 0.35);
      ctx.stroke();
    }

    drawFloor(ctx, w, h) {
      const floorY = h * 0.79;
      const floor = ctx.createLinearGradient(0, floorY, 0, h);
      floor.addColorStop(0, "#202820");
      floor.addColorStop(1, "#111713");
      ctx.fillStyle = floor;
      ctx.beginPath();
      ctx.moveTo(0, floorY + h * 0.06);
      ctx.bezierCurveTo(w * 0.25, floorY - h * 0.04, w * 0.35, floorY + h * 0.04, w * 0.52, floorY);
      ctx.bezierCurveTo(w * 0.7, floorY - h * 0.02, w * 0.82, floorY + h * 0.05, w, floorY - h * 0.01);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(8, 12, 9, 0.48)";
      [[0.08, 0.87, 0.12], [0.26, 0.92, 0.08], [0.78, 0.88, 0.14], [0.94, 0.93, 0.1]].forEach(([x, y, size]) => {
        ctx.beginPath();
        ctx.ellipse(w * x, h * y, w * size, h * size * 0.31, 0, Math.PI, 0);
        ctx.fill();
      });

      ctx.strokeStyle = "rgba(161, 181, 121, 0.12)";
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.87);
      ctx.lineTo(w * 0.45, h * 0.85);
      ctx.moveTo(w * 0.6, h * 0.9);
      ctx.lineTo(w * 0.69, h * 0.88);
      ctx.stroke();
    }

    drawExplorer(ctx, w, h, player, elapsed) {
      const x = w * player.x;
      const y = h * player.y;
      const scale = Math.min(w / 900, h / 560, 1.15);
      const bob = player.moving ? Math.sin(elapsed * 12) * 2 * scale : 0;
      const beam = ctx.createRadialGradient(x, y - 40 * scale, 0, x, y - 40 * scale, h * 0.48);
      beam.addColorStop(0, "rgba(213, 237, 150, 0.18)");
      beam.addColorStop(1, "rgba(213, 237, 150, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x, y - 40 * scale);
      ctx.lineTo(x - w * 0.31, h * 0.25);
      ctx.lineTo(x + w * 0.33, h * 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = "#0e130f";
      ctx.beginPath();
      ctx.ellipse(0, 3 + bob, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-17, 23 + bob);
      ctx.quadraticCurveTo(0, 11 + bob, 17, 23 + bob);
      ctx.lineTo(21, 65 + bob);
      ctx.lineTo(11, 68 + bob);
      ctx.lineTo(8, 43 + bob);
      ctx.lineTo(5, 76 + bob);
      ctx.lineTo(-7, 76 + bob);
      ctx.lineTo(-9, 44 + bob);
      ctx.lineTo(-14, 68 + bob);
      ctx.lineTo(-24, 65 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d3f36b";
      ctx.beginPath();
      ctx.arc(5, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawMotes(ctx, elapsed) {
      this.motes.forEach((mote) => {
        const driftedX = (mote.x + Math.sin(elapsed * 0.35 + mote.phase) * mote.drift + this.width) % this.width;
        const alpha = 0.18 + (Math.sin(elapsed * 1.2 + mote.phase) + 1) * 0.16;
        ctx.fillStyle = `rgba(218, 237, 171, ${alpha})`;
        ctx.beginPath();
        ctx.arc(driftedX, mote.y + Math.cos(elapsed * 0.24 + mote.phase) * 5, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.startupScreen = document.getElementById("startup-screen");
      this.gameScreen = document.getElementById("game-screen");
      this.loadingBlock = document.getElementById("loading-block");
      this.loadingProgress = document.getElementById("loading-progress");
      this.progressFill = document.getElementById("progress-fill");
      this.loadingPercent = document.getElementById("loading-percent");
      this.loadingLabel = document.getElementById("loading-label");
      this.loadingNote = document.getElementById("loading-note");
      this.beginButton = document.getElementById("begin-button");
      this.pauseButton = document.getElementById("pause-button");
      this.returnButton = document.getElementById("return-button");
      this.gameHeading = document.getElementById("game-heading");
      this.gameMessage = document.getElementById("game-message");
      this.errorMessage = document.getElementById("error-message");
      this.renderer = new CaveRenderer(this.canvas);
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.state = {
        mode: "title",
        elapsed: 0,
        player: { x: 0.57, y: 0.75, moving: false },
        input: { keys: new Set() }
      };
      this.frameHandle = null;
      this.lastFrameTime = 0;

      this.handleResize = this.handleResize.bind(this);
      this.handleFrame = this.handleFrame.bind(this);
      this.handleStart = this.handleStart.bind(this);
      this.handlePause = this.handlePause.bind(this);
      this.handleReturn = this.handleReturn.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.clearInput = this.clearInput.bind(this);
    }

    initialize() {
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("blur", this.clearInput);

      BOOT_STEPS.forEach((step, index) => {
        window.setTimeout(() => {
          if (index === 0) this.handleResize();
          if (index === 1) {
            this.beginButton.addEventListener("click", this.handleStart);
            this.pauseButton.addEventListener("click", this.handlePause);
            this.returnButton.addEventListener("click", this.handleReturn);
          }
          if (index === BOOT_STEPS.length - 1) {
            this.loadingBlock.hidden = true;
            this.beginButton.hidden = false;
            this.startLoop();
          }
          this.setProgress(step.progress, step.label, step.note);
        }, 320 * (index + 1));
      });
    }

    setProgress(value, label, note) {
      this.progressFill.style.width = `${value}%`;
      this.loadingProgress.setAttribute("aria-valuenow", String(value));
      this.loadingPercent.textContent = `${value}%`;
      this.loadingLabel.textContent = label;
      this.loadingNote.textContent = note;
    }

    startLoop() {
      if (this.frameHandle !== null) return;
      this.lastFrameTime = 0;
      this.frameHandle = window.requestAnimationFrame(this.handleFrame);
    }

    handleFrame(timestamp) {
      this.frameHandle = null;
      if (this.state.mode === "paused") return;

      const delta = this.lastFrameTime ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05) : 0;
      this.lastFrameTime = timestamp;
      this.update(delta);
      this.render();
      this.frameHandle = window.requestAnimationFrame(this.handleFrame);
    }

    update(delta) {
      if (!this.reducedMotion) this.state.elapsed += delta;
      if (this.state.mode !== "playing") return;

      const keys = this.state.input.keys;
      let horizontal = Number(keys.has("arrowright") || keys.has("d")) -
        Number(keys.has("arrowleft") || keys.has("a"));
      let vertical = Number(keys.has("arrowdown") || keys.has("s")) -
        Number(keys.has("arrowup") || keys.has("w"));
      const magnitude = Math.hypot(horizontal, vertical);
      this.state.player.moving = magnitude > 0;

      if (magnitude > 0) {
        horizontal /= magnitude;
        vertical /= magnitude;
        const speed = 0.32 * delta;
        this.state.player.x = Math.max(0.34, Math.min(0.72, this.state.player.x + horizontal * speed));
        this.state.player.y = Math.max(0.48, Math.min(0.78, this.state.player.y + vertical * speed));
      }
    }

    render() {
      this.renderer.draw(this.state);
    }

    handleResize() {
      this.renderer.resize();
      this.render();
    }

    handleStart() {
      this.state.mode = "playing";
      this.state.elapsed = 0;
      this.state.player = { x: 0.57, y: 0.75, moving: false };
      this.clearInput();
      this.startupScreen.hidden = true;
      this.gameScreen.hidden = false;
      this.canvas.setAttribute("aria-label", "Cave Collapse world initialized at the cave entrance");
      this.updateGamePanel();
      this.render();
      this.startLoop();
      this.pauseButton.focus();
    }

    handlePause() {
      if (this.state.mode === "playing") {
        this.state.mode = "paused";
        this.clearInput();
        this.stopLoop();
      } else if (this.state.mode === "paused") {
        this.state.mode = "playing";
        this.startLoop();
      } else {
        return;
      }

      this.updateGamePanel();
      this.render();
      this.pauseButton.focus();
    }

    updateGamePanel() {
      const paused = this.state.mode === "paused";
      this.gameHeading.textContent = paused ? "Descent paused." : "The descent begins here.";
      this.gameMessage.textContent = paused
        ? "Take a breath. Resume when you are ready."
        : "Move with WASD or the arrow keys. Press P or Space to pause.";
      this.pauseButton.textContent = paused ? "RESUME DESCENT" : "PAUSE DESCENT";
    }

    handleReturn() {
      this.state.mode = "title";
      this.clearInput();
      this.stopLoop();
      this.gameScreen.hidden = true;
      this.startupScreen.hidden = false;
      this.beginButton.focus();
      this.startLoop();
    }

    stopLoop() {
      if (this.frameHandle === null) return;
      window.cancelAnimationFrame(this.frameHandle);
      this.frameHandle = null;
      this.lastFrameTime = 0;
    }

    handleKeyDown(event) {
      const key = event.key.toLowerCase();
      const movementKeys = ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"];

      if (this.state.mode === "playing" && movementKeys.includes(key)) {
        event.preventDefault();
        this.state.input.keys.add(key);
        return;
      }

      if (
        this.state.mode !== "title" &&
        !event.repeat &&
        (key === "p" || event.code === "Space")
      ) {
        event.preventDefault();
        this.handlePause();
      } else if (key === "escape" && this.state.mode !== "title") {
        this.handleReturn();
      }
    }

    handleKeyUp(event) {
      this.state.input.keys.delete(event.key.toLowerCase());
    }

    clearInput() {
      this.state.input.keys.clear();
      this.state.player.moving = false;
    }

    showError(error) {
      console.error("CAVE COLLAPSE initialization failed:", error);
      this.loadingBlock.hidden = true;
      this.beginButton.hidden = true;
      this.errorMessage.textContent = `Unable to initialize the game: ${error.message}`;
      this.errorMessage.hidden = false;
    }
  }

  function boot() {
    try {
      const game = new Game();
      game.initialize();
    } catch (error) {
      const loadingNote = document.getElementById("loading-note");
      const loadingBlock = document.getElementById("loading-block");
      const errorMessage = document.getElementById("error-message");
      loadingBlock.hidden = true;
      errorMessage.textContent = `Unable to initialize the game: ${error.message}`;
      errorMessage.hidden = false;
      console.error("CAVE COLLAPSE initialization failed:", error);
      loadingNote.textContent = "Initialization failed.";
    }
  }

  document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
