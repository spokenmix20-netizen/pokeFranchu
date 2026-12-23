// ============================================================
// Renderizador Low-Poly 3D Estilo Nintendo 64 (Canvas 2D)
// 100% sin dependencias externas, con iluminación, niebla N64,
// cielo degradado, agua animada, partículas y entrenador 3D.
// ============================================================

const Engine3D = (() => {
  const LIGHT_DIR = (() => {
    const l = { x: -0.45, y: 0.78, z: -0.42 };
    const m = Math.hypot(l.x, l.y, l.z);
    return { x: l.x / m, y: l.y / m, z: l.z / m };
  })();

  let n64Mode = true; // true = look retro 64 bits ligeramente pixelado
  let width = 960;
  let height = 540;
  let fov = 560;

  // Color helpers
  function parseHex(hex) {
    const h = hex.replace("#", "");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeFogColor(hex, lightFactor, fogAmt, fogRgb) {
    const [r, g, b] = parseHex(hex);
    const lr = r * lightFactor;
    const lg = g * lightFactor;
    const lb = b * lightFactor;
    const fr = Math.round(lr + (fogRgb[0] - lr) * fogAmt);
    const fg = Math.round(lg + (fogRgb[1] - lg) * fogAmt);
    const fb = Math.round(lb + (fogRgb[2] - lb) * fogAmt);
    return `rgb(${fr},${fg},${fb})`;
  }

  function faceLight(ax, ay, az, bx, by, bz, cx, cy, cz) {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const dot = Math.abs(nx * LIGHT_DIR.x + ny * LIGHT_DIR.y + nz * LIGHT_DIR.z);
    return 0.56 + dot * 0.44;
  }

  function resize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const scale = n64Mode ? 0.62 : Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(320, Math.floor(rect.width * scale));
    height = Math.max(200, Math.floor(rect.height * scale));
    canvas.width = width;
    canvas.height = height;
    canvas.style.imageRendering = n64Mode ? "pixelated" : "auto";
    fov = Math.min(width, height) * 1.15;
  }

  function setN64Mode(enabled, canvas) {
    n64Mode = enabled;
    resize(canvas);
  }

  function getN64Mode() {
    return n64Mode;
  }

  // Cámara 3D con seguimiento detrás del entrenador
  function createCamera(player) {
    return {
      x: player.x * 0.72 + getRoadCenterX(player.z) * 0.28,
      y: getGroundY(player.z) + 5.8,
      z: player.z - 11.2,
      pitch: -0.25,
      cosP: Math.cos(-0.25),
      sinP: Math.sin(-0.25)
    };
  }

  function project(cam, wx, wy, wz) {
    const dx = wx - cam.x;
    const dy = wy - cam.y;
    const dz = wz - cam.z;
    const ry = dy * cam.cosP - dz * cam.sinP;
    const rz = dy * cam.sinP + dz * cam.cosP;
    if (rz <= 0.6) return null;
    const s = fov / rz;
    return {
      sx: width * 0.5 + dx * s,
      sy: height * 0.48 - ry * s,
      z: rz,
      scale: s
    };
  }

  function renderFrame(ctx, state) {
    const { player, world, particles, time, nearestSpot, hasUncaughtInSpot } = state;
    const habitat = getHabitatAtZ(player.z);
    const fogRgb = parseHex(habitat.fogColor);
    const fogNear = 18;
    const fogFar = 88;

    const cam = createCamera(player);
    // Actualizar cámara suavemente con ligeros efectos de vibración
    if (state.camShake > 0) {
      cam.x += (Math.random() - 0.5) * state.camShake * 0.45;
      cam.y += (Math.random() - 0.5) * state.camShake * 0.35;
    }

    // ---- 1. Cielo degradado N64 ----
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
    skyGrad.addColorStop(0, habitat.skyTop);
    skyGrad.addColorStop(1, habitat.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Sol / Luna / Estrellas según bioma
    const sunX = width * 0.72 - Math.sin(player.z * 0.008) * width * 0.1;
    const sunY = height * 0.18;
    if (habitat.theme === "cave") {
      ctx.fillStyle = "rgba(180,220,255,0.22)";
      for (let i = 0; i < 18; i++) {
        const px = ((i * 97 + player.z * 2) % width);
        const py = (i * 53) % (height * 0.36);
        ctx.fillRect(px, py, 2, 2);
      }
    } else if (habitat.theme === "cemetery") {
      ctx.fillStyle = "#EDE9FE";
      ctx.beginPath();
      ctx.arc(sunX, sunY, height * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(237,233,254,0.2)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, height * 0.095, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = habitat.theme === "mountain" ? "#FDBA74" : "#FEF08A";
      ctx.beginPath();
      ctx.arc(sunX, sunY, height * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,200,0.2)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, height * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Nubes chunky estilo N64
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 190 + time * 8 - player.z * 1.4) % (width + 180) + (width + 180)) % (width + 180) - 90;
        const cy = height * (0.1 + (i % 3) * 0.065);
        ctx.fillRect(cx, cy, 46, 12);
        ctx.fillRect(cx + 10, cy - 8, 26, 10);
      }
    }

    // ---- 2. Colector de polígonos ordenados por profundidad (Painter's Algorithm) ----
    const drawList = [];

    function pushPoly(pts, colorHex, useLighting = true, alpha = 1, zBias = 0) {
      const proj = [];
      let sumZ = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = project(cam, pts[i][0], pts[i][1], pts[i][2]);
        if (!p) return;
        proj.push(p);
        sumZ += p.z;
      }
      const avgZ = sumZ / proj.length;
      if (avgZ > fogFar + 18) return;
      const fogAmt = Math.max(0, Math.min(1, (avgZ - fogNear) / (fogFar - fogNear)));
      let light = 1;
      if (useLighting && pts.length >= 3) {
        light = faceLight(
          pts[0][0], pts[0][1], pts[0][2],
          pts[1][0], pts[1][1], pts[1][2],
          pts[2][0], pts[2][1], pts[2][2]
        );
      }
      const fill = shadeFogColor(colorHex, light, fogAmt, fogRgb);
      drawList.push({ z: avgZ + zBias, type: "poly", proj, fill, alpha });
    }

    function pushBox(x, y, z, w, h, d, colorTop, colorSide) {
      const hw = w * 0.5, hd = d * 0.5;
      const x0 = x - hw, x1 = x + hw;
      const y0 = y, y1 = y + h;
      const z0 = z - hd, z1 = z + hd;
      // Top
      pushPoly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], colorTop, false);
      // Front (-Z facing camera)
      pushPoly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], colorSide, true);
      // Left / Right depending on camera X
      if (cam.x < x0) {
        pushPoly([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], colorSide, true);
      } else if (cam.x > x1) {
        pushPoly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], colorSide, true);
      }
    }

    function pushPyramid(x, y, z, w, h, color) {
      const hw = w * 0.5;
      const apex = [x, y + h, z];
      const a = [x - hw, y, z - hw];
      const b = [x + hw, y, z - hw];
      const c = [x + hw, y, z + hw];
      const d = [x - hw, y, z + hw];
      pushPoly([a, b, apex], color, true);
      if (cam.x < x) pushPoly([d, a, apex], color, true);
      else pushPoly([b, c, apex], color, true);
    }

    function pushDisc(x, y, z, rx, rz, color, alpha = 1, segs = 10, zBias = 6.0) {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const ang = (i / segs) * Math.PI * 2;
        pts.push([x + Math.cos(ang) * rx, y, z + Math.sin(ang) * rz]);
      }
      pushPoly(pts, color, false, alpha, zBias);
    }

    function pushSprite(x, y, z, drawFn) {
      const p = project(cam, x, y, z);
      if (!p || p.z > fogFar + 10) return;
      drawList.push({ z: p.z, type: "sprite", p, drawFn });
    }

    // ---- 3. Terreno (pasillo y flancos por segmentos) ----
    const segStep = 3.2;
    const zMin = Math.max(0, Math.floor((cam.z - 2) / segStep) * segStep);
    const zMax = Math.min(WORLD_LENGTH, zMin + fogFar + 6);

    for (let z = zMin; z < zMax; z += segStep) {
      const z2 = Math.min(WORLD_LENGTH, z + segStep);
      const h = getHabitatAtZ(z);
      const alt = Math.floor(z / segStep) % 2 === 0;
      const cx1 = getRoadCenterX(z), cx2 = getRoadCenterX(z2);
      const y1 = getGroundY(z), y2 = getGroundY(z2);

      // Suelo exterior izquierdo
      pushPoly(
        [[cx1 - 24, y1, z], [cx1 - 4.2, y1, z], [cx2 - 4.2, y2, z2], [cx2 - 24, y2, z2]],
        alt ? h.groundA : h.groundB,
        false,
        1,
        10
      );
      // Camino central del pasillo
      pushPoly(
        [[cx1 - 4.2, y1 + 0.02, z], [cx1 + 4.2, y1 + 0.02, z], [cx2 + 4.2, y2 + 0.02, z2], [cx2 - 4.2, y2 + 0.02, z2]],
        alt ? h.roadA : h.roadB,
        false,
        1,
        9.2
      );
      // Suelo exterior derecho (o MAR azul en Playa Celeste!)
      if (h.theme === "beach") {
        const wave = Math.sin(time * 2.5 + z * 0.35) * 0.14;
        pushPoly(
          [[cx1 + 4.2, y1, z], [cx1 + 11.2, y1, z], [cx2 + 11.2, y2, z2], [cx2 + 4.2, y2, z2]],
          alt ? h.groundA : h.groundB,
          false,
          1,
          10
        );
        pushPoly(
          [[cx1 + 10.6 + wave, y1 - 0.1, z], [cx1 + 29, y1 - 0.1, z], [cx2 + 29, y2 - 0.1, z2], [cx2 + 10.6 + wave, y2 - 0.1, z2]],
          alt ? "#0EA5E9" : "#0284C7",
          false,
          1,
          9.6
        );
      } else {
        pushPoly(
          [[cx1 + 4.2, y1, z], [cx1 + 24, y1, z], [cx2 + 24, y2, z2], [cx2 + 4.2, y2, z2]],
          alt ? h.groundA : h.groundB,
          false,
          1,
          10
        );
      }
      // Bordillos del camino
      pushPoly(
        [[cx1 - 4.6, y1 + 0.06, z], [cx1 - 4.15, y1 + 0.06, z], [cx2 - 4.15, y2 + 0.06, z2], [cx2 - 4.6, y2 + 0.06, z2]],
        h.accent,
        false,
        0.55,
        8.8
      );
      pushPoly(
        [[cx1 + 4.15, y1 + 0.06, z], [cx1 + 4.6, y1 + 0.06, z], [cx2 + 4.6, y2 + 0.06, z2], [cx2 + 4.15, y2 + 0.06, z2]],
        h.accent,
        false,
        0.55,
        8.8
      );
    }

    // ---- 4. Arcos de transición entre ciudades/hábitats ----
    for (const arch of world.arches) {
      if (arch.z < zMin - 4 || arch.z > zMax) continue;
      const { x, y, z, color, label, icon } = arch;
      pushBox(x - 5.2, y, z, 1.0, 6.2, 1.0, "#F8FAFC", "#CBD5E1");
      pushBox(x + 5.2, y, z, 1.0, 6.2, 1.0, "#F8FAFC", "#CBD5E1");
      pushBox(x, y + 5.4, z, 11.8, 1.4, 1.1, color, color);
      pushSprite(x, y + 6.3, z, (p) => {
        const fs = Math.max(9, Math.min(20, p.scale * 0.6));
        ctx.font = `700 ${fs}px "Fredoka", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(15,23,42,0.85)";
        ctx.fillText(`${icon} ${label}`, p.sx + 1, p.sy + 1);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(`${icon} ${label}`, p.sx, p.sy);
      });
    }

    // ---- 5. Decoración de fondo ----
    for (const pr of world.props) {
      if (pr.z < zMin - 4 || pr.z > zMax) continue;
      const s = pr.scale || 1;
      switch (pr.kind) {
        case "house":
          pushBox(pr.x, pr.y, pr.z, 5.2 * s, 3.6 * s, 4.4 * s, pr.wallColor, pr.wallColor);
          pushPyramid(pr.x, pr.y + 3.6 * s, pr.z, 6.0 * s, 2.5 * s, pr.roofColor);
          // Puerta
          pushBox(pr.x - pr.side * 1.1, pr.y, pr.z - 2.22 * s, 1.2 * s, 1.8 * s, 0.15, "#78350F", "#78350F");
          break;
        case "building":
          pushBox(pr.x, pr.y, pr.z, 5.6 * s, 7.2 * s, 4.8 * s, "#E2E8F0", pr.wallColor);
          pushBox(pr.x, pr.y + 7.2 * s, pr.z, 6.0 * s, 0.4, 5.2 * s, "#334155", "#1E293B");
          break;
        case "pokecenter":
          pushBox(pr.x, pr.y, pr.z, 6.4, 4.2, 5.2, "#F8FAFC", "#F1F5F9");
          pushPyramid(pr.x, pr.y + 4.2, pr.z, 6.8, 2.2, "#EF4444");
          pushBox(pr.x, pr.y + 2.6, pr.z - 2.65, 2.2, 0.9, 0.15, "#FFFFFF", "#DC2626");
          break;
        case "lamp":
          pushBox(pr.x, pr.y, pr.z, 0.25, 3.8 * s, 0.25, "#334155", "#1E293B");
          pushBox(pr.x, pr.y + 3.8 * s, pr.z, 0.65, 0.55, 0.65, "#FEF08A", "#FACC15");
          break;
        case "tree_pine":
          pushBox(pr.x, pr.y, pr.z, 0.7 * s, 1.9 * s, 0.7 * s, "#78350F", "#5C2E0E");
          pushPyramid(pr.x, pr.y + 1.5 * s, pr.z, 3.5 * s, 2.8 * s, "#166534");
          pushPyramid(pr.x, pr.y + 3.0 * s, pr.z, 2.6 * s, 2.4 * s, "#22C55E");
          break;
        case "tree_round":
          pushBox(pr.x, pr.y, pr.z, 0.7 * s, 2.0 * s, 0.7 * s, "#7C4D2A", "#5C371C");
          pushBox(pr.x, pr.y + 1.9 * s, pr.z, 2.8 * s, 2.2 * s, 2.6 * s, "#4ADE80", "#16A34A");
          break;
        case "palm":
          pushBox(pr.x, pr.y, pr.z, 0.5 * s, 4.2 * s, 0.5 * s, "#A16207", "#854D0E");
          pushBox(pr.x - 1.1, pr.y + 4.1 * s, pr.z, 2.2 * s, 0.35, 0.9, "#22C55E", "#16A34A");
          pushBox(pr.x + 1.1, pr.y + 4.1 * s, pr.z, 2.2 * s, 0.35, 0.9, "#4ADE80", "#16A34A");
          pushBox(pr.x, pr.y + 4.2 * s, pr.z - 0.9, 0.9, 0.35, 2.2 * s, "#22C55E", "#16A34A");
          break;
        case "umbrella":
          pushBox(pr.x, pr.y, pr.z, 0.16, 2.6 * s, 0.16, "#E2E8F0", "#CBD5E1");
          pushPyramid(pr.x, pr.y + 2.2 * s, pr.z, 3.2 * s, 1.0 * s, pr.color || "#EF4444");
          break;
        case "rock_wall":
          pushPyramid(pr.x, pr.y, pr.z, 4.4 * s, 6.2 * s, pr.color || "#475569");
          break;
        case "crystal": {
          const pulse = 0.8 + Math.sin(time * 3 + pr.z) * 0.2;
          pushPyramid(pr.x, pr.y, pr.z, 1.1 * s, 2.8 * s * pulse, pr.color || "#38BDF8");
          break;
        }
        case "cave_rib":
          pushBox(pr.x - 9.5, pr.y, pr.z, 2.0, 9.0, 2.2, "#334155", "#1E293B");
          pushBox(pr.x + 9.5, pr.y, pr.z, 2.0, 9.0, 2.2, "#334155", "#1E293B");
          pushBox(pr.x, pr.y + 8.6, pr.z, 21.0, 1.8, 2.4, "#1E293B", "#0F172A");
          break;
        case "dead_tree":
          pushBox(pr.x, pr.y, pr.z, 0.55 * s, 4.4 * s, 0.55 * s, "#475569", "#334155");
          pushBox(pr.x + 0.9 * s, pr.y + 3.0 * s, pr.z, 1.8 * s, 0.35, 0.35, "#334155", "#1E293B");
          pushBox(pr.x - 0.8 * s, pr.y + 3.5 * s, pr.z, 1.5 * s, 0.35, 0.35, "#334155", "#1E293B");
          break;
        case "iron_fence":
          pushBox(pr.x, pr.y, pr.z, 2.8 * s, 1.6, 0.25, "#334155", "#1E293B");
          break;
        case "ghost_tower":
          pushBox(pr.x, pr.y, pr.z, 7.2, 12.5, 7.2, "#6B21A8", "#4C1D95");
          pushPyramid(pr.x, pr.y + 12.5, pr.z, 8.2, 4.2, "#3B0764");
          break;
        case "peak":
          pushPyramid(pr.x, pr.y, pr.z, 7.2 * s, 9.0 * s, pr.snow ? "#64748B" : "#7C2D12");
          if (pr.snow) {
            pushPyramid(pr.x, pr.y + 5.8 * s, pr.z, 2.7 * s, 3.2 * s, "#F8FAFC");
          }
          break;
        case "lava_pool":
          pushDisc(pr.x, pr.y + 0.08, pr.z, 1.8 * s, 1.4 * s, Math.sin(time * 4 + pr.z) > 0 ? "#F97316" : "#EF4444", 0.92, 8, 6.2);
          break;
        case "signpost":
          pushBox(pr.x, pr.y, pr.z, 0.25, 1.6, 0.25, "#78350F", "#5C2E0E");
          pushBox(pr.x, pr.y + 1.25, pr.z, 1.6, 0.9, 0.2, pr.color || "#F59E0B", "#FEF3C7");
          break;
      }
    }

    // ---- 6. Obstáculos saltables / esquivables ----
    for (const obs of world.obstacles) {
      if (obs.z < zMin - 2 || obs.z > zMax) continue;
      if (obs.kind === "lava_crack") {
        pushBox(obs.x, obs.y + 0.04, obs.z, obs.w, 0.16, obs.d, "#F97316", "#DC2626");
      } else if (obs.kind === "stalagmite" || obs.kind === "shell") {
        pushPyramid(obs.x, obs.y, obs.z, obs.w, obs.h, obs.color);
      } else if (obs.kind === "fence" || obs.kind === "barrier") {
        pushBox(obs.x, obs.y, obs.z, obs.w, obs.h, obs.d, obs.color, "#94A3B8");
        pushBox(obs.x, obs.y + obs.h * 0.65, obs.z, obs.w + 0.1, 0.22, obs.d + 0.05, "#EF4444", "#B91C1C");
      } else {
        pushBox(obs.x, obs.y, obs.z, obs.w, obs.h, obs.d, obs.color, obs.color);
      }
    }

    // ---- 7. Lugares interactivos (Arbustos, Árboles, Charcos, Rocas, Lápidas) ----
    for (const sp of world.spots) {
      if (sp.z < zMin - 2 || sp.z > zMax) continue;
      const shakeX = sp.shakeTime > 0 ? Math.sin(time * 55) * 0.22 : 0;
      const sx = sp.x + shakeX;
      const sy = sp.y;
      const sz = sp.z;
      const s = sp.scale;
      const isNear = nearestSpot && nearestSpot.id === sp.id;
      const ready = sp.cooldown <= 0;
      const uncaught = ready && hasUncaughtInSpot(sp);
      const bob = Math.sin(time * 3.5 + sp.phase) * 0.12;

      if (sp.type === "arbusto") {
        pushDisc(sx, sy + 0.04, sz, 1.35 * s, 1.1 * s, "#14532D", 0.35, 8);
        pushBox(sx, sy, sz, 1.8 * s, 1.15 * s, 1.5 * s, ready ? "#22C55E" : "#4B7F52", ready ? "#15803D" : "#3B6241");
        pushBox(sx + 0.55 * s, sy + 0.25, sz + 0.2, 1.1 * s, 0.85 * s, 1.1 * s, ready ? "#4ADE80" : "#5D8A62", "#16A34A");
        pushBox(sx - 0.5 * s, sy + 0.18, sz - 0.2, 1.0 * s, 0.8 * s, 1.0 * s, ready ? "#86EFAC" : "#5D8A62", "#15803D");
      } else if (sp.type === "arbol") {
        pushDisc(sx, sy + 0.04, sz, 1.5 * s, 1.3 * s, "#14532D", 0.32, 8);
        pushBox(sx, sy, sz, 0.65 * s, 2.2 * s, 0.65 * s, "#854D0E", "#713F12");
        pushBox(sx, sy + 2.0 * s + bob * 0.5, sz, 2.7 * s, 1.9 * s, 2.4 * s, ready ? "#4ADE80" : "#5C8A62", ready ? "#16A34A" : "#3E6345");
        pushPyramid(sx, sy + 3.7 * s + bob * 0.5, sz, 2.2 * s, 1.5 * s, ready ? "#22C55E" : "#4C7352");
      } else if (sp.type === "charco") {
        const rip = 1 + Math.sin(time * 4 + sp.phase) * 0.08;
        pushDisc(sx, sy + 0.07, sz, 1.75 * s, 1.45 * s, "#0284C7", 0.88, 10, 6.2);
        pushDisc(sx, sy + 0.1, sz, 1.25 * s * rip, 1.0 * s * rip, ready ? "#38BDF8" : "#60A5FA", 0.72, 10, 6.0);
        if (ready) {
          pushDisc(sx, sy + 0.13, sz, 0.55 * s * rip, 0.42 * s * rip, "#E0F2FE", 0.82, 8, 5.8);
        }
      } else if (sp.type === "roca") {
        pushDisc(sx, sy + 0.04, sz, 1.3 * s, 1.1 * s, "#0F172A", 0.32, 8);
        pushBox(sx, sy, sz, 1.75 * s, 1.1 * s, 1.45 * s, ready ? "#94A3B8" : "#64748B", "#475569");
        pushPyramid(sx + 0.35, sy + 0.9 * s, sz, 1.25 * s, 1.0 * s, ready ? "#CBD5E1" : "#64748B");
      } else if (sp.type === "lapida") {
        pushDisc(sx, sy + 0.04, sz, 1.1 * s, 0.9 * s, "#1E1B4B", 0.4, 8);
        pushBox(sx, sy, sz, 1.15 * s, 1.85 * s, 0.48 * s, ready ? "#CBD5E1" : "#64748B", ready ? "#94A3B8" : "#475569");
        pushBox(sx, sy + 1.85 * s, sz, 0.8 * s, 0.3 * s, 0.45 * s, ready ? "#E2E8F0" : "#64748B", "#64748B");
      }

      // Marcador brillante sobre lugares listos (dorado si esconde un Pokémon NUEVO!)
      if (ready && (isNear || Math.hypot(sp.x - player.x, sp.z - player.z) < 26)) {
        const markerY = sy + (sp.type === "arbol" ? 5.8 : sp.type === "charco" ? 1.5 : 2.5) + bob;
        pushSprite(sx, markerY, sz, (p) => {
          const r = Math.max(4, Math.min(18, p.scale * (isNear ? 0.55 : 0.34)));
          // Anillo/brillo
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r * (isNear ? 1.45 : 1.1), 0, Math.PI * 2);
          ctx.fillStyle = uncaught
            ? "rgba(250,204,21,0.38)"
            : "rgba(186,230,253,0.28)";
          ctx.fill();

          if (isNear) {
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
            ctx.fillStyle = uncaught ? "#FACC15" : "#38BDF8";
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#0F172A";
            ctx.stroke();
            ctx.font = `700 ${Math.max(10, r * 1.25)}px "Fredoka", sans-serif`;
            ctx.fillStyle = "#0F172A";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("!", p.sx, p.sy + 0.5);
          } else if (uncaught) {
            // Estrella dorada pequeña indicando Pokémon nuevo cerca
            ctx.fillStyle = "#FDE047";
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
    }

    // ---- 8. Entrenador 3D Low-Poly (Protagonista estilo N64) ----
    const px = player.x;
    const pz = player.z;
    const groundY = getGroundY(pz);
    const py = groundY + player.y;
    const moving = player.moving;
    const swing = moving ? Math.sin(player.walkPhase) * 0.38 : 0;
    const bobP = moving ? Math.abs(Math.sin(player.walkPhase)) * 0.14 : Math.sin(time * 2.5) * 0.04;
    const invBlink = player.invuln > 0 && Math.floor(time * 18) % 2 === 0;

    // Sombra pegada al suelo (clave en juegos 64-bits para calcular saltos!)
    const shadowScale = Math.max(0.45, 1 - player.y * 0.15);
    pushDisc(px, groundY + 0.08, pz, 0.9 * shadowScale, 0.72 * shadowScale, "#0F172A", 0.42, 10, 5.5);

    if (!invBlink) {
      // Piernas
      pushBox(px - 0.24, py, pz + swing * 0.4, 0.3, 0.78, 0.32, "#1E40AF", "#1D4ED8");
      pushBox(px + 0.24, py, pz - swing * 0.4, 0.3, 0.78, 0.32, "#1E40AF", "#1D4ED8");
      // Zapatillas
      pushBox(px - 0.24, py, pz + swing * 0.4 + 0.08, 0.32, 0.22, 0.45, "#EF4444", "#B91C1C");
      pushBox(px + 0.24, py, pz - swing * 0.4 + 0.08, 0.32, 0.22, 0.45, "#EF4444", "#B91C1C");
      // Torso (chaqueta azul/blanca clásica de entrenador)
      pushBox(px, py + 0.76 + bobP, pz, 0.88, 0.92, 0.56, "#2563EB", "#1D4ED8");
      // Mochila amarilla/verde detrás (visible desde cámara trasera!)
      pushBox(px, py + 0.85 + bobP, pz - 0.38, 0.66, 0.72, 0.3, "#FACC15", "#EAB308");
      // Brazos
      pushBox(px - 0.58, py + 0.86 + bobP, pz - swing * 0.35, 0.26, 0.72, 0.28, "#FDBA74", "#FB923C");
      pushBox(px + 0.58, py + 0.86 + bobP, pz + swing * 0.35, 0.26, 0.72, 0.28, "#FDBA74", "#FB923C");
      // Cabeza
      pushBox(px, py + 1.68 + bobP, pz, 0.74, 0.72, 0.68, "#FDBA74", "#F59E0B");
      // Gorra roja clásica con visera
      pushBox(px, py + 2.18 + bobP, pz, 0.82, 0.36, 0.78, "#EF4444", "#DC2626");
      pushBox(px, py + 2.14 + bobP, pz + (player.facingZ >= 0 ? 0.42 : -0.42), 0.78, 0.14, 0.42, "#FFFFFF", "#EF4444");
    }

    // ---- 9. Partículas 3D (hojas, gotas, chispas, polvo de salto) ----
    for (const pt of particles) {
      pushSprite(pt.x, pt.y, pt.z, (p) => {
        const size = Math.max(2, pt.size * p.scale * 0.045);
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.fillStyle = pt.color;
        ctx.fillRect(p.sx - size * 0.5, p.sy - size * 0.5, size, size);
        ctx.globalAlpha = 1;
      });
    }

    // ---- 10. Ordenar y dibujar todo (más lejano → más cercano) ----
    drawList.sort((a, b) => b.z - a.z);

    for (let i = 0; i < drawList.length; i++) {
      const item = drawList[i];
      if (item.type === "poly") {
        ctx.beginPath();
        ctx.moveTo(item.proj[0].sx, item.proj[0].sy);
        for (let j = 1; j < item.proj.length; j++) {
          ctx.lineTo(item.proj[j].sx, item.proj[j].sy);
        }
        ctx.closePath();
        if (item.alpha < 1) ctx.globalAlpha = item.alpha;
        ctx.fillStyle = item.fill;
        ctx.fill();
        if (item.alpha < 1) ctx.globalAlpha = 1;
      } else {
        item.drawFn(item.p);
      }
    }

    // Sutil viñeta/brillo atmosférico de pantalla 64-bits
    if (habitat.theme === "cemetery") {
      ctx.fillStyle = "rgba(88,28,135,0.12)";
      ctx.fillRect(0, 0, width, height);
    } else if (habitat.theme === "cave") {
      const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.7);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(15,23,42,0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
  }

  return {
    resize,
    setN64Mode,
    getN64Mode,
    renderFrame
  };
})();
