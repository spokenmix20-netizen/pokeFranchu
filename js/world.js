// ============================================================
// Generador del Pasillo 3D Interconectado (7 Hábitats y Ciudades)
// Incluye curvas suaves, relieve, obstáculos y lugares de búsqueda
// ============================================================

const WORLD_LENGTH = 610;
const CORRIDOR_HALF_WIDTH = 10.5;

// Curva sinusoidal suave para que el pasillo se sienta como un mundo N64 vivo
function getRoadCenterX(z) {
  return Math.sin(z * 0.022) * 3.1 + Math.sin(z * 0.009) * 1.6;
}

// Elevación suave del terreno (sube especialmente al llegar a Monte Plateado)
function getGroundY(z) {
  let y = Math.sin(z * 0.035) * 0.28;
  if (z > 518) {
    y += ((z - 518) / 92) * 3.4;
  } else if (z > 432) {
    y += Math.sin((z - 432) * 0.05) * 0.35;
  } else if (z > 170 && z < 260) {
    y -= 0.22; // Playa ligeramente más baja cerca del mar
  }
  return y;
}

function getHabitatAtZ(z) {
  const clamped = Math.max(0, Math.min(WORLD_LENGTH - 0.1, z));
  for (let i = 0; i < HABITATS.length; i++) {
    const h = HABITATS[i];
    if (clamped >= h.zStart && clamped < h.zEnd) return h;
  }
  return HABITATS[HABITATS.length - 1];
}

// RNG determinista para que el mundo siempre sea idéntico y bien balanceado
function createSeededRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildWorld() {
  const rand = createSeededRandom(19960227);
  const props = [];       // Decoración 3D (casas, árboles fondo, arcos, farolas, montañas, etc.)
  const spots = [];       // Lugares interactivos donde aparecen Pokémon
  const obstacles = [];   // Obstáculos saltables / esquivables en el camino
  const arches = [];      // Arcos de entrada entre ciudades/hábitats

  let spotIdCounter = 1;

  // 1. Arcos/Portales entre cada ciudad y hábitat
  HABITATS.forEach((h, idx) => {
    if (idx === 0) return;
    const z = h.zStart;
    arches.push({
      x: getRoadCenterX(z),
      y: getGroundY(z),
      z,
      label: h.name,
      icon: h.icon,
      color: h.accent,
      theme: h.theme
    });
  });

  // Santuario final en la cima de Monte Plateado
  arches.push({
    x: getRoadCenterX(WORLD_LENGTH - 8),
    y: getGroundY(WORLD_LENGTH - 8),
    z: WORLD_LENGTH - 8,
    label: "CUMBRE KANTO",
    icon: "🏆",
    color: "#FACC15",
    theme: "summit"
  });

  // Qué tipos de spots necesita cada hábitat según sus Pokémon reales
  const spotTypesByHabitat = {};
  HABITATS.forEach(h => {
    const set = new Set();
    POKEMON_151.filter(p => p.habitat === h.id).forEach(p => {
      p.spots.forEach(sp => set.add(sp));
    });
    spotTypesByHabitat[h.id] = Array.from(set);
  });

  // Helper para colocar un lugar de búsqueda interactivo
  function addSpot(habitat, type, z, side, offsetFromRoad) {
    const cx = getRoadCenterX(z);
    const x = cx + side * offsetFromRoad;
    const y = getGroundY(z);
    spots.push({
      id: spotIdCounter++,
      type,
      habitatId: habitat.id,
      x,
      y,
      z,
      radius: type === "charco" ? 1.8 : 1.45,
      scale: 0.92 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
      cooldown: 0,      // segundos hasta volver a brillar
      shakeTime: 0      // animación al buscar
    });
  }

  // 2. Poblar cada hábitat con lugares de búsqueda, obstáculos y arquitectura 3D
  HABITATS.forEach((h, hIdx) => {
    const availableSpotTypes = spotTypesByHabitat[h.id];
    const length = h.zEnd - h.zStart;

    // -- Lugares interactivos (aprox. 26–30 por hábitat, alternando lados) --
    const numSpots = 28;
    for (let i = 0; i < numSpots; i++) {
      const z = h.zStart + 5 + (i / numSpots) * (length - 10) + (rand() - 0.5) * 2.2;
      const side = i % 2 === 0 ? -1 : 1;
      // Garantizar cobertura justa de todos los tipos de spots de este hábitat
      const spotType = availableSpotTypes[i % availableSpotTypes.length];
      const dist = spotType === "charco"
        ? 3.1 + rand() * 2.8
        : spotType === "arbol"
          ? 5.3 + rand() * 2.4
          : 3.4 + rand() * 3.8;
      addSpot(h, spotType, z, side, dist);
    }

    // -- Obstáculos en el camino (para saltar o esquivar) --
    const numObs = h.theme === "city" ? 6 : 9;
    for (let i = 0; i < numObs; i++) {
      const z = h.zStart + 11 + (i / numObs) * (length - 18) + (rand() - 0.5) * 2;
      // No poner obstáculo justo en el spawn inicial
      if (z < 12) continue;
      const cx = getRoadCenterX(z);
      const laneOffset = (rand() - 0.5) * 4.4;
      let kind = "log";
      let w = 2.6, height = 0.85, d = 1.0, color = "#78512D";

      if (h.theme === "city") {
        kind = i % 2 === 0 ? "fence" : "bench";
        w = 2.5; height = 0.85; d = 0.7; color = "#E2E8F0";
      } else if (h.theme === "metropolis") {
        kind = i % 2 === 0 ? "bollard" : "barrier";
        w = 2.2; height = 0.9; d = 0.75; color = "#F59E0B";
      } else if (h.theme === "forest") {
        kind = i % 3 === 0 ? "boulder" : "log";
        w = kind === "log" ? 3.2 : 1.7; height = kind === "log" ? 0.78 : 1.0; d = 1.0; color = "#6E4A2C";
      } else if (h.theme === "beach") {
        kind = i % 2 === 0 ? "driftwood" : "shell";
        w = 2.4; height = 0.78; d = 1.0; color = "#C29B6B";
      } else if (h.theme === "cave") {
        kind = i % 2 === 0 ? "stalagmite" : "boulder";
        w = 1.8; height = 1.15; d = 1.3; color = "#64748B";
      } else if (h.theme === "cemetery") {
        kind = "tomb_obs";
        w = 1.6; height = 1.05; d = 0.8; color = "#94A3B8";
      } else if (h.theme === "mountain") {
        kind = i % 2 === 0 ? "lava_crack" : "boulder";
        w = kind === "lava_crack" ? 3.8 : 1.9;
        height = kind === "lava_crack" ? 0.25 : 1.25;
        d = 1.4;
        color = kind === "lava_crack" ? "#F97316" : "#5C4033";
      }

      obstacles.push({
        kind,
        x: cx + laneOffset,
        y: getGroundY(z),
        z,
        w,
        h: height,
        d,
        color,
        habitatId: h.id
      });
    }

    // -- Decoración arquitectónica y de escenario en ambos lados del pasillo --
    const step = h.theme === "city" || h.theme === "metropolis" ? 13 : 9;
    for (let z = h.zStart + 3; z < h.zEnd - 3; z += step) {
      const cx = getRoadCenterX(z);
      const y = getGroundY(z);
      for (const side of [-1, 1]) {
        const edgeX = cx + side * (9.8 + rand() * 4.5);

        if (h.theme === "city") {
          if (rand() < 0.65) {
            props.push({
              kind: "house",
              x: edgeX + side * 2.2,
              y,
              z,
              side,
              scale: 0.95 + rand() * 0.25,
              roofColor: side < 0 ? "#DC2626" : "#2563EB",
              wallColor: rand() < 0.5 ? "#FEF3C7" : "#F8FAFC"
            });
          } else {
            props.push({ kind: "lamp", x: cx + side * 7.2, y, z, scale: 1 });
          }
          if (rand() < 0.6) {
            props.push({ kind: "tree_round", x: cx + side * (11.5 + rand() * 5), y, z: z + 4, scale: 1 + rand() * 0.4 });
          }
        } else if (h.theme === "forest") {
          props.push({
            kind: rand() < 0.5 ? "tree_pine" : "tree_round",
            x: edgeX + side * 0.5,
            y,
            z: z + (rand() - 0.5) * 3,
            scale: 1.15 + rand() * 0.55
          });
          props.push({
            kind: "tree_pine",
            x: cx + side * (15 + rand() * 5),
            y,
            z: z + 2,
            scale: 1.4 + rand() * 0.6
          });
        } else if (h.theme === "beach") {
          if (side === -1) {
            props.push({
              kind: rand() < 0.55 ? "palm" : "umbrella",
              x: edgeX,
              y,
              z,
              scale: 1 + rand() * 0.35,
              color: rand() < 0.5 ? "#EF4444" : "#3B82F6"
            });
          } else {
            // Lado del mar: sombrillas ocasionales y olas
            if (rand() < 0.4) {
              props.push({ kind: "palm", x: cx + 8.8, y, z, scale: 1 + rand() * 0.3 });
            }
          }
        } else if (h.theme === "metropolis") {
          props.push({
            kind: rand() < 0.25 ? "pokecenter" : "building",
            x: edgeX + side * 2.5,
            y,
            z,
            side,
            scale: 1 + rand() * 0.9,
            wallColor: ["#60A5FA", "#A78BFA", "#34D399", "#FBBF24", "#E2E8F0"][Math.floor(rand() * 5)],
            roofColor: "#EF4444"
          });
          props.push({ kind: "lamp", x: cx + side * 6.8, y, z: z + 3, scale: 1.05 });
        } else if (h.theme === "cave") {
          props.push({
            kind: "rock_wall",
            x: cx + side * (10.5 + rand() * 3),
            y,
            z,
            scale: 1.4 + rand() * 1.1,
            color: rand() < 0.5 ? "#475569" : "#334155"
          });
          if (rand() < 0.6) {
            props.push({
              kind: "crystal",
              x: cx + side * (7.8 + rand() * 2.2),
              y,
              z: z + 2,
              scale: 0.8 + rand() * 0.7,
              color: rand() < 0.5 ? "#38BDF8" : "#C084FC"
            });
          }
          // Arco de techo de cueva cada tanto
          if (side === -1 && Math.floor(z) % 18 < 9) {
            props.push({ kind: "cave_rib", x: cx, y, z, scale: 1 });
          }
        } else if (h.theme === "cemetery") {
          props.push({
            kind: rand() < 0.45 ? "dead_tree" : "iron_fence",
            x: cx + side * (8.5 + rand() * 3.5),
            y,
            z,
            scale: 1 + rand() * 0.4
          });
          if (side === 1 && Math.abs(z - 476) < 6) {
            props.push({ kind: "ghost_tower", x: cx + 14, y, z: 476, scale: 1.5 });
          }
        } else if (h.theme === "mountain") {
          props.push({
            kind: "peak",
            x: cx + side * (11.5 + rand() * 5),
            y,
            z,
            scale: 1.4 + rand() * 1.3,
            snow: z > 560 && rand() < 0.5
          });
          if (rand() < 0.45) {
            props.push({
              kind: "lava_pool",
              x: cx + side * (7.2 + rand() * 2.2),
              y,
              z: z + 2,
              scale: 1 + rand() * 0.5
            });
          }
        }
      }
    }

    // Cartel al inicio de cada zona
    props.push({
      kind: "signpost",
      x: getRoadCenterX(h.zStart + 4) - 4.2,
      y: getGroundY(h.zStart + 4),
      z: h.zStart + 4,
      scale: 1,
      color: h.accent
    });
  });

  // Pequeña corrección de hábitat si Dratini/Dragonair se desean ver cerca del agua:
  // Ya están declarados en pokemon.js y sus spots existen en cementerio; todo los 151 tienen spots garantizados.

  return { props, spots, obstacles, arches };
}
