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
      this.stalactites = [
        [0.08, 0.075, 0.2], [0.2, 0.052, 0.13], [0.34, 0.04, 0.1],
        [0.47, 0.065, 0.16], [0.61, 0.045, 0.11], [0.9, 0.08, 0.21]
      ];
      this.stalagmites = [
        [0.08, 0.1, 0.16], [0.29, 0.06, 0.1], [0.73, 0.075, 0.13], [0.94, 0.11, 0.18]
      ];
      this.torches = [
        [0.54, 0.47, 0.9, 0.2], [0.78, 0.54, 1, 2.4]
      ];
      this.crystals = [
        [0.17, 0.82, 0.08], [0.83, 0.81, 0.1], [0.72, 0.75, 0.055]
      ];
      this.rockMarks = [
        [0.04, 0.12, 0.012, 0.14], [0.13, 0.2, 0.008, 0.11],
        [0.07, 0.3, 0.01, 0.12], [0.18, 0.4, 0.007, 0.16],
        [0.035, 0.53, 0.011, 0.12], [0.14, 0.63, 0.009, 0.15],
        [0.08, 0.75, 0.012, 0.11], [0.19, 0.72, 0.006, 0.16]
      ];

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
        y: Math.random() * this.height * 0.9,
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

      const atmosphere = ctx.createLinearGradient(0, 0, w * 0.75, h);
      atmosphere.addColorStop(0, "#1a251e");
      atmosphere.addColorStop(0.44, "#29372c");
      atmosphere.addColorStop(1, "#101612");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.59, h * 0.43, 2, w * 0.59, h * 0.43, Math.max(w, h) * 0.62);
      glow.addColorStop(0, "rgba(190, 207, 129, 0.19)");
      glow.addColorStop(0.5, "rgba(111, 143, 88, 0.08)");
      glow.addColorStop(1, "rgba(8, 12, 9, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      this.drawDepthLayers(ctx, w, h);
      this.drawCaveWalls(ctx, w, h);
      this.drawStalactites(ctx, w, h);
      this.drawTorchGlow(ctx, w, h, elapsed);
      this.drawPlatforms(ctx, w, h);
      this.drawFloor(ctx, w, h);
      this.drawStalagmites(ctx, w, h);
      this.drawCrystals(ctx, w, h, elapsed);
      this.drawTorches(ctx, w, h, elapsed);
      this.drawExplorer(ctx, w, h, state.player, elapsed);
      this.drawFog(ctx, w, h, elapsed);
      this.drawMotes(ctx, elapsed);
    }

    drawDepthLayers(ctx, w, h) {
      const distantGlow = ctx.createRadialGradient(w * 0.55, h * 0.51, 0, w * 0.55, h * 0.51, w * 0.38);
      distantGlow.addColorStop(0, "rgba(145, 169, 112, 0.14)");
      distantGlow.addColorStop(1, "rgba(20, 29, 22, 0)");
      ctx.fillStyle = distantGlow;
      ctx.fillRect(w * 0.18, h * 0.18, w * 0.7, h * 0.58);

      ctx.fillStyle = "rgba(14, 21, 17, 0.48)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      ctx.lineTo(w * 0.12, h * 0.57);
      ctx.lineTo(w * 0.21, h * 0.63);
      ctx.lineTo(w * 0.33, h * 0.55);
      ctx.lineTo(w * 0.45, h * 0.64);
      ctx.lineTo(w * 0.57, h * 0.56);
      ctx.lineTo(w * 0.68, h * 0.62);
      ctx.lineTo(w * 0.81, h * 0.54);
      ctx.lineTo(w, h * 0.65);
      ctx.lineTo(w, h * 0.82);
      ctx.lineTo(0, h * 0.82);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(38, 49, 39, 0.42)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.73);
      ctx.lineTo(w * 0.16, h * 0.66);
      ctx.lineTo(w * 0.28, h * 0.71);
      ctx.lineTo(w * 0.4, h * 0.63);
      ctx.lineTo(w * 0.55, h * 0.72);
      ctx.lineTo(w * 0.7, h * 0.64);
      ctx.lineTo(w * 0.86, h * 0.71);
      ctx.lineTo(w, h * 0.64);
      ctx.lineTo(w, h * 0.86);
      ctx.lineTo(0, h * 0.86);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(129, 148, 112, 0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.68);
      ctx.lineTo(w * 0.16, h * 0.64);
      ctx.lineTo(w * 0.22, h * 0.67);
      ctx.moveTo(w * 0.72, h * 0.68);
      ctx.lineTo(w * 0.82, h * 0.63);
      ctx.lineTo(w * 0.91, h * 0.68);
      ctx.stroke();
    }

    drawCaveWalls(ctx, w, h) {
      const leftWall = ctx.createLinearGradient(0, 0, w * 0.34, h * 0.45);
      leftWall.addColorStop(0, "#101511");
      leftWall.addColorStop(0.58, "#1a221b");
      leftWall.addColorStop(1, "#111812");
      ctx.fillStyle = leftWall;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.38, 0);
      ctx.bezierCurveTo(w * 0.32, h * 0.08, w * 0.38, h * 0.14, w * 0.31, h * 0.24);
      ctx.bezierCurveTo(w * 0.25, h * 0.34, w * 0.36, h * 0.37, w * 0.28, h * 0.51);
      ctx.bezierCurveTo(w * 0.23, h * 0.63, w * 0.31, h * 0.7, w * 0.23, h * 0.82);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      const rightWall = ctx.createLinearGradient(w, 0, w * 0.68, h * 0.5);
      rightWall.addColorStop(0, "#101511");
      rightWall.addColorStop(0.6, "#1b231c");
      rightWall.addColorStop(1, "#111812");
      ctx.fillStyle = rightWall;
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.68, 0);
      ctx.bezierCurveTo(w * 0.72, h * 0.1, w * 0.65, h * 0.2, w * 0.72, h * 0.32);
      ctx.bezierCurveTo(w * 0.78, h * 0.43, w * 0.68, h * 0.52, w * 0.76, h * 0.66);
      ctx.bezierCurveTo(w * 0.81, h * 0.76, w * 0.73, h * 0.83, w * 0.79, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(89, 105, 78, 0.13)";
      [
        [[0.02, 0.1], [0.25, 0.04], [0.3, 0.12], [0.14, 0.19]],
        [[0.01, 0.36], [0.24, 0.27], [0.28, 0.36], [0.12, 0.45]],
        [[0.02, 0.62], [0.22, 0.53], [0.26, 0.63], [0.1, 0.71]],
        [[0.98, 0.16], [0.76, 0.08], [0.71, 0.18], [0.88, 0.24]],
        [[0.99, 0.45], [0.78, 0.36], [0.74, 0.47], [0.9, 0.54]],
        [[0.98, 0.72], [0.8, 0.62], [0.76, 0.72], [0.91, 0.8]]
      ].forEach((facet) => {
        ctx.beginPath();
        ctx.moveTo(w * facet[0][0], h * facet[0][1]);
        facet.slice(1).forEach(([x, y]) => ctx.lineTo(w * x, h * y));
        ctx.closePath();
        ctx.fill();
      });

      this.rockMarks.forEach(([x, y, size, alpha]) => {
        [x, 1 - x].forEach((sideX) => {
          const centerX = w * sideX;
          const centerY = h * y;
          const radius = w * size;
          ctx.fillStyle = `rgba(125, 143, 108, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(centerX - radius, centerY - radius * 0.12);
          ctx.lineTo(centerX - radius * 0.32, centerY - radius * 0.72);
          ctx.lineTo(centerX + radius * 0.86, centerY - radius * 0.25);
          ctx.lineTo(centerX + radius * 0.48, centerY + radius * 0.36);
          ctx.lineTo(centerX - radius * 0.44, centerY + radius * 0.58);
          ctx.closePath();
          ctx.fill();
        });
      });

      const ceiling = ctx.createLinearGradient(0, 0, 0, h * 0.32);
      ceiling.addColorStop(0, "rgba(9, 13, 10, 0.82)");
      ceiling.addColorStop(1, "rgba(17, 23, 19, 0)");
      ctx.fillStyle = ceiling;
      ctx.fillRect(w * 0.26, 0, w * 0.54, h * 0.36);

      ctx.strokeStyle = "rgba(167, 187, 124, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.25);
      ctx.lineTo(w * 0.19, h * 0.31);
      ctx.lineTo(w * 0.17, h * 0.38);
      ctx.lineTo(w * 0.21, h * 0.43);
      ctx.moveTo(w * 0.85, h * 0.2);
      ctx.lineTo(w * 0.81, h * 0.28);
      ctx.lineTo(w * 0.84, h * 0.35);
      ctx.lineTo(w * 0.8, h * 0.4);
      ctx.moveTo(w * 0.06, h * 0.52);
      ctx.lineTo(w * 0.12, h * 0.49);
      ctx.lineTo(w * 0.16, h * 0.54);
      ctx.stroke();

      ctx.strokeStyle = "rgba(115, 132, 102, 0.12)";
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.14);
      ctx.quadraticCurveTo(w * 0.17, h * 0.19, w * 0.27, h * 0.11);
      ctx.moveTo(w * 0.02, h * 0.76);
      ctx.quadraticCurveTo(w * 0.12, h * 0.69, w * 0.22, h * 0.75);
      ctx.moveTo(w * 0.98, h * 0.59);
      ctx.quadraticCurveTo(w * 0.86, h * 0.52, w * 0.75, h * 0.59);
      ctx.stroke();
    }

    drawStalactites(ctx, w, h) {
      this.stalactites.forEach(([x, width, length], index) => {
        const center = w * x;
        const baseY = h * (index % 2 === 0 ? 0.015 : 0.04);
        const tipY = baseY + h * length;
        const halfWidth = w * width * 0.5;
        const stone = ctx.createLinearGradient(center - halfWidth, 0, center + halfWidth, 0);
        stone.addColorStop(0, "#111713");
        stone.addColorStop(0.45, "#354034");
        stone.addColorStop(1, "#151b16");
        ctx.fillStyle = stone;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth, baseY);
        ctx.lineTo(center + halfWidth, baseY);
        ctx.lineTo(center + halfWidth * 0.65, baseY + (tipY - baseY) * 0.58);
        ctx.lineTo(center + halfWidth * 0.22, tipY - h * 0.018);
        ctx.lineTo(center, tipY);
        ctx.lineTo(center - halfWidth * 0.38, baseY + (tipY - baseY) * 0.63);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(169, 183, 142, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth * 0.62, baseY + h * 0.025);
        ctx.lineTo(center - halfWidth * 0.24, tipY - h * 0.025);
        ctx.stroke();
      });
    }

    drawTorchGlow(ctx, w, h, elapsed) {
      this.torches.forEach(([x, y, size, phase]) => {
        const flicker = 0.92 + Math.sin(elapsed * 8 + phase) * 0.08;
        const cx = w * x;
        const cy = h * y;
        const radius = h * 0.25 * size * flicker;
        const light = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
        light.addColorStop(0, "rgba(255, 190, 103, 0.24)");
        light.addColorStop(0.22, "rgba(225, 133, 66, 0.12)");
        light.addColorStop(1, "rgba(174, 98, 48, 0)");
        ctx.fillStyle = light;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      });
    }

    drawPlatforms(ctx, w, h) {
      const platforms = [
        [0.04, 0.69, 0.27, 0.055],
        [0.08, 0.59, 0.16, 0.035],
        [0.7, 0.7, 0.26, 0.06],
        [0.79, 0.6, 0.15, 0.04]
      ];

      platforms.forEach(([x, y, width, height], index) => {
        const left = w * x;
        const top = h * y;
        const span = w * width;
        const depth = h * height;
        const rock = ctx.createLinearGradient(0, top, 0, top + depth);
        rock.addColorStop(0, index % 2 === 0 ? "#485343" : "#374236");
        rock.addColorStop(0.22, "#303a30");
        rock.addColorStop(1, "#151c17");
        ctx.fillStyle = rock;
        ctx.beginPath();
        ctx.moveTo(left, top + depth * 0.28);
        ctx.lineTo(left + span * 0.18, top);
        ctx.lineTo(left + span * 0.76, top + depth * 0.08);
        ctx.lineTo(left + span, top + depth * 0.32);
        ctx.lineTo(left + span * 0.91, top + depth * 0.72);
        ctx.lineTo(left + span * 0.13, top + depth);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(179, 194, 146, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left + span * 0.18, top + 1);
        ctx.lineTo(left + span * 0.76, top + depth * 0.08);
        ctx.lineTo(left + span, top + depth * 0.32);
        ctx.moveTo(left + span * 0.48, top + depth * 0.4);
        ctx.lineTo(left + span * 0.4, top + depth * 0.78);
        ctx.stroke();
      });
    }

    drawFloor(ctx, w, h) {
      const floorY = h * 0.79;
      const floor = ctx.createLinearGradient(0, floorY, 0, h);
      floor.addColorStop(0, "#303a2e");
      floor.addColorStop(0.22, "#202a21");
      floor.addColorStop(1, "#101511");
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

      ctx.strokeStyle = "rgba(161, 181, 121, 0.2)";
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.87);
      ctx.lineTo(w * 0.4, h * 0.86);
      ctx.lineTo(w * 0.45, h * 0.85);
      ctx.moveTo(w * 0.6, h * 0.9);
      ctx.lineTo(w * 0.69, h * 0.88);
      ctx.moveTo(w * 0.81, h * 0.84);
      ctx.lineTo(w * 0.85, h * 0.86);
      ctx.stroke();
    }

    drawStalagmites(ctx, w, h) {
      this.stalagmites.forEach(([x, width, height], index) => {
        const center = w * x;
        const baseY = h * (0.93 + (index % 2) * 0.02);
        const tipY = baseY - h * height;
        const halfWidth = w * width * 0.5;
        const stone = ctx.createLinearGradient(center - halfWidth, tipY, center + halfWidth, baseY);
        stone.addColorStop(0, "#303c30");
        stone.addColorStop(0.52, "#4a5542");
        stone.addColorStop(1, "#151b16");
        ctx.fillStyle = stone;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth, baseY);
        ctx.lineTo(center - halfWidth * 0.52, tipY + h * 0.025);
        ctx.lineTo(center, tipY);
        ctx.lineTo(center + halfWidth * 0.4, tipY + h * 0.035);
        ctx.lineTo(center + halfWidth, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(184, 197, 149, 0.2)";
        ctx.beginPath();
        ctx.moveTo(center - halfWidth * 0.38, baseY - h * 0.02);
        ctx.lineTo(center - halfWidth * 0.14, tipY + h * 0.045);
        ctx.stroke();
      });
    }

    drawCrystals(ctx, w, h, elapsed) {
      this.crystals.forEach(([x, y, size], index) => {
        const cx = w * x;
        const baseY = h * y;
        const height = h * size;
        const glowRadius = height * 2.5;
        const pulse = 0.88 + Math.sin(elapsed * 2.2 + index) * 0.12;
        const glow = ctx.createRadialGradient(cx, baseY - height * 0.45, 0, cx, baseY - height * 0.45, glowRadius);
        glow.addColorStop(0, `rgba(173, 235, 137, ${0.22 * pulse})`);
        glow.addColorStop(0.38, "rgba(92, 176, 120, 0.1)");
        glow.addColorStop(1, "rgba(51, 117, 81, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(cx - glowRadius, baseY - glowRadius, glowRadius * 2, glowRadius * 2);

        const shards = [
          [-0.28, 0.34, 0.32, 0.74],
          [0.02, 0.08, 0.28, 0.83],
          [0.31, 0.29, 0.22, 0.7],
          [-0.04, 0.5, 0.19, 0.62]
        ];
        shards.forEach(([offset, top, width, heightFactor], shardIndex) => {
          const center = cx + h * offset * size;
          const shardHeight = height * heightFactor;
          const halfWidth = height * width * 0.22;
          const crystal = ctx.createLinearGradient(center - halfWidth, baseY, center + halfWidth, baseY - shardHeight);
          crystal.addColorStop(0, "#347b5a");
          crystal.addColorStop(0.46, shardIndex % 2 === 0 ? "#a4db91" : "#72c39b");
          crystal.addColorStop(1, "#d0f0a2");
          ctx.fillStyle = crystal;
          ctx.beginPath();
          ctx.moveTo(center - halfWidth, baseY);
          ctx.lineTo(center - halfWidth * 0.68, baseY - shardHeight * 0.76);
          ctx.lineTo(center, baseY - shardHeight);
          ctx.lineTo(center + halfWidth * 0.72, baseY - shardHeight * top);
          ctx.lineTo(center + halfWidth, baseY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(224, 255, 193, 0.58)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(center, baseY - shardHeight * 0.94);
          ctx.lineTo(center - halfWidth * 0.36, baseY - shardHeight * 0.12);
          ctx.stroke();
        });
      });
    }

    drawTorches(ctx, w, h, elapsed) {
      this.torches.forEach(([x, y, size, phase]) => {
        const cx = w * x;
        const cy = h * y;
        const scale = Math.max(0.65, h / 560) * size;
        const flicker = 0.9 + Math.sin(elapsed * 13 + phase) * 0.1;
        const flameHeight = h * 0.027 * flicker * size;

        ctx.strokeStyle = "#5f5137";
        ctx.lineWidth = Math.max(2, 4 * scale);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy + h * 0.045 * size);
        ctx.lineTo(cx, cy);
        ctx.moveTo(cx - w * 0.012, cy + h * 0.036 * size);
        ctx.lineTo(cx + w * 0.012, cy + h * 0.036 * size);
        ctx.stroke();
        ctx.lineCap = "butt";

        ctx.fillStyle = "#f4a64d";
        ctx.beginPath();
        ctx.moveTo(cx, cy - flameHeight);
        ctx.quadraticCurveTo(cx + flameHeight * 0.68 * flicker, cy - flameHeight * 0.38, cx + flameHeight * 0.25, cy);
        ctx.quadraticCurveTo(cx, cy + flameHeight * 0.18, cx - flameHeight * 0.24, cy);
        ctx.quadraticCurveTo(cx - flameHeight * 0.64, cy - flameHeight * 0.42, cx, cy - flameHeight);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 232, 161, 0.9)";
        ctx.beginPath();
        ctx.ellipse(cx, cy - flameHeight * 0.22, flameHeight * 0.16, flameHeight * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    drawFog(ctx, w, h, elapsed) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const haze = ctx.createLinearGradient(0, h * 0.57, 0, h * 0.94);
      haze.addColorStop(0, "rgba(164, 184, 150, 0)");
      haze.addColorStop(0.45, "rgba(164, 184, 150, 0.045)");
      haze.addColorStop(1, "rgba(120, 146, 127, 0.08)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.57, w, h * 0.37);

      [
        [0.3 + Math.sin(elapsed * 0.12) * 0.035, 0.75, 0.3, 0.11],
        [0.68 + Math.sin(elapsed * 0.1 + 1.7) * 0.04, 0.82, 0.34, 0.13],
        [0.48 + Math.sin(elapsed * 0.08 + 3) * 0.025, 0.68, 0.24, 0.08]
      ].forEach(([x, y, radiusX, radiusY], index) => {
        const cx = w * x;
        const cy = h * y;
        const radius = w * radiusX;
        const fog = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        fog.addColorStop(0, index === 1 ? "rgba(168, 193, 162, 0.075)" : "rgba(168, 193, 162, 0.055)");
        fog.addColorStop(1, "rgba(168, 193, 162, 0)");
        ctx.fillStyle = fog;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, h * radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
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
