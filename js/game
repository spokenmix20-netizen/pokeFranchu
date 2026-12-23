// ============================================================
// Controlador Principal: Movimiento, Encuentros, Quiz 2 Pasos,
// Pokédex (151), Guardado localStorage y Viaje Rápido.
// ============================================================

(() => {
  const SAVE_KEY = "pokemon64_pokedex_save_v1";

  // Estado persistente del jugador
  let saveData = loadSave();

  function defaultSave() {
    return {
      caught: {},        // { [id]: { firstTry: bool, spot: string, habitat: string, caughtAt: number } }
      streak: 0,
      bestStreak: 0,
      playerZ: 6,
      victoryShown: false
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return {
        caught: parsed.caught && typeof parsed.caught === "object" ? parsed.caught : {},
        streak: Number(parsed.streak) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        playerZ: Number(parsed.playerZ) || 6,
        victoryShown: Boolean(parsed.victoryShown)
      };
    } catch {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      saveData.playerZ = Math.round(player.z);
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }

  // Referencias DOM
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const titleScreen = document.getElementById("titleScreen");
  const btnStart = document.getElementById("btnStart");
  const btnContinue = document.getElementById("btnContinue");
  const continueCount = document.getElementById("continueCount");
  const hud = document.getElementById("hud");
  const zoneIcon = document.getElementById("zoneIcon");
  const zoneName = document.getElementById("zoneName");
  const zoneTag = document.getElementById("zoneTag");
  const zoneProgressFill = document.getElementById("zoneProgressFill");
  const zoneProgressText = document.getElementById("zoneProgressText");
  const minimapTrack = document.getElementById("minimapTrack");
  const minimapPlayer = document.getElementById("minimapPlayer");
  const minimapButtons = document.getElementById("minimapButtons");
  const hudDexCount = document.getElementById("hudDexCount");
  const btnOpenDex = document.getElementById("btnOpenDex");
  const btnSound = document.getElementById("btnSound");
  const btnResMode = document.getElementById("btnResMode");
  const btnMapJump = document.getElementById("btnMapJump");
  const zoneBanner = document.getElementById("zoneBanner");
  const zoneBannerSub = document.getElementById("zoneBannerSub");
  const zoneBannerTitle = document.getElementById("zoneBannerTitle");
  const toastEl = document.getElementById("toast");
  const actionPrompt = document.getElementById("actionPrompt");
  const btnInteract = document.getElementById("btnInteract");
  const actionIcon = document.getElementById("actionIcon");
  const actionLabel = document.getElementById("actionLabel");
  const actionHint = document.getElementById("actionHint");
  const encounterFlash = document.getElementById("encounterFlash");

  // Modals
  const mapModal = document.getElementById("mapModal");
  const habitatGrid = document.getElementById("habitatGrid");
  const quizModal = document.getElementById("quizModal");
  const stepNamePill = document.getElementById("stepNamePill");
  const stepTypePill = document.getElementById("stepTypePill");
  const stepSavePill = document.getElementById("stepSavePill");
  const btnFlee = document.getElementById("btnFlee");
  const quizSpotBadge = document.getElementById("quizSpotBadge");
  const quizImage = document.getElementById("quizImage");
  const quizFallback = document.getElementById("quizFallback");
  const quizFallbackText = document.getElementById("quizFallbackText");
  const quizRevealPlate = document.getElementById("quizRevealPlate");
  const quizRevealId = document.getElementById("quizRevealId");
  const quizRevealName = document.getElementById("quizRevealName");
  const quizNewBadge = document.getElementById("quizNewBadge");
  const quizStepBadge = document.getElementById("quizStepBadge");
  const quizQuestion = document.getElementById("quizQuestion");
  const quizSubHint = document.getElementById("quizSubHint");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizCaughtCard = document.getElementById("quizCaughtCard");
  const caughtTypes = document.getElementById("caughtTypes");
  const caughtTip = document.getElementById("caughtTip");
  const caughtDexTotal = document.getElementById("caughtDexTotal");
  const caughtStreak = document.getElementById("caughtStreak");
  const btnCaughtContinue = document.getElementById("btnCaughtContinue");
  const btnCaughtDex = document.getElementById("btnCaughtDex");

  const dexModal = document.getElementById("dexModal");
  const dexTotalCount = document.getElementById("dexTotalCount");
  const dexPercent = document.getElementById("dexPercent");
  const dexStreak = document.getElementById("dexStreak");
  const dexProgressFill = document.getElementById("dexProgressFill");
  const dexHabitatFilter = document.getElementById("dexHabitatFilter");
  const dexSearch = document.getElementById("dexSearch");
  const dexGrid = document.getElementById("dexGrid");
  const btnResetDex = document.getElementById("btnResetDex");

  const dexDetailModal = document.getElementById("dexDetailModal");
  const dexDetailContent = document.getElementById("dexDetailContent");

  const victoryModal = document.getElementById("victoryModal");
  const victoryStats = document.getElementById("victoryStats");
  const btnVictoryDex = document.getElementById("btnVictoryDex");

  // Estado del mundo y del jugador
  const world = buildWorld();
  const player = {
    x: getRoadCenterX(6),
    y: 0,
    z: 6,
    vy: 0,
    vx: 0,
    vz: 0,
    facingZ: 1,
    grounded: true,
    moving: false,
    walkPhase: 0,
    stepTimer: 0,
    invuln: 0
  };

  let gameStarted = false;
  let lastTime = performance.now();
  let elapsed = 0;
  let currentHabitatId = null;
  let nearestSpot = null;
  let activeQuiz = null; // { pokemon, spot, step: "name"|"type"|"done", hadError: bool }
  let particles = [];
  let camShake = 0;
  let toastTimer = null;
  let bannerTimer = null;
  let dexFilter = "all";

  // Precalcular todas las combinaciones únicas de tipos existentes en Gen 1
  const ALL_GEN1_TYPE_COMBOS = Array.from(
    new Set(POKEMON_151.map(p => formatTypesKey(p.types)))
  );
  const SINGLE_TYPE_COMBOS = ALL_GEN1_TYPE_COMBOS.filter(t => !t.includes(" / "));
  const DUAL_TYPE_COMBOS = ALL_GEN1_TYPE_COMBOS.filter(t => t.includes(" / "));

  // Teclas activas y joystick analógico virtual
  const keys = new Set();
  const joystick = {
    active: false,
    pointerId: null,
    x: 0, // -1 a 1
    y: 0  // -1 (arriba) a 1 (abajo)
  };

  function isModalOpen() {
    return (
      !quizModal.classList.contains("hidden") ||
      !dexModal.classList.contains("hidden") ||
      !dexDetailModal.classList.contains("hidden") ||
      !mapModal.classList.contains("hidden") ||
      !victoryModal.classList.contains("hidden")
    );
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getCaughtCount() {
    return Object.keys(saveData.caught).length;
  }

  function getHabitatStats(habitatId) {
    const list = POKEMON_151.filter(p => p.habitat === habitatId);
    const caught = list.filter(p => Boolean(saveData.caught[p.id])).length;
    return { total: list.length, caught };
  }

  function getCandidatesForSpot(spot) {
    // Pokémon del hábitat que además coincidan con este tipo de lugar (arbusto/árbol/charco/roca/lápida)
    let exact = POKEMON_151.filter(
      p => p.habitat === spot.habitatId && p.spots.includes(spot.type)
    );
    if (exact.length === 0) {
      exact = POKEMON_151.filter(p => p.habitat === spot.habitatId);
    }
    return exact;
  }

  function hasUncaughtInSpot(spot) {
    const list = getCandidatesForSpot(spot);
    return list.some(p => !saveData.caught[p.id]);
  }

  function pickPokemonForSpot(spot) {
    const pool = getCandidatesForSpot(spot);
    const uncaught = pool.filter(p => !saveData.caught[p.id]);
    // Alta prioridad a Pokémon nuevos (88%) para que llenar la Pokédex sea súper fluido
    if (uncaught.length > 0 && Math.random() < 0.88) {
      return uncaught[Math.floor(Math.random() * uncaught.length)];
    }
    // Si ya se atraparon los de este spot, intentar alguno faltante del mismo hábitat
    const habitatUncaught = POKEMON_151.filter(
      p => p.habitat === spot.habitatId && !saveData.caught[p.id]
    );
    if (habitatUncaught.length > 0 && Math.random() < 0.55) {
      return habitatUncaught[Math.floor(Math.random() * habitatUncaught.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---- Partículas 3D ----
  function spawnBurst(x, y, z, color, count = 12, speed = 4.5, size = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.8);
      particles.push({
        x, y, z,
        vx: Math.cos(ang) * sp,
        vy: 2.2 + Math.random() * 4.2,
        vz: Math.sin(ang) * sp,
        color,
        size: size * (0.7 + Math.random() * 0.6),
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function showToast(msg, ms = 2400) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), ms);
  }

  function showZoneBanner(habitat) {
    zoneBannerSub.textContent = habitat.subtitle.toUpperCase();
    zoneBannerTitle.textContent = `${habitat.icon} ${habitat.name}`;
    zoneBanner.style.borderColor = habitat.accent;
    zoneBanner.classList.remove("hidden");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => zoneBanner.classList.add("hidden"), 2500);
  }

  // ---- Construir minimapa y dropdowns ----
  function buildUiChrome() {
    minimapTrack.querySelectorAll(".minimap-seg").forEach(n => n.remove());
    minimapButtons.innerHTML = "";
    dexHabitatFilter.innerHTML = `<option value="all">Todos los hábitats</option>`;

    HABITATS.forEach(h => {
      const widthPct = ((h.zEnd - h.zStart) / WORLD_LENGTH) * 100;
      const seg = document.createElement("div");
      seg.className = "minimap-seg";
      seg.style.width = `${widthPct}%`;
      seg.style.background = h.accent;
      seg.title = `${h.icon} ${h.name} (clic para viajar)`;
      seg.addEventListener("click", () => {
        SoundFX.click();
        teleportToHabitat(h.id);
      });
      minimapTrack.insertBefore(seg, minimapPlayer);

      const btn = document.createElement("button");
      btn.className = "minimap-icon-btn";
      btn.textContent = h.icon;
      btn.title = h.name;
      btn.style.width = `${widthPct}%`;
      btn.addEventListener("click", () => {
        SoundFX.click();
        teleportToHabitat(h.id);
      });
      minimapButtons.appendChild(btn);

      const opt = document.createElement("option");
      opt.value = h.id;
      opt.textContent = `${h.icon} ${h.name}`;
      dexHabitatFilter.appendChild(opt);
    });
  }

  function updateHud() {
    const h = getHabitatAtZ(player.z);
    const stats = getHabitatStats(h.id);
    zoneIcon.textContent = h.icon;
    zoneName.textContent = h.name;
    zoneTag.textContent = h.subtitle;
    zoneProgressFill.style.width = `${(stats.caught / stats.total) * 100}%`;
    zoneProgressFill.style.background = h.accent;
    zoneProgressText.textContent = `${stats.caught}/${stats.total}`;

    const total = getCaughtCount();
    hudDexCount.textContent = `${total} / 151`;

    const pct = Math.max(0, Math.min(100, (player.z / WORLD_LENGTH) * 100));
    minimapPlayer.style.left = `${pct}%`;

    if (h.id !== currentHabitatId) {
      currentHabitatId = h.id;
      SoundFX.setBiome(h);
      if (gameStarted) {
        SoundFX.zoneChange();
        showZoneBanner(h);
      }
    }
  }

  function teleportToHabitat(habitatId) {
    const h = HABITAT_BY_ID[habitatId];
    if (!h) return;
    player.z = h.zStart + 5;
    player.x = getRoadCenterX(player.z);
    player.y = 0;
    player.vy = 0;
    player.grounded = true;
    mapModal.classList.add("hidden");
    persistSave();
    updateHud();
    spawnBurst(player.x, getGroundY(player.z) + 1.4, player.z, h.accent, 18, 5, 11);
    showToast(`Viajaste a ${h.icon} ${h.name}`);
  }

  function openMapModal() {
    resetJoystick();
    habitatGrid.innerHTML = "";
    HABITATS.forEach(h => {
      const st = getHabitatStats(h.id);
      const card = document.createElement("button");
      card.className = "habitat-card";
      card.style.setProperty("--hab-color", h.accent);
      card.innerHTML = `
        <div class="hab-card-icon">${h.icon}</div>
        <div class="hab-card-info">
          <div class="hab-card-name">${h.name}</div>
          <div class="hab-card-sub">${h.subtitle}</div>
          <div class="hab-card-bar"><div style="width:${(st.caught / st.total) * 100}%;background:${h.accent}"></div></div>
          <div class="hab-card-count">${st.caught} / ${st.total} capturados</div>
        </div>
      `;
      card.addEventListener("click", () => {
        SoundFX.click();
        teleportToHabitat(h.id);
      });
      habitatGrid.appendChild(card);
    });
    mapModal.classList.remove("hidden");
  }

  // ---- Renderizar imagen Pokémon con fallback automático ----
  function loadPokemonImg(imgEl, fallbackEl, fallbackTextEl, pokemon) {
    imgEl.classList.remove("hidden");
    fallbackEl.classList.add("hidden");
    fallbackEl.style.background = `radial-gradient(circle at 30% 30%, #ffffff55, ${pokemon.color})`;
    fallbackTextEl.textContent = formatDexId(pokemon.id);

    let triedSprite = false;
    imgEl.onerror = () => {
      if (!triedSprite) {
        triedSprite = true;
        imgEl.src = getPokemonSpriteUrl(pokemon.id);
      } else {
        imgEl.classList.add("hidden");
        fallbackEl.classList.remove("hidden");
      }
    };
    imgEl.src = getPokemonArtUrl(pokemon.id);
  }

  function renderTypeChip(typeName) {
    const meta = POKEMON_TYPES[typeName] || { color: "#94A3B8", dark: "#475569", icon: "•" };
    return `<span class="type-chip" style="background:${meta.color};border-color:${meta.dark}">${meta.icon} ${typeName}</span>`;
  }

  // ---- Buscar en un lugar interactivo (arbusto, árbol, charco, roca, lápida) ----
  function triggerSearch() {
    if (!gameStarted || isModalOpen() || !nearestSpot) return;
    const spot = nearestSpot;
    if (spot.cooldown > 0) return;

    spot.shakeTime = 0.45;
    spot.cooldown = 5.5;
    camShake = 0.9;
    SoundFX.search(spot.type);

    const pColor =
      spot.type === "charco" ? "#38BDF8" :
      spot.type === "roca" ? "#CBD5E1" :
      spot.type === "lapida" ? "#C084FC" : "#4ADE80";
    spawnBurst(spot.x, spot.y + 1.2, spot.z, pColor, 18, 5.2, 11);

    const pokemon = pickPokemonForSpot(spot);
    // Flash retro estilo encuentro N64
    encounterFlash.classList.remove("hidden");
    encounterFlash.classList.add("flash-active");
    SoundFX.encounter();

    setTimeout(() => {
      encounterFlash.classList.remove("flash-active");
      encounterFlash.classList.add("hidden");
      openQuiz(pokemon, spot);
    }, 280);
  }

  // ---- Quiz de 2 pasos (1: Nombre -> 2: Tipo -> 3: Guardar en Pokédex) ----
  function openQuiz(pokemon, spot) {
    resetJoystick();
    activeQuiz = {
      pokemon,
      spot,
      step: "name",
      hadError: false
    };

    const h = HABITAT_BY_ID[spot.habitatId];
    const sm = SPOT_META[spot.type];
    const alreadyCaught = Boolean(saveData.caught[pokemon.id]);

    quizSpotBadge.textContent = `${sm.icon} ${sm.label} • ${h.name}`;
    quizNewBadge.classList.toggle("hidden", alreadyCaught);
    quizRevealPlate.classList.add("hidden");
    quizCaughtCard.classList.add("hidden");
    quizFeedback.classList.add("hidden");
    quizOptions.classList.remove("hidden");
    btnFlee.classList.remove("hidden");

    stepNamePill.className = "step-pill active";
    stepTypePill.className = "step-pill";
    stepSavePill.className = "step-pill";

    loadPokemonImg(quizImage, quizFallback, quizFallbackText, pokemon);
    setupNameQuestion();
    quizModal.classList.remove("hidden");
  }

  function setupNameQuestion() {
    const p = activeQuiz.pokemon;
    quizStepBadge.textContent = "¡Un Pokémon salvaje apareció!";
    quizQuestion.textContent = "¿Cuál es el nombre de este Pokémon?";
    quizSubHint.textContent = "Elige el nombre correcto entre las 4 opciones.";
    quizFeedback.classList.add("hidden");

    const distractors = shuffle(POKEMON_151.filter(other => other.id !== p.id)).slice(0, 3);
    const options = shuffle([p, ...distractors]);

    quizOptions.innerHTML = "";
    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt-btn";
      btn.textContent = opt.name;
      btn.addEventListener("click", () => handleNameAnswer(opt.id === p.id, btn));
      quizOptions.appendChild(btn);
    });
  }

  function handleNameAnswer(isCorrect, btn) {
    if (!activeQuiz || activeQuiz.step !== "name") return;
    if (isCorrect) {
      SoundFX.correct();
      btn.classList.add("opt-correct");
      Array.from(quizOptions.children).forEach(b => (b.disabled = true));

      quizRevealId.textContent = formatDexId(activeQuiz.pokemon.id);
      quizRevealName.textContent = activeQuiz.pokemon.name;
      quizRevealPlate.classList.remove("hidden");

      quizFeedback.textContent = `✅ ¡Correcto! Es ${activeQuiz.pokemon.name}. Ahora dinos su tipo.`;
      quizFeedback.className = "quiz-feedback feedback-ok";
      quizFeedback.classList.remove("hidden");

      stepNamePill.className = "step-pill done";
      stepTypePill.className = "step-pill active";
      activeQuiz.step = "transition";

      setTimeout(() => {
        if (!activeQuiz) return;
        activeQuiz.step = "type";
        setupTypeQuestion();
      }, 750);
    } else {
      SoundFX.wrong();
      activeQuiz.hadError = true;
      saveData.streak = 0;
      btn.classList.add("opt-wrong");
      btn.disabled = true;
      quizFeedback.textContent = "❌ Ese no es su nombre. ¡Intenta con otra opción!";
      quizFeedback.className = "quiz-feedback feedback-err";
      quizFeedback.classList.remove("hidden");
    }
  }

  function setupTypeQuestion() {
    const p = activeQuiz.pokemon;
    const correctKey = formatTypesKey(p.types);
    const isDual = p.types.length > 1;

    quizStepBadge.textContent = `¡Muy bien! ${formatDexId(p.id)} ${p.name}`;
    quizQuestion.textContent = "¿Qué tipo de Pokémon es?";
    quizSubHint.textContent = isDual
      ? "Pista: Este Pokémon tiene 2 tipos (tipo doble)."
      : "Pista: Este Pokémon tiene 1 tipo (tipo simple).";
    quizFeedback.classList.add("hidden");

    const sourcePool = isDual ? DUAL_TYPE_COMBOS : SINGLE_TYPE_COMBOS;
    let distractors = shuffle(sourcePool.filter(k => k !== correctKey)).slice(0, 3);
    if (distractors.length < 3) {
      const extra = shuffle(ALL_GEN1_TYPE_COMBOS.filter(k => k !== correctKey && !distractors.includes(k)));
      distractors = distractors.concat(extra.slice(0, 3 - distractors.length));
    }
    const options = shuffle([correctKey, ...distractors]);

    quizOptions.innerHTML = "";
    options.forEach(optKey => {
      const parts = optKey.split(" / ");
      const btn = document.createElement("button");
      btn.className = "quiz-opt-btn opt-types";
      btn.innerHTML = parts.map(renderTypeChip).join("");
      btn.addEventListener("click", () => handleTypeAnswer(optKey === correctKey, btn));
      quizOptions.appendChild(btn);
    });
  }

  function handleTypeAnswer(isCorrect, btn) {
    if (!activeQuiz || activeQuiz.step !== "type") return;
    const p = activeQuiz.pokemon;
    const spot = activeQuiz.spot;

    if (isCorrect) {
      SoundFX.capture();
      btn.classList.add("opt-correct");
      Array.from(quizOptions.children).forEach(b => (b.disabled = true));
      activeQuiz.step = "done";

      // Registrar en la Pokédex
      const wasNew = !saveData.caught[p.id];
      if (!activeQuiz.hadError) {
        saveData.streak += 1;
        if (saveData.streak > saveData.bestStreak) saveData.bestStreak = saveData.streak;
      }
      saveData.caught[p.id] = {
        firstTry: !activeQuiz.hadError,
        spot: spot.type,
        habitat: spot.habitatId,
        caughtAt: Date.now()
      };
      persistSave();
      updateHud();

      stepTypePill.className = "step-pill done";
      stepSavePill.className = "step-pill done";

      const h = HABITAT_BY_ID[spot.habitatId];
      const sm = SPOT_META[spot.type];
      const total = getCaughtCount();

      quizStepBadge.textContent = wasNew ? "🎉 ¡NUEVO EN LA POKÉDEX!" : "✨ ¡Atrapado nuevamente!";
      quizQuestion.textContent = `${formatDexId(p.id)} ${p.name}`;
      quizSubHint.textContent = "";
      quizFeedback.classList.add("hidden");
      quizOptions.classList.add("hidden");
      btnFlee.classList.add("hidden");

      caughtTypes.innerHTML = p.types.map(renderTypeChip).join("");
      caughtTip.textContent = `Encontrado en ${sm.icon} ${sm.label} de ${h.icon} ${h.name}.`;
      caughtDexTotal.textContent = `${total}/151`;
      caughtStreak.textContent = `${saveData.streak}`;
      quizCaughtCard.classList.remove("hidden");

      // Confeti 3D en el mundo detrás
      spawnBurst(player.x, getGroundY(player.z) + 2.2, player.z, "#FACC15", 16, 6, 12);
      spawnBurst(player.x, getGroundY(player.z) + 2.2, player.z, "#38BDF8", 12, 5.5, 11);
      spawnBurst(player.x, getGroundY(player.z) + 2.2, player.z, "#4ADE80", 12, 5.5, 11);

      // Si completó los 151!
      if (total >= 151 && !saveData.victoryShown) {
        saveData.victoryShown = true;
        persistSave();
        setTimeout(() => {
          closeQuiz();
          openVictoryModal();
        }, 1200);
      }
    } else {
      SoundFX.wrong();
      activeQuiz.hadError = true;
      saveData.streak = 0;
      btn.classList.add("opt-wrong");
      btn.disabled = true;
      quizFeedback.textContent = "❌ No es ese tipo. ¡Vuelve a intentarlo!";
      quizFeedback.className = "quiz-feedback feedback-err";
      quizFeedback.classList.remove("hidden");
    }
  }

  function closeQuiz() {
    activeQuiz = null;
    quizModal.classList.add("hidden");
  }

  function openVictoryModal() {
    SoundFX.victory();
    const firstTries = Object.values(saveData.caught).filter(c => c.firstTry).length;
    victoryStats.innerHTML = `
      <div><strong>151 / 151</strong><span>Pokédex Completa</span></div>
      <div><strong>${firstTries}</strong><span>Aciertos al 1º intento</span></div>
      <div><strong>${saveData.bestStreak}</strong><span>Mejor Racha</span></div>
    `;
    victoryModal.classList.remove("hidden");
  }

  // ---- Pokédex Modal ----
  function openPokedex() {
    resetJoystick();
    renderPokedex();
    dexModal.classList.remove("hidden");
  }

  function renderPokedex() {
    const total = getCaughtCount();
    const pct = Math.round((total / 151) * 100);
    dexTotalCount.textContent = total;
    dexPercent.textContent = `${pct}%`;
    dexStreak.textContent = saveData.streak;
    dexProgressFill.style.width = `${pct}%`;

    const habFilter = dexHabitatFilter.value;
    const query = dexSearch.value.trim().toLowerCase();

    const list = POKEMON_151.filter(p => {
      const isCaught = Boolean(saveData.caught[p.id]);
      if (dexFilter === "caught" && !isCaught) return false;
      if (dexFilter === "missing" && isCaught) return false;
      if (habFilter !== "all" && p.habitat !== habFilter) return false;
      if (query) {
        const idStr = String(p.id);
        const matchName = isCaught && p.name.toLowerCase().includes(query);
        const matchId = idStr.includes(query) || formatDexId(p.id).includes(query);
        if (!matchName && !matchId) return false;
      }
      return true;
    });

    dexGrid.innerHTML = "";
    if (list.length === 0) {
      dexGrid.innerHTML = `<div class="dex-empty">No hay Pokémon con ese filtro todavía.</div>`;
      return;
    }

    list.forEach(p => {
      const isCaught = Boolean(saveData.caught[p.id]);
      const h = HABITAT_BY_ID[p.habitat];
      const spotLabel = p.spots.map(s => SPOT_META[s].icon).join(" ");
      const card = document.createElement("button");
      card.className = `dex-card ${isCaught ? "caught" : "missing"}`;

      if (isCaught) {
        card.innerHTML = `
          <div class="dex-card-id">${formatDexId(p.id)}</div>
          <div class="dex-img-wrap">
            <img loading="lazy" alt="${p.name}" />
            <div class="dex-fallback hidden" style="background:${p.color}">${formatDexId(p.id)}</div>
          </div>
          <div class="dex-card-name">${p.name}</div>
          <div class="dex-card-types">${p.types.map(t => `<span class="mini-dot" style="background:${POKEMON_TYPES[t].color}" title="${t}"></span>`).join("")}</div>
        `;
        const img = card.querySelector("img");
        const fb = card.querySelector(".dex-fallback");
        loadPokemonImg(img, fb, fb, p);
        card.addEventListener("click", () => {
          SoundFX.click();
          openDexDetail(p);
        });
      } else {
        card.innerHTML = `
          <div class="dex-card-id">${formatDexId(p.id)}</div>
          <div class="dex-mystery">?</div>
          <div class="dex-card-name">???</div>
          <div class="dex-card-hint">${h.icon} ${spotLabel}</div>
        `;
        card.addEventListener("click", () => {
          SoundFX.click();
          showToast(`Pista ${formatDexId(p.id)}: Busca en ${p.spots.map(s => SPOT_META[s].label).join(" / ")} de ${h.name}`);
        });
      }

      dexGrid.appendChild(card);
    });
  }

  function openDexDetail(p) {
    const info = saveData.caught[p.id];
    const h = HABITAT_BY_ID[p.habitat];
    const spotText = p.spots.map(s => `${SPOT_META[s].icon} ${SPOT_META[s].label}`).join(" • ");

    dexDetailContent.innerHTML = `
      <div class="detail-head">
        <div class="detail-img-box" style="border-color:${p.color}">
          <img id="detailImg" alt="${p.name}" />
          <div id="detailFb" class="quiz-fallback hidden">
            <div class="fallback-ball"></div>
            <div id="detailFbText" class="fallback-text"></div>
          </div>
        </div>
        <div class="detail-meta">
          <div class="detail-id">${formatDexId(p.id)} • 1ª Generación</div>
          <h2 class="detail-name">${p.name}</h2>
          <div class="detail-types">${p.types.map(renderTypeChip).join("")}</div>
        </div>
      </div>
      <div class="detail-rows">
        <div class="detail-row"><span>Hábitat</span><strong>${h.icon} ${h.name}</strong></div>
        <div class="detail-row"><span>Dónde buscarlo</span><strong>${spotText}</strong></div>
        <div class="detail-row"><span>Resultado</span><strong>${info && info.firstTry ? "⭐ Acierto al 1º intento" : "✓ Registrado"}</strong></div>
      </div>
      <button id="btnGoHabitat" class="btn-n64 btn-primary" style="width:100%;margin-top:12px;">
        🧭 Ir a ${h.name}
      </button>
    `;

    loadPokemonImg(
      document.getElementById("detailImg"),
      document.getElementById("detailFb"),
      document.getElementById("detailFbText"),
      p
    );
    document.getElementById("btnGoHabitat").addEventListener("click", () => {
      SoundFX.click();
      dexDetailModal.classList.add("hidden");
      dexModal.classList.add("hidden");
      teleportToHabitat(h.id);
    });
    dexDetailModal.classList.remove("hidden");
  }

  // ---- Loop principal de física y renderizado ----
  function update(dt) {
    elapsed += dt;
    if (camShake > 0) camShake = Math.max(0, camShake - dt * 3.5);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);

    // Actualizar cooldowns y vibraciones de spots
    for (let i = 0; i < world.spots.length; i++) {
      const sp = world.spots[i];
      if (sp.cooldown > 0) sp.cooldown = Math.max(0, sp.cooldown - dt);
      if (sp.shakeTime > 0) sp.shakeTime = Math.max(0, sp.shakeTime - dt);
    }

    // Actualizar partículas 3D
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vy -= 12 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Si estamos en pantalla título, mover suavemente la cámara demo
    if (!gameStarted) {
      player.z = 8 + Math.sin(elapsed * 0.2) * 3;
      player.x = getRoadCenterX(player.z) + Math.sin(elapsed * 0.45) * 1.4;
      player.moving = true;
      player.walkPhase += dt * 5;
      return;
    }

    if (isModalOpen()) {
      player.moving = false;
      return;
    }

    // Movimiento del jugador (teclado + joystick analógico 360°)
    let moveX = 0;
    let moveZ = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) moveX -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) moveX += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) moveZ += 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) moveZ -= 1;

    if (joystick.active) {
      moveX += joystick.x;
      moveZ -= joystick.y; // En pantalla arriba es Y negativo, en mundo 3D avanzar es +Z
    }

    const speed = 13.5;
    const rawMag = Math.hypot(moveX, moveZ);
    if (rawMag > 0.01) {
      const clampedMag = Math.min(1, rawMag);
      moveX = (moveX / rawMag) * clampedMag;
      moveZ = (moveZ / rawMag) * clampedMag;
      player.moving = true;
      if (Math.abs(moveZ) > 0.08) player.facingZ = moveZ > 0 ? 1 : -1;
      player.walkPhase += dt * (7 + 7 * clampedMag);
      player.stepTimer -= dt * clampedMag;
      if (player.grounded && player.stepTimer <= 0) {
        SoundFX.step();
        player.stepTimer = 0.24;
      }
    } else {
      player.moving = false;
    }

    const nextX = player.x + moveX * speed * dt;
    const nextZ = Math.max(2, Math.min(WORLD_LENGTH - 3, player.z + moveZ * speed * dt));

    // Mantener dentro del ancho del pasillo curvado
    const center = getRoadCenterX(nextZ);
    player.x = Math.max(center - CORRIDOR_HALF_WIDTH + 1.2, Math.min(center + CORRIDOR_HALF_WIDTH - 1.2, nextX));
    player.z = nextZ;

    // Física de salto y gravedad
    player.vy -= 30 * dt;
    player.y += player.vy * dt;
    if (player.y <= 0) {
      if (!player.grounded && player.vy < -5) {
        SoundFX.land();
        spawnBurst(player.x, getGroundY(player.z) + 0.15, player.z, "#E2E8F0", 6, 2.5, 8);
      }
      player.y = 0;
      player.vy = 0;
      player.grounded = true;
    }

    // Colisión con obstáculos (se pueden saltar limpiamente!)
    for (let i = 0; i < world.obstacles.length; i++) {
      const o = world.obstacles[i];
      if (Math.abs(o.z - player.z) > 1.2) continue;
      const dx = Math.abs(player.x - o.x);
      const dz = Math.abs(player.z - o.z);
      if (dx < o.w * 0.5 + 0.35 && dz < o.d * 0.5 + 0.35 && player.y < o.h * 0.72) {
        // Si es grieta de lava o golpe en el suelo, pequeño rebote atrás
        if (player.invuln <= 0) {
          SoundFX.bump();
          camShake = 0.8;
          player.invuln = 0.7;
          spawnBurst(player.x, getGroundY(player.z) + 0.8, player.z, o.color, 8, 3.8, 9);
        }
        player.z = Math.max(2, o.z - (moveZ >= 0 ? o.d * 0.5 + 0.75 : -(o.d * 0.5 + 0.75)));
        if (moveX !== 0) {
          player.x += moveX > 0 ? -0.45 : 0.45;
        }
      }
    }

    // Detectar lugar interactivo más cercano (arbusto, árbol, charco, roca, lápida)
    let best = null;
    let bestDist = 4.2;
    for (let i = 0; i < world.spots.length; i++) {
      const sp = world.spots[i];
      if (sp.cooldown > 0) continue;
      const d = Math.hypot(sp.x - player.x, sp.z - player.z);
      if (d < bestDist) {
        bestDist = d;
        best = sp;
      }
    }
    nearestSpot = best;

    if (nearestSpot) {
      const meta = SPOT_META[nearestSpot.type];
      actionIcon.textContent = meta.icon;
      actionLabel.textContent = meta.verb;
      actionHint.textContent = hasUncaughtInSpot(nearestSpot)
        ? "✨ ¡Puede esconder un Pokémon NUEVO!"
        : "🍃 Algo se mueve aquí...";
      actionPrompt.classList.remove("hidden");
    } else {
      actionPrompt.classList.add("hidden");
    }

    updateHud();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    Engine3D.renderFrame(ctx, {
      player,
      world,
      particles,
      time: elapsed,
      nearestSpot,
      camShake,
      hasUncaughtInSpot
    });

    requestAnimationFrame(loop);
  }

  // ---- Controles e Interacciones ----
  function doJump() {
    if (!gameStarted || isModalOpen()) return;
    if (player.grounded) {
      player.vy = 11.4;
      player.grounded = false;
      SoundFX.jump();
      spawnBurst(player.x, getGroundY(player.z) + 0.15, player.z, "#FFFFFF", 7, 2.8, 8);
    }
  }

  window.addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      if (document.activeElement !== dexSearch) e.preventDefault();
    }
    keys.add(e.code);

    if (!gameStarted) return;

    if (e.code === "Escape") {
      if (!dexDetailModal.classList.contains("hidden")) dexDetailModal.classList.add("hidden");
      else if (!dexModal.classList.contains("hidden")) dexModal.classList.add("hidden");
      else if (!mapModal.classList.contains("hidden")) mapModal.classList.add("hidden");
      else if (!victoryModal.classList.contains("hidden")) victoryModal.classList.add("hidden");
      return;
    }

    if (e.code === "KeyP" || e.code === "Tab") {
      e.preventDefault();
      if (quizModal.classList.contains("hidden")) {
        if (dexModal.classList.contains("hidden")) openPokedex();
        else dexModal.classList.add("hidden");
      }
      return;
    }

    if (e.code === "Space") doJump();
    if (e.code === "KeyE" || e.code === "Enter") {
      if (!isModalOpen() && nearestSpot) triggerSearch();
    }
  });

  window.addEventListener("keyup", e => {
    keys.delete(e.code);
  });

  // Joystick analógico virtual (soporte multi-touch y ratón)
  const joystickBase = document.getElementById("joystickBase");
  const joystickKnob = document.getElementById("joystickKnob");
  const JOY_MAX_RADIUS = 40;
  const JOY_DEADZONE = 0.12;

  function updateJoystickFromEvent(ev) {
    const rect = joystickBase.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = ev.clientX - cx;
    let dy = ev.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_MAX_RADIUS) {
      dx = (dx / dist) * JOY_MAX_RADIUS;
      dy = (dy / dist) * JOY_MAX_RADIUS;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;

    const normDist = Math.min(1, dist / JOY_MAX_RADIUS);
    if (normDist < JOY_DEADZONE) {
      joystick.x = 0;
      joystick.y = 0;
    } else {
      const scaled = (normDist - JOY_DEADZONE) / (1 - JOY_DEADZONE);
      joystick.x = (dx / (dist || 1)) * scaled;
      joystick.y = (dy / (dist || 1)) * scaled;
    }
  }

  function resetJoystick() {
    joystick.active = false;
    joystick.pointerId = null;
    joystick.x = 0;
    joystick.y = 0;
    joystickKnob.classList.remove("dragging");
    joystickKnob.style.transform = "translate(0px, 0px)";
  }

  joystickBase.addEventListener("pointerdown", ev => {
    ev.preventDefault();
    if (joystick.active) return;
    joystick.active = true;
    joystick.pointerId = ev.pointerId;
    joystickKnob.classList.add("dragging");
    try { joystickBase.setPointerCapture(ev.pointerId); } catch {}
    updateJoystickFromEvent(ev);
  });

  joystickBase.addEventListener("pointermove", ev => {
    if (!joystick.active || ev.pointerId !== joystick.pointerId) return;
    ev.preventDefault();
    updateJoystickFromEvent(ev);
  });

  const endJoystick = ev => {
    if (ev.pointerId !== joystick.pointerId) return;
    resetJoystick();
  };
  joystickBase.addEventListener("pointerup", endJoystick);
  joystickBase.addEventListener("pointercancel", endJoystick);
  window.addEventListener("blur", resetJoystick);
  document.getElementById("btnTouchJump").addEventListener("pointerdown", e => {
    e.preventDefault();
    doJump();
  });
  document.getElementById("btnTouchSearch").addEventListener("pointerdown", e => {
    e.preventDefault();
    if (nearestSpot) triggerSearch();
    else showToast("Acércate a un arbusto, árbol, charco, roca o lápida.");
  });

  btnInteract.addEventListener("click", triggerSearch);
  btnOpenDex.addEventListener("click", () => { SoundFX.click(); openPokedex(); });
  btnMapJump.addEventListener("click", () => { SoundFX.click(); openMapModal(); });
  btnSound.addEventListener("click", () => {
    const muted = SoundFX.toggleMute();
    btnSound.textContent = muted ? "🔇" : "🔊";
  });
  btnResMode.addEventListener("click", () => {
    SoundFX.click();
    const next = !Engine3D.getN64Mode();
    Engine3D.setN64Mode(next, canvas);
    btnResMode.textContent = next ? "N64" : "HD";
    showToast(next ? "Modo visual: 64-bits Clásico" : "Modo visual: HD Nítido");
  });

  // Quiz actions
  btnFlee.addEventListener("click", () => {
    SoundFX.click();
    closeQuiz();
    showToast("El Pokémon se escapó. ¡Sigue buscando!");
  });
  btnCaughtContinue.addEventListener("click", () => {
    SoundFX.click();
    closeQuiz();
  });
  btnCaughtDex.addEventListener("click", () => {
    SoundFX.click();
    closeQuiz();
    openPokedex();
  });
  btnVictoryDex.addEventListener("click", () => {
    SoundFX.click();
    victoryModal.classList.add("hidden");
    openPokedex();
  });

  // Cierre genérico de modales
  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      SoundFX.click();
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  // Filtros de la Pokédex
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      SoundFX.click();
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      dexFilter = btn.dataset.filter;
      renderPokedex();
    });
  });
  dexHabitatFilter.addEventListener("change", renderPokedex);
  dexSearch.addEventListener("input", renderPokedex);

  btnResetDex.addEventListener("click", () => {
    if (confirm("¿Seguro que quieres borrar toda tu Pokédex y empezar desde cero?")) {
      saveData = defaultSave();
      persistSave();
      player.z = 6;
      player.x = getRoadCenterX(6);
      updateHud();
      renderPokedex();
      showToast("Partida reiniciada. ¡Buena suerte!");
    }
  });

  // Pantalla de inicio
  function startGame(resume = false) {
    SoundFX.init();
    SoundFX.click();
    SoundFX.startBgm();
    titleScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    gameStarted = true;
    if (resume) {
      player.z = Math.max(4, Math.min(WORLD_LENGTH - 5, saveData.playerZ || 6));
      player.x = getRoadCenterX(player.z);
    } else {
      player.z = 6;
      player.x = getRoadCenterX(6);
    }
    currentHabitatId = null;
    updateHud();
    showToast("¡Explora arbustos, árboles y charcos! Pulsa [E] para buscar.", 3400);
  }

  btnStart.addEventListener("click", () => startGame(false));
  btnContinue.addEventListener("click", () => startGame(true));

  // Inicialización
  function init() {
    buildUiChrome();
    Engine3D.resize(canvas);
    window.addEventListener("resize", () => Engine3D.resize(canvas));

    const caught = getCaughtCount();
    if (caught > 0) {
      continueCount.textContent = caught;
      btnContinue.classList.remove("hidden");
    }

    updateHud();
    requestAnimationFrame(loop);
  }

  init();
})();
