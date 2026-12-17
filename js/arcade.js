/**
 * Ambient background matrix & interactive mini Cube Dash preview.
 */

export function initAmbientCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: -9999, y: -9999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(Math.floor((width * height) / 22000), 65);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.7,
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!reducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      const dxPtr = a.x - pointer.x;
      const dyPtr = a.y - pointer.y;
      const distPtr = Math.hypot(dxPtr, dyPtr);
      const glow = distPtr < 160 ? 0.55 : 0.22;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 211, 238, ${glow})`;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 130) * 0.14})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!reducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }, { passive: true });

  resize();
  drawFrame();
}

export function initMiniCubeDash({ canvasId, overlayId, startBtnId, toggleBtnId, scoreId, bestId }) {
  const canvas = document.getElementById(canvasId);
  const overlay = document.getElementById(overlayId);
  const startBtn = document.getElementById(startBtnId);
  const toggleBtn = document.getElementById(toggleBtnId);
  const scoreEl = document.getElementById(scoreId);
  const bestEl = document.getElementById(bestId);
  if (!canvas || !overlay || !startBtn || !scoreEl || !bestEl) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = H - 38;
  const BEST_KEY = "cube_dash_mini_best";

  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  bestEl.textContent = String(bestScore);

  let running = false;
  let gameOver = false;
  let score = 0;
  let speed = 4.4;
  let spawnTimer = 0;
  let spikes = [];
  let particles = [];
  let gridOffset = 0;

  const player = {
    x: 78,
    y: GROUND_Y - 26,
    size: 26,
    vy: 0,
    gravity: 0.68,
    jumpForce: -11.4,
    grounded: true,
    angle: 0,
  };

  function resetGame() {
    score = 0;
    speed = 4.4;
    spawnTimer = 35;
    spikes = [];
    particles = [];
    player.y = GROUND_Y - player.size;
    player.vy = 0;
    player.grounded = true;
    player.angle = 0;
    gameOver = false;
    scoreEl.textContent = "0";
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 4.5 - 1,
        vy: (Math.random() - 0.8) * 4.2,
        life: 1,
        color,
        size: Math.random() * 3.5 + 1.5,
      });
    }
  }

  function jump() {
    if (!running) return;
    if (gameOver) {
      resetGame();
      return;
    }
    if (player.grounded) {
      player.vy = player.jumpForce;
      player.grounded = false;
      spawnParticles(player.x + player.size / 2, GROUND_Y, "#22d3ee", 8);
    }
  }

  function startRun() {
    resetGame();
    running = true;
    overlay.classList.add("hidden");
    if (toggleBtn) toggleBtn.textContent = "Restart Mini Demo";
  }

  function drawScene() {
    // Background
    ctx.fillStyle = "#04060b";
    ctx.fillRect(0, 0, W, H);

    // Parallax neon floor grid
    ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = -gridOffset; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }

    // Ground glow line
    ctx.fillStyle = "#091020";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(W, GROUND_Y);
    ctx.stroke();

    // Spikes
    spikes.forEach((sp) => {
      ctx.fillStyle = "#f43f5e";
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(sp.x, GROUND_Y);
      ctx.lineTo(sp.x + sp.w / 2, GROUND_Y - sp.h);
      ctx.lineTo(sp.x + sp.w, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Particles
    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      ctx.globalAlpha = 1;
    });

    // Player Cube
    ctx.save();
    ctx.translate(player.x + player.size / 2, player.y + player.size / 2);
    ctx.rotate(player.angle);
    ctx.fillStyle = gameOver ? "#f43f5e" : "#22d3ee";
    ctx.shadowColor = gameOver ? "#f43f5e" : "#22d3ee";
    ctx.shadowBlur = 14;
    ctx.fillRect(-player.size / 2, -player.size / 2, player.size, player.size);
    ctx.strokeStyle = "#04060b";
    ctx.lineWidth = 2;
    ctx.strokeRect(-player.size / 4, -player.size / 4, player.size / 2, player.size / 2);
    ctx.restore();
    ctx.shadowBlur = 0;

    if (gameOver) {
      ctx.fillStyle = "rgba(4, 6, 11, 0.72)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 18px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRASHED — CLICK OR SPACE TO RETRY", W / 2, H / 2 - 4);
      ctx.fillStyle = "#22d3ee";
      ctx.font = "500 13px 'JetBrains Mono', monospace";
      ctx.fillText(`SCORE: ${score}`, W / 2, H / 2 + 20);
    }
  }

  function stepFrame() {
    if (running && !gameOver) {
      gridOffset = (gridOffset + speed * 0.7) % 32;
      speed = Math.min(8.2, speed + 0.0012);

      // Physics
      player.vy += player.gravity;
      player.y += player.vy;
      if (player.y >= GROUND_Y - player.size) {
        player.y = GROUND_Y - player.size;
        player.vy = 0;
        player.grounded = true;
        player.angle = Math.round(player.angle / (Math.PI / 2)) * (Math.PI / 2);
      } else {
        player.grounded = false;
        player.angle += 0.13;
      }

      // Spawn spikes
      spawnTimer -= 1;
      if (spawnTimer <= 0) {
        const doubleSpike = Math.random() > 0.72 && score > 3;
        spikes.push({ x: W + 20, w: 22, h: 26, passed: false });
        if (doubleSpike) {
          spikes.push({ x: W + 44, w: 22, h: 26, passed: false });
        }
        spawnTimer = Math.floor(48 + Math.random() * 44);
      }

      // Update spikes & collisions
      for (let i = spikes.length - 1; i >= 0; i -= 1) {
        const sp = spikes[i];
        sp.x -= speed;

        if (!sp.passed && sp.x + sp.w < player.x) {
          sp.passed = true;
          score += 1;
          scoreEl.textContent = String(score);
          if (score > bestScore) {
            bestScore = score;
            bestEl.textContent = String(bestScore);
            localStorage.setItem(BEST_KEY, String(bestScore));
          }
        }

        // Forgiving hitbox
        const pad = 5;
        const hitX = player.x + player.size - pad > sp.x + 4 && player.x + pad < sp.x + sp.w - 4;
        const hitY = player.y + player.size - pad > GROUND_Y - sp.h + 5;
        if (hitX && hitY) {
          gameOver = true;
          spawnParticles(player.x + player.size / 2, player.y + player.size / 2, "#f43f5e", 16);
        }

        if (sp.x + sp.w < -20) {
          spikes.splice(i, 1);
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= 0.04;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    drawScene();
    requestAnimationFrame(stepFrame);
  }

  startBtn.addEventListener("click", startRun);
  if (toggleBtn) toggleBtn.addEventListener("click", startRun);

  canvas.addEventListener("pointerdown", () => {
    if (!running) {
      startRun();
    } else {
      jump();
    }
  });

  window.addEventListener("keydown", (e) => {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
    if (e.code === "Space" && running) {
      e.preventDefault();
      jump();
    }
  });

  drawScene();
  requestAnimationFrame(stepFrame);
}
