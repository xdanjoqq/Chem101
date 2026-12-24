// Chem101 — Chemistry App for Newbies

const STORAGE_KEY = "chem101_state_v1";
const LEGACY_STORAGE_KEY = "danjo_chem_state_v1";

const DEFAULT_STATE = {
  theme: "light",
  bgTheme: "none", // "none" | "snow" | "gradient" | "anime"
  snowOverlay: false,
  gradStart: "#16a34a",
  gradEnd: "#3b82f6",
  difficulty: "medium", // "easy" | "medium" | "hard"
  lang: "en",
  streak: 0,
  bestStreak: 0,
  answered: 0,
  correct: 0,
  ionStatus: {}, // { [ionId]: "again" | "learning" | "mastered" }
  chats: [], // [{ id, title, messages: [{ id, role: "user"|"bot", text }] }]
  activeChatId: null
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      ionStatus: parsed.ionStatus || {}
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors (private browsing, etc.)
  }
}

// ---------- Formatting Helpers ----------

function formatFormulaHTML(formula) {
  return formula.replace(/(\d+)/g, "<sub>$1</sub>");
}

function formatChargeText(charge) {
  if (charge === 1) return "+";
  if (charge === -1) return "−";
  if (charge > 1) return `${charge}+`;
  return `${Math.abs(charge)}−`;
}

function formatIonHTML(ion) {
  return `${formatFormulaHTML(ion.formula)}<sup>${formatChargeText(ion.charge)}</sup>`;
}

function formatIonPlain(ion) {
  const c = ion.charge === 1 ? "+" : ion.charge === -1 ? "-" : ion.charge > 1 ? `${ion.charge}+` : `${Math.abs(ion.charge)}-`;
  return `${ion.formula}^${c}`;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ---------- Answer Normalization ----------

const SUBSCRIPT_MAP = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
  "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
  "⁺": "+", "⁻": "-", "−": "-"
};

function toAsciiChem(str) {
  return str.replace(/[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻−]/g, (ch) => SUBSCRIPT_MAP[ch] || ch);
}

function normalizeName(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*\(\s*/g, "(")
    .replace(/\s*\)\s*/g, ")");
}

// Parses strings like "SO4 2-", "SO4^2-", "so4-2", "SO₄²⁻", "NH4+", "Hg2 2+"
function parseIonInput(raw) {
  const cleaned = toAsciiChem(raw).trim().replace(/\s+/g, "").replace(/\^/g, "");
  if (!cleaned) return null;

  // Try trailing sign with optional number: e.g. SO42- or SO4-
  const matchEndSign = cleaned.match(/^([A-Za-z0-9()]+?)([+-])(\d*)$/);
  // Better: handle formula ending in digits followed by charge digit + sign (e.g. SO42- vs SO4-2)
  let formula = "";
  let charge = null;

  const altOrder = cleaned.match(/^([A-Za-z0-9()]+?)([+-])(\d+)$/);
  if (altOrder) {
    formula = altOrder[1];
    charge = (altOrder[2] === "-" ? -1 : 1) * parseInt(altOrder[3], 10);
  } else {
    const trailingCharge = cleaned.match(/^([A-Za-z0-9()]+?)(\d*)([+-])$/);
    if (trailingCharge) {
      formula = trailingCharge[1];
      const mag = trailingCharge[2] ? parseInt(trailingCharge[2], 10) : 1;
      charge = (trailingCharge[3] === "-" ? -1 : 1) * mag;
    } else if (matchEndSign) {
      formula = matchEndSign[1];
      charge = matchEndSign[2] === "-" ? -1 : 1;
    } else {
      return { formula: cleaned.toLowerCase(), charge: null, rawCleaned: cleaned };
    }
  }

  return { formula: formula.toLowerCase(), charge, rawCleaned: cleaned };
}

function checkIonFormulaAnswer(rawInput, ion) {
  const spaced = toAsciiChem(rawInput).trim();
  if (!spaced) return { ok: false, reason: "Please enter a formula and charge." };

  const validFormulas = [ion.formula, ...(ion.altFormulas || [])];

  // Handle inputs with space or ^ clearly separating formula and charge
  const sepMatch = spaced.match(/^([A-Za-z0-9()]+)(?:\s+|\^)\s*([+-]?\d*[+-]?)$/);
  if (sepMatch) {
    const f = sepMatch[1].toLowerCase();
    const cRaw = sepMatch[2];
    let c = null;
    if (/^[+-]\d+$/.test(cRaw)) {
      c = parseInt(cRaw, 10);
    } else if (/^\d+[+-]$/.test(cRaw)) {
      c = (cRaw.endsWith("-") ? -1 : 1) * parseInt(cRaw.slice(0, -1), 10);
    } else if (cRaw === "+") {
      c = 1;
    } else if (cRaw === "-") {
      c = -1;
    }

    const formulaMatch = validFormulas.some((vf) => vf.toLowerCase() === f);
    if (formulaMatch && c === ion.charge) return { ok: true };
    if (formulaMatch && c !== null && c !== ion.charge) {
      return { ok: false, reason: `Right atoms, wrong charge! Expected ${formatChargeText(ion.charge)}.` };
    }
    if (formulaMatch && c === null) {
      return { ok: false, reason: "Don't forget to include the charge!" };
    }
    return { ok: false, reason: "Check the atoms or subscripts in the formula." };
  }

  // Handle compact inputs without space like "SO42-", "SO4-2", "NH4+"
  const compact = spaced.replace(/\s+/g, "").replace(/\^/g, "").toLowerCase();
  const cSuffix = ion.charge === 1 ? ["+"] : ion.charge === -1 ? ["-"] :
    ion.charge > 1 ? [`${ion.charge}+`, `+${ion.charge}`] : [`${Math.abs(ion.charge)}-`, `-${Math.abs(ion.charge)}`];

  for (const vf of validFormulas) {
    const vfl = vf.toLowerCase();
    for (const suf of cSuffix) {
      if (compact === vfl + suf) return { ok: true };
    }
    if (compact === vfl) {
      return { ok: false, reason: "Right formula, but don't forget the charge!" };
    }
  }

  // Fallback check if formula matches with wrong charge
  const parsed = parseIonInput(rawInput);
  if (parsed && validFormulas.some((vf) => vf.toLowerCase() === parsed.formula)) {
    return { ok: false, reason: `Right atoms, wrong charge! Expected ${formatChargeText(ion.charge)}.` };
  }

  return { ok: false, reason: "Not quite — double-check the element symbols, subscripts, and charge." };
}

function normalizeCompoundFormula(raw) {
  return toAsciiChem(raw).trim().replace(/\s+/g, "").toLowerCase();
}

// ---------- Compound Builder (GCD Balancing) ----------

function buildIonicCompound(cation, anion) {
  const g = gcd(cation.charge, Math.abs(anion.charge));
  const cCount = Math.abs(anion.charge) / g;
  const aCount = cation.charge / g;

  const cPart = cCount > 1
    ? (cation.polyatomic ? `(${cation.formula})${cCount}` : `${cation.formula}${cCount}`)
    : cation.formula;

  const isPolyAnion = anion.polyatomic !== false && /[A-Z].*[A-Z]|[A-Z]\d/.test(anion.formula);
  const aPart = aCount > 1
    ? (isPolyAnion ? `(${anion.formula})${aCount}` : `${anion.formula}${aCount}`)
    : anion.formula;

  const formula = cPart + aPart;
  const name = `${cation.name} ${anion.name}`;

  const breakdown =
    `${cation.name} (${cation.formula}${formatChargeText(cation.charge)}) × ${cCount} = +${cation.charge * cCount}; ` +
    `${anion.name} (${anion.formula}${formatChargeText(anion.charge)}) × ${aCount} = ${anion.charge * aCount}. ` +
    `Total charge = 0.`;

  return {
    formula,
    name,
    altNames: anion.altNames ? anion.altNames.map((n) => `${cation.name} ${n}`) : [],
    altFormulas: anion.altFormulas ? anion.altFormulas.map((af) => {
      const altA = aCount > 1 ? `(${af})${aCount}` : af;
      return cPart + altA;
    }) : [],
    breakdown,
    hint: cation.roman
      ? `Transition metal — include the Roman numeral (${cation.roman}) matching its +${cation.charge} charge.`
      : `Balance total positive and negative charges to zero.`
  };
}

// ---------- Appearance, Theme, Snow & Language ----------

let snowAnimId = null;
let snowflakes = [];

function initTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  document.querySelectorAll("#appearance-control .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.appearance === state.theme);
  });
  applyBgTheme();
  applyDifficultyUI();
  applyLanguage();
}

function getAllowedIonCategoriesByDifficulty() {
  if (state.difficulty === "easy") return new Set(["core"]);
  if (state.difficulty === "medium") return new Set(["core", "halogen", "sulfur-phosphorus"]);
  return new Set(["core", "halogen", "sulfur-phosphorus", "nitrogen-carbon", "metal-other"]);
}

function getAllowedVseprShapes() {
  if (typeof VSEPR_SHAPES === "undefined") return [];
  if (state.difficulty === "easy") return VSEPR_SHAPES.filter((s) => s.difficulty === "easy");
  if (state.difficulty === "medium") return VSEPR_SHAPES.filter((s) => s.difficulty !== "hard");
  return [...VSEPR_SHAPES];
}

function applyDifficultyUI() {
  const diff = state.difficulty || "medium";
  document.querySelectorAll("#difficulty-control .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.difficulty === diff);
  });
  const hintEl = document.getElementById("difficulty-hint");
  if (hintEl && typeof t === "function") {
    const hintKey = diff === "easy" ? "diffHintEasy" : diff === "hard" ? "diffHintHard" : "diffHintMedium";
    hintEl.textContent = t(hintKey);
  }
  const badge = document.getElementById("vsepr-diff-badge");
  if (badge) {
    badge.className = `diff-badge diff-${diff}`;
    badge.textContent = typeof t === "function"
      ? t(diff === "easy" ? "diffEasy" : diff === "hard" ? "diffHard" : "diffMedium")
      : capitalize(diff);
  }
}

function applyBgTheme() {
  const bg = state.bgTheme || "none";
  const showSnow = bg === "snow" || Boolean(state.snowOverlay && (bg === "gradient" || bg === "anime"));
  document.body.classList.toggle("theme-snow", showSnow);
  document.body.classList.toggle("theme-gradient", bg === "gradient");
  document.body.classList.toggle("theme-anime", bg === "anime");
  document.documentElement.classList.toggle("theme-gradient", bg === "gradient");
  document.documentElement.classList.toggle("theme-anime", bg === "anime");

  document.documentElement.style.setProperty("--grad-1", state.gradStart || "#16a34a");
  document.documentElement.style.setProperty("--grad-2", state.gradEnd || "#3b82f6");

  const c1 = document.getElementById("grad-color-1");
  const c2 = document.getElementById("grad-color-2");
  if (c1) c1.value = state.gradStart || "#16a34a";
  if (c2) c2.value = state.gradEnd || "#3b82f6";

  document.querySelectorAll("#bg-theme-control .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.bgtheme === bg);
  });

  const gradOpts = document.getElementById("gradient-options");
  if (gradOpts) gradOpts.classList.toggle("hidden", bg !== "gradient");

  const checkEl = document.getElementById("ctx-snow-check");
  if (checkEl) checkEl.textContent = showSnow ? "✓" : "○";

  if (showSnow) {
    startSnow();
  } else {
    stopSnow();
  }
}

function startSnow() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas || snowAnimId) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  canvas._onResize = resize;

  const count = 85;
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 3,
    speed: 0.55 + Math.random() * 1.4,
    drift: (Math.random() - 0.5) * 0.6,
    opacity: 0.45 + Math.random() * 0.45
  }));

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isDark = state.theme === "dark";
    ctx.fillStyle = isDark ? "rgba(255,255,255,0.85)" : "rgba(180,208,240,0.85)";
    for (const f of snowflakes) {
      f.y += f.speed;
      f.x += f.drift + Math.sin(f.y * 0.012) * 0.35;
      if (f.y > canvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = canvas.width + 6;
      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    snowAnimId = requestAnimationFrame(tick);
  }
  tick();
}

function stopSnow() {
  if (snowAnimId) {
    cancelAnimationFrame(snowAnimId);
    snowAnimId = null;
  }
  const canvas = document.getElementById("snow-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (canvas._onResize) {
      window.removeEventListener("resize", canvas._onResize);
      delete canvas._onResize;
    }
  }
}

function applyLanguage() {
  if (typeof t !== "function") return;
  if (state.lang === "zh") state.lang = "zh-CN";
  document.documentElement.lang =
    state.lang === "zh-TW" ? "zh-Hant" : state.lang === "zh-CN" ? "zh-Hans" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.placeholder = t(key);
  });
  const langSel = document.getElementById("lang-select");
  if (langSel) langSel.value = state.lang || "en";
  applyDifficultyUI();
}

function openSettingsModal() {
  document.getElementById("settings-modal").classList.remove("hidden");
}

function closeSettingsModal() {
  document.getElementById("settings-modal").classList.add("hidden");
}

function switchView(viewName) {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });
  if (viewName === "dashboard") renderDashboard();
  if (viewName === "reference") renderReferenceTable();
}

// ---------- Dashboard ----------

function renderDashboard() {
  const total = POLYATOMIC_IONS.length;
  const mastered = POLYATOMIC_IONS.filter((ion) => state.ionStatus[ion.id] === "mastered").length;
  const due = total - mastered;
  const pct = total ? Math.round((mastered / total) * 100) : 0;
  const accuracy = state.answered > 0 ? `${Math.round((state.correct / state.answered) * 100)}%` : "—";

  document.getElementById("sidebar-streak").textContent = state.streak;
  document.getElementById("sidebar-mastered").textContent = `${mastered}/${total}`;

  document.getElementById("dash-mastered").textContent = mastered;
  document.getElementById("dash-mastered-sub").textContent = `of ${total} total ions (${pct}%)`;
  document.getElementById("dash-mastery-bar").style.width = `${pct}%`;
  document.getElementById("dash-streak").textContent = state.streak;
  document.getElementById("dash-best-streak").textContent = `Best: ${state.bestStreak}`;
  document.getElementById("dash-accuracy").textContent = accuracy;
  document.getElementById("dash-answered").textContent = `${state.answered} questions answered`;
  document.getElementById("dash-due").textContent = due;
}

function recordAttempt(isCorrect, ionId) {
  state.answered += 1;
  if (isCorrect) {
    state.correct += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    if (ionId && state.ionStatus[ionId] !== "mastered") {
      state.ionStatus[ionId] = "learning";
    }
  } else {
    state.streak = 0;
    if (ionId) state.ionStatus[ionId] = "again";
  }
  saveState();
  document.getElementById("sidebar-streak").textContent = state.streak;
  const mastered = POLYATOMIC_IONS.filter((ion) => state.ionStatus[ion.id] === "mastered").length;
  document.getElementById("sidebar-mastered").textContent = `${mastered}/${POLYATOMIC_IONS.length}`;
}

// ---------- Flashcards ----------

let fcDeck = [...POLYATOMIC_IONS];
let fcIndex = 0;
let fcFlipped = false;

function rebuildFlashcardDeck() {
  const cat = document.getElementById("fc-category").value;
  const reviewOnly = document.getElementById("fc-review-only").checked;
  const allowed = getAllowedIonCategoriesByDifficulty();
  let pool = POLYATOMIC_IONS.filter((ion) => (cat === "all" ? allowed.has(ion.category) : ion.category === cat));
  if (pool.length === 0) pool = [...POLYATOMIC_IONS];
  if (reviewOnly) {
    const filtered = pool.filter((ion) => state.ionStatus[ion.id] !== "mastered");
    if (filtered.length > 0) pool = filtered;
  }
  fcDeck = pool;
  fcIndex = 0;
  fcFlipped = false;
  renderFlashcard();
}

function renderFlashcard() {
  const scene = document.getElementById("fc-scene");
  scene.classList.toggle("flipped", fcFlipped);

  if (fcDeck.length === 0) return;
  const ion = fcDeck[fcIndex];
  const dir = document.getElementById("fc-direction").value;

  document.getElementById("fc-counter").textContent = `Card ${fcIndex + 1} of ${fcDeck.length}`;

  const status = state.ionStatus[ion.id] || "new";
  const pill = document.getElementById("fc-status-pill");
  pill.className = "pill";
  if (status === "mastered") {
    pill.textContent = "Mastered";
    pill.classList.add("status-mastered");
  } else if (status === "learning") {
    pill.textContent = "Learning";
    pill.classList.add("status-learning");
  } else if (status === "again") {
    pill.textContent = "Review";
    pill.classList.add("status-again");
  } else {
    pill.textContent = "New";
  }

  const frontKicker = document.getElementById("fc-front-kicker");
  const frontText = document.getElementById("fc-front-text");
  const backKicker = document.getElementById("fc-back-kicker");
  const backText = document.getElementById("fc-back-text");
  const backHint = document.getElementById("fc-back-hint");

  if (dir === "name-to-formula") {
    frontKicker.textContent = `${CATEGORY_LABELS[ion.category]} • Name`;
    frontText.textContent = capitalize(ion.name);
    backKicker.textContent = "Formula & Charge";
    backText.innerHTML = formatIonHTML(ion);
  } else {
    frontKicker.textContent = `${CATEGORY_LABELS[ion.category]} • Formula`;
    frontText.innerHTML = formatIonHTML(ion);
    backKicker.textContent = "Ion Name";
    backText.textContent = capitalize(ion.name);
  }

  backHint.textContent = ion.altNames
    ? `Also known as: ${ion.altNames.join(", ")}. ${ion.hint}`
    : ion.hint;
}

function flipFlashcard() {
  fcFlipped = !fcFlipped;
  document.getElementById("fc-scene").classList.toggle("flipped", fcFlipped);
}

function rateFlashcard(rating) {
  const ion = fcDeck[fcIndex];
  if (!ion) return;
  if (rating === "again") state.ionStatus[ion.id] = "again";
  if (rating === "good") state.ionStatus[ion.id] = "learning";
  if (rating === "mastered") state.ionStatus[ion.id] = "mastered";
  saveState();
  renderDashboard();
  nextFlashcard();
}

function nextFlashcard() {
  fcFlipped = false;
  fcIndex = (fcIndex + 1) % fcDeck.length;
  renderFlashcard();
}

function prevFlashcard() {
  fcFlipped = false;
  fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
  renderFlashcard();
}

// ---------- Ion Quiz ----------

let qzCurrent = null;
let qzAnswered = false;
let qzSessionCorrect = 0;
let qzSessionTotal = 0;
let qzSessionStreak = 0;

function getIonPool() {
  const cat = document.getElementById("qz-category").value;
  const allowed = getAllowedIonCategoriesByDifficulty();
  const pool = POLYATOMIC_IONS.filter((ion) => (cat === "all" ? allowed.has(ion.category) : ion.category === cat));
  return pool.length > 0 ? pool : POLYATOMIC_IONS;
}

function nextQuizQuestion() {
  const pool = getIonPool();
  const ion = pickRandom(pool);
  const dirSetting = document.getElementById("qz-direction").value;
  const direction = dirSetting === "mixed"
    ? (Math.random() < 0.5 ? "name-to-formula" : "formula-to-name")
    : dirSetting;

  qzCurrent = { ion, direction };
  qzAnswered = false;

  document.getElementById("qz-cat-badge").textContent = CATEGORY_LABELS[ion.category];
  document.getElementById("qz-prompt-label").textContent =
    direction === "name-to-formula" ? "Write the formula & charge" : "Name this polyatomic ion";
  document.getElementById("qz-prompt").innerHTML =
    direction === "name-to-formula" ? capitalize(ion.name) : formatIonHTML(ion);

  document.getElementById("qz-feedback").classList.add("hidden");
  document.getElementById("qz-next-btn").classList.add("hidden");
  document.getElementById("qz-hint-btn").textContent = "Show Hint";

  const mode = document.getElementById("qz-mode").value;
  const typeForm = document.getElementById("qz-type-form");
  const mcGrid = document.getElementById("qz-mc-grid");

  if (mode === "type") {
    typeForm.classList.remove("hidden");
    mcGrid.classList.add("hidden");
    const input = document.getElementById("qz-input");
    input.value = "";
    input.disabled = false;
    input.placeholder = direction === "name-to-formula" ? "e.g. SO4 2- or NH4+" : "e.g. sulfate";
    document.getElementById("qz-submit-btn").disabled = false;
    input.focus();
  } else {
    typeForm.classList.add("hidden");
    mcGrid.classList.remove("hidden");
    renderQuizMC(ion, direction);
  }
}

function renderQuizMC(ion, direction) {
  const sameCat = POLYATOMIC_IONS.filter((x) => x.id !== ion.id && x.category === ion.category);
  const others = POLYATOMIC_IONS.filter((x) => x.id !== ion.id && x.category !== ion.category);
  const distractors = shuffle([...sameCat, ...others.slice(0, 6)]).slice(0, 3);
  const options = shuffle([ion, ...distractors]);

  const grid = document.getElementById("qz-mc-grid");
  grid.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mc-option";
    btn.innerHTML = direction === "name-to-formula" ? formatIonHTML(opt) : capitalize(opt.name);
    btn.dataset.ionId = opt.id;
    btn.addEventListener("click", () => {
      if (qzAnswered) return;
      const ok = opt.id === ion.id;
      Array.from(grid.children).forEach((child) => {
        child.disabled = true;
        if (child.dataset.ionId === ion.id) child.classList.add("correct");
      });
      if (!ok) btn.classList.add("wrong");
      finishQuizQuestion(ok, ok ? "" : `You selected ${direction === "name-to-formula" ? formatIonPlain(opt) : opt.name}.`);
    });
    grid.appendChild(btn);
  });
}

function submitQuizType(e) {
  e.preventDefault();
  if (qzAnswered || !qzCurrent) return;
  const raw = document.getElementById("qz-input").value;
  const { ion, direction } = qzCurrent;

  let result;
  if (direction === "name-to-formula") {
    result = checkIonFormulaAnswer(raw, ion);
  } else {
    const norm = normalizeName(raw);
    const valid = [ion.name, ...(ion.altNames || [])].map(normalizeName);
    result = valid.includes(norm)
      ? { ok: true }
      : { ok: false, reason: norm ? "Check spelling and suffix (-ate vs -ite, per- vs hypo-)." : "Please enter an ion name." };
  }

  document.getElementById("qz-input").disabled = true;
  document.getElementById("qz-submit-btn").disabled = true;
  finishQuizQuestion(result.ok, result.reason || "");
}

function finishQuizQuestion(ok, detail) {
  qzAnswered = true;
  qzSessionTotal += 1;
  if (ok) {
    qzSessionCorrect += 1;
    qzSessionStreak += 1;
  } else {
    qzSessionStreak = 0;
  }
  recordAttempt(ok, qzCurrent.ion.id);

  document.getElementById("qz-score").textContent = `${qzSessionCorrect} / ${qzSessionTotal}`;
  document.getElementById("qz-streak").textContent = qzSessionStreak;

  const { ion } = qzCurrent;
  const fb = document.getElementById("qz-feedback");
  fb.className = `feedback ${ok ? "ok" : "bad"}`;
  document.getElementById("qz-feedback-title").textContent = ok ? "Correct!" : "Not quite.";
  document.getElementById("qz-feedback-detail").innerHTML = ok
    ? `${capitalize(ion.name)} is <strong>${formatIonHTML(ion)}</strong>.`
    : `${detail} Answer: <strong>${capitalize(ion.name)} = ${formatIonHTML(ion)}</strong>`;
  document.getElementById("qz-feedback-hint").textContent = `Tip: ${ion.hint}`;
  document.getElementById("qz-next-btn").classList.remove("hidden");
}

// ---------- Nomenclature Trainer ----------

let nmCurrent = null;
let nmAnswered = false;
let nmSessionCorrect = 0;
let nmSessionTotal = 0;
let nmSessionStreak = 0;

function getSelectedNomenclatureTypes() {
  const checked = Array.from(document.querySelectorAll("#nm-type-filters input:checked")).map((i) => i.value);
  return checked.length > 0 ? checked : ["ionic-main"];
}

function generateNomenclatureItem(forcedType) {
  const types = getSelectedNomenclatureTypes();
  let poolTypes = types;
  if (!forcedType) {
    if (state.difficulty === "easy") {
      const easyTypes = types.filter((tp) => tp === "ionic-main" || tp === "covalent");
      if (easyTypes.length > 0) poolTypes = easyTypes;
    } else if (state.difficulty === "medium") {
      poolTypes = types;
    }
  }
  const type = forcedType || pickRandom(poolTypes);
  const allowedCats = getAllowedIonCategoriesByDifficulty();
  const polyAnions = POLYATOMIC_IONS.filter((ion) => ion.charge < 0 && allowedCats.has(ion.category));

  if (type === "ionic-main") {
    const cation = pickRandom(MAIN_GROUP_CATIONS);
    const usePoly = Math.random() < 0.7;
    const anion = usePoly ? pickRandom(polyAnions) : pickRandom(MONATOMIC_ANIONS);
    const item = buildIonicCompound(cation, anion);
    return { ...item, type: "Ionic (Main Group)", typeKey: type };
  }

  if (type === "ionic-transition") {
    const cation = pickRandom(TRANSITION_CATIONS);
    const usePoly = Math.random() < 0.65;
    const anion = usePoly ? pickRandom(polyAnions) : pickRandom(MONATOMIC_ANIONS);
    const item = buildIonicCompound(cation, anion);
    return { ...item, type: "Transition Metal", typeKey: type };
  }

  if (type === "covalent") {
    const c = pickRandom(COVALENT_COMPOUNDS);
    return {
      formula: c.formula,
      name: c.name,
      altNames: c.altNames || [],
      altFormulas: [],
      breakdown: `Covalent (nonmetal + nonmetal) compound — use Greek prefixes.`,
      hint: c.hint,
      type: "Covalent",
      typeKey: type
    };
  }

  // Acid
  const a = pickRandom(ACID_COMPOUNDS);
  return {
    formula: a.formula,
    name: a.name,
    altNames: [],
    altFormulas: a.altFormulas || [],
    breakdown: `Anion: ${a.anion}. Rule: ${a.rule}.`,
    hint: a.rule,
    type: "Acid",
    typeKey: type
  };
}

function nextNomenclatureQuestion() {
  const item = generateNomenclatureItem();
  const dirSetting = document.getElementById("nm-direction").value;
  const direction = dirSetting === "mixed"
    ? (Math.random() < 0.55 ? "formula-to-name" : "name-to-formula")
    : dirSetting;

  nmCurrent = { item, direction };
  nmAnswered = false;

  document.getElementById("nm-type-badge").textContent = item.type;
  document.getElementById("nm-prompt-label").textContent =
    direction === "formula-to-name" ? "Name this compound" : "Write the neutral formula";
  document.getElementById("nm-prompt").innerHTML =
    direction === "formula-to-name" ? formatFormulaHTML(item.formula) : capitalize(item.name);

  document.getElementById("nm-feedback").classList.add("hidden");
  document.getElementById("nm-next-btn").classList.add("hidden");
  document.getElementById("nm-hint-btn").textContent = "Show Hint";

  const mode = document.getElementById("nm-mode").value;
  const typeForm = document.getElementById("nm-type-form");
  const mcGrid = document.getElementById("nm-mc-grid");

  if (mode === "type") {
    typeForm.classList.remove("hidden");
    mcGrid.classList.add("hidden");
    const input = document.getElementById("nm-input");
    input.value = "";
    input.disabled = false;
    input.placeholder = direction === "formula-to-name" ? "e.g. iron(III) sulfate" : "e.g. Fe2(SO4)3";
    document.getElementById("nm-submit-btn").disabled = false;
    input.focus();
  } else {
    typeForm.classList.add("hidden");
    mcGrid.classList.remove("hidden");
    renderNomenclatureMC(item, direction);
  }
}

function renderNomenclatureMC(item, direction) {
  const options = [item];
  const seen = new Set([item.name]);
  let guard = 0;
  while (options.length < 4 && guard < 40) {
    guard++;
    const cand = generateNomenclatureItem(item.typeKey);
    if (!seen.has(cand.name)) {
      seen.add(cand.name);
      options.push(cand);
    }
  }
  const shuffled = shuffle(options);
  const grid = document.getElementById("nm-mc-grid");
  grid.innerHTML = "";

  shuffled.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mc-option";
    btn.innerHTML = direction === "formula-to-name" ? capitalize(opt.name) : formatFormulaHTML(opt.formula);
    btn.dataset.name = opt.name;
    btn.addEventListener("click", () => {
      if (nmAnswered) return;
      const ok = opt.name === item.name;
      Array.from(grid.children).forEach((child) => {
        child.disabled = true;
        if (child.dataset.name === item.name) child.classList.add("correct");
      });
      if (!ok) btn.classList.add("wrong");
      finishNomenclatureQuestion(ok, ok ? "" : `You selected ${direction === "formula-to-name" ? opt.name : opt.formula}.`);
    });
    grid.appendChild(btn);
  });
}

function submitNomenclatureType(e) {
  e.preventDefault();
  if (nmAnswered || !nmCurrent) return;
  const raw = document.getElementById("nm-input").value;
  const { item, direction } = nmCurrent;

  let ok = false;
  let detail = "";
  if (direction === "formula-to-name") {
    const norm = normalizeName(raw);
    const valid = [item.name, ...(item.altNames || [])].map(normalizeName);
    ok = valid.includes(norm);
    if (!ok) detail = norm ? "Check Roman numerals, prefixes, or oxyanion endings." : "Please enter a compound name.";
  } else {
    const norm = normalizeCompoundFormula(raw);
    const valid = [item.formula, ...(item.altFormulas || [])].map(normalizeCompoundFormula);
    ok = valid.includes(norm);
    if (!ok) detail = norm ? "Check parentheses and charge-balanced subscripts." : "Please enter a formula.";
  }

  document.getElementById("nm-input").disabled = true;
  document.getElementById("nm-submit-btn").disabled = true;
  finishNomenclatureQuestion(ok, detail);
}

function finishNomenclatureQuestion(ok, detail) {
  nmAnswered = true;
  nmSessionTotal += 1;
  if (ok) {
    nmSessionCorrect += 1;
    nmSessionStreak += 1;
  } else {
    nmSessionStreak = 0;
  }
  recordAttempt(ok, null);

  document.getElementById("nm-score").textContent = `${nmSessionCorrect} / ${nmSessionTotal}`;
  document.getElementById("nm-streak").textContent = nmSessionStreak;

  const { item } = nmCurrent;
  const fb = document.getElementById("nm-feedback");
  fb.className = `feedback ${ok ? "ok" : "bad"}`;
  document.getElementById("nm-feedback-title").textContent = ok ? "Correct!" : "Not quite.";
  document.getElementById("nm-feedback-detail").innerHTML = ok
    ? `<strong>${formatFormulaHTML(item.formula)}</strong> — ${capitalize(item.name)}`
    : `${detail} Answer: <strong>${formatFormulaHTML(item.formula)} — ${capitalize(item.name)}</strong>`;
  document.getElementById("nm-feedback-hint").textContent = item.breakdown;
  document.getElementById("nm-next-btn").classList.remove("hidden");
}

// ---------- Solubility Rules Checker ----------

const SOL_CATIONS = [
  { id: "Na", label: "Na⁺ (sodium)" },
  { id: "K", label: "K⁺ (potassium)" },
  { id: "Li", label: "Li⁺ (lithium)" },
  { id: "NH4", label: "NH₄⁺ (ammonium)" },
  { id: "Ca", label: "Ca²⁺ (calcium)" },
  { id: "Sr", label: "Sr²⁺ (strontium)" },
  { id: "Ba", label: "Ba²⁺ (barium)" },
  { id: "Mg", label: "Mg²⁺ (magnesium)" },
  { id: "Ag", label: "Ag⁺ (silver)" },
  { id: "Pb", label: "Pb²⁺ (lead(II))" },
  { id: "Hg2", label: "Hg₂²⁺ (mercury(I))" },
  { id: "Cu", label: "Cu²⁺ (copper(II))" },
  { id: "Fe", label: "Fe³⁺ (iron(III))" },
  { id: "Al", label: "Al³⁺ (aluminum)" }
];

const SOL_ANIONS = [
  { id: "NO3", label: "NO₃⁻ (nitrate)" },
  { id: "C2H3O2", label: "C₂H₃O₂⁻ (acetate)" },
  { id: "ClO3", label: "ClO₃⁻ (chlorate)" },
  { id: "ClO4", label: "ClO₄⁻ (perchlorate)" },
  { id: "Cl", label: "Cl⁻ (chloride)" },
  { id: "Br", label: "Br⁻ (bromide)" },
  { id: "I", label: "I⁻ (iodide)" },
  { id: "SO4", label: "SO₄²⁻ (sulfate)" },
  { id: "OH", label: "OH⁻ (hydroxide)" },
  { id: "S", label: "S²⁻ (sulfide)" },
  { id: "CO3", label: "CO₃²⁻ (carbonate)" },
  { id: "PO4", label: "PO₄³⁻ (phosphate)" },
  { id: "CrO4", label: "CrO₄²⁻ (chromate)" }
];

function evaluateSolubility(cat, an) {
  const group1 = new Set(["Li", "Na", "K", "NH4"]);
  if (group1.has(cat)) {
    return { status: "Soluble (aq)", cls: "status-mastered", reason: "All Group 1A and NH₄⁺ salts are soluble (no exceptions)." };
  }
  if (["NO3", "C2H3O2", "ClO3", "ClO4"].includes(an)) {
    return { status: "Soluble (aq)", cls: "status-mastered", reason: "All nitrates, acetates, chlorates, and perchlorates are soluble." };
  }
  if (["Cl", "Br", "I"].includes(an)) {
    if (["Ag", "Pb", "Hg2"].includes(cat)) {
      return { status: "Insoluble (s)", cls: "status-again", reason: "Halides are usually soluble, EXCEPT with Ag⁺, Pb²⁺, and Hg₂²⁺." };
    }
    return { status: "Soluble (aq)", cls: "status-mastered", reason: "Halides (Cl⁻, Br⁻, I⁻) are soluble unless paired with Ag⁺, Pb²⁺, or Hg₂²⁺." };
  }
  if (an === "SO4") {
    if (["Ba", "Sr", "Pb", "Hg2"].includes(cat)) {
      return { status: "Insoluble (s)", cls: "status-again", reason: "Sulfates are usually soluble, EXCEPT with Ba²⁺, Sr²⁺, Pb²⁺, and Hg₂²⁺." };
    }
    if (cat === "Ca") {
      return { status: "Slightly Soluble", cls: "status-learning", reason: "CaSO₄ is only slightly soluble in water (often treated as a precipitate)." };
    }
    return { status: "Soluble (aq)", cls: "status-mastered", reason: "Most sulfates (SO₄²⁻) are soluble." };
  }
  if (an === "OH") {
    if (["Ba", "Sr"].includes(cat)) {
      return { status: "Soluble (aq)", cls: "status-mastered", reason: "Hydroxides are usually insoluble, EXCEPT Group 1A, NH₄⁺, Ba²⁺, and Sr²⁺." };
    }
    if (cat === "Ca") {
      return { status: "Slightly Soluble", cls: "status-learning", reason: "Ca(OH)₂ is slightly soluble in water (limewater)." };
    }
    return { status: "Insoluble (s)", cls: "status-again", reason: "Hydroxides (OH⁻) are generally insoluble." };
  }
  if (an === "S") {
    if (["Ca", "Sr", "Ba"].includes(cat)) {
      return { status: "Soluble (aq)", cls: "status-mastered", reason: "Sulfides of Group 1A, NH₄⁺, and heavy Group 2A (Ca²⁺, Sr²⁺, Ba²⁺) are soluble." };
    }
    return { status: "Insoluble (s)", cls: "status-again", reason: "Most sulfides (S²⁻) are insoluble." };
  }
  return { status: "Insoluble (s)", cls: "status-again", reason: "Carbonates, phosphates, and chromates are insoluble except with Group 1A and NH₄⁺." };
}

function initSolubilityChecker() {
  const catSel = document.getElementById("sol-cation");
  const anSel = document.getElementById("sol-anion");
  const btn = document.getElementById("sol-check-btn");
  const out = document.getElementById("sol-result");
  if (!catSel || !anSel || !btn || !out) return;

  catSel.innerHTML = SOL_CATIONS.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  anSel.innerHTML = SOL_ANIONS.map((a) => `<option value="${a.id}">${a.label}</option>`).join("");

  function update() {
    const res = evaluateSolubility(catSel.value, anSel.value);
    out.innerHTML = `<span class="pill ${res.cls}">${res.status}</span><span class="sol-reason">${res.reason}</span>`;
  }

  btn.addEventListener("click", update);
  catSel.addEventListener("change", update);
  anSel.addEventListener("change", update);
  update();
}

// ---------- Chem Bot (Offline ChatGPT-style Tutor) ----------

function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatBotMarkdown(text) {
  return escapeHTML(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}

function ensureChatExists() {
  if (!Array.isArray(state.chats)) state.chats = [];
  if (state.chats.length === 0) {
    createNewChat(false);
  }
  if (!state.activeChatId || !state.chats.some((c) => c.id === state.activeChatId)) {
    state.activeChatId = state.chats[0].id;
  }
}

function createNewChat(shouldRender = true) {
  const id = `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  state.chats.unshift({ id, title: "New Chat", messages: [] });
  state.activeChatId = id;
  saveState();
  if (shouldRender) renderChatUI();
}

function deleteChat(chatId) {
  state.chats = state.chats.filter((c) => c.id !== chatId);
  if (state.activeChatId === chatId) {
    state.activeChatId = state.chats[0]?.id || null;
  }
  if (state.chats.length === 0) {
    createNewChat(false);
  }
  saveState();
  renderChatUI();
}

function deleteChatMessage(msgId) {
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (!chat) return;
  chat.messages = chat.messages.filter((m) => m.id !== msgId);
  saveState();
  renderChatUI();
}

function sendChatQuestion(rawText) {
  const text = rawText.trim();
  if (!text) return;
  ensureChatExists();
  const chat = state.chats.find((c) => c.id === state.activeChatId);
  if (!chat) return;

  if (chat.messages.length === 0) {
    chat.title = text.length > 28 ? `${text.slice(0, 28)}…` : text;
  }

  chat.messages.push({ id: `m_${Date.now()}_u`, role: "user", text });
  const reply = typeof generateBotReply === "function"
    ? generateBotReply(text)
    : "Chem Bot is unavailable.";
  chat.messages.push({ id: `m_${Date.now()}_b`, role: "bot", text: reply });

  saveState();
  renderChatUI();
}

function renderChatUI() {
  const listEl = document.getElementById("chat-list");
  const msgsEl = document.getElementById("chat-messages");
  if (!listEl || !msgsEl) return;

  ensureChatExists();

  listEl.innerHTML = state.chats.map((c) => `
    <div class="chat-list-item ${c.id === state.activeChatId ? "active" : ""}" data-chat-id="${c.id}">
      <span class="chat-list-title">${escapeHTML(c.title)}</span>
      <button type="button" class="chat-del-btn" data-del-chat="${c.id}" title="Delete chat">×</button>
    </div>
  `).join("");

  listEl.querySelectorAll(".chat-list-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      if (e.target.closest("[data-del-chat]")) return;
      state.activeChatId = item.dataset.chatId;
      saveState();
      renderChatUI();
    });
  });

  listEl.querySelectorAll("[data-del-chat]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteChat(btn.dataset.delChat);
    });
  });

  const active = state.chats.find((c) => c.id === state.activeChatId);
  if (!active || active.messages.length === 0) {
    msgsEl.innerHTML = `<div class="chat-empty">Ask a chemistry question below—polyatomic ions, molar mass, solubility, VSEPR shapes, or naming rules!</div>`;
    return;
  }

  msgsEl.innerHTML = active.messages.map((m) => `
    <div class="chat-msg ${m.role}">
      <button type="button" class="chat-msg-del" data-del-msg="${m.id}" title="Delete message">×</button>
      <div>${m.role === "bot" ? formatBotMarkdown(m.text) : escapeHTML(m.text)}</div>
    </div>
  `).join("");

  msgsEl.querySelectorAll("[data-del-msg]").forEach((btn) => {
    btn.addEventListener("click", () => deleteChatMessage(btn.dataset.delMsg));
  });

  msgsEl.scrollTop = msgsEl.scrollHeight;
}

// ---------- Reference Table ----------

function renderReferenceTable() {
  const query = document.getElementById("ref-search").value.trim().toLowerCase();
  const cat = document.getElementById("ref-category").value;
  const tbody = document.getElementById("ref-table-body");

  const rows = POLYATOMIC_IONS.filter((ion) => {
    if (cat !== "all" && ion.category !== cat) return false;
    if (!query) return true;
    const hay = `${ion.name} ${(ion.altNames || []).join(" ")} ${ion.formula} ${ion.charge} ${ion.hint}`.toLowerCase();
    return hay.includes(query);
  });

  tbody.innerHTML = rows.map((ion) => {
    const status = state.ionStatus[ion.id] || "new";
    const statusClass = status === "mastered" ? "status-mastered" : status === "learning" ? "status-learning" : status === "again" ? "status-again" : "";
    const statusLabel = status === "mastered" ? "Mastered" : status === "learning" ? "Learning" : status === "again" ? "Review" : "New";
    return `
      <tr>
        <td><strong>${capitalize(ion.name)}</strong>${ion.altNames ? `<br><small style="color:var(--text-muted)">(${ion.altNames.join(", ")})</small>` : ""}</td>
        <td class="formula-cell">${formatIonHTML(ion)}</td>
        <td>${formatChargeText(ion.charge)}</td>
        <td>${CATEGORY_LABELS[ion.category]}</td>
        <td style="color:var(--text-muted); font-size:0.84rem">${ion.hint}</td>
        <td><span class="pill ${statusClass}">${statusLabel}</span></td>
      </tr>
    `;
  }).join("");
}

// ---------- VSEPR Theory ----------

let vsCurrent = null;
let vsAnswered = false;
let vsScoreCorrect = 0;
let vsScoreTotal = 0;
let vsStreak = 0;

function formatAxeHTML(axe) {
  return axe.replace(/(\d+)/g, "<sub>$1</sub>");
}

function formatHybridHTML(hyb) {
  return hyb.replace(/(\d+)/g, "<sup>$1</sup>");
}

function renderVseprChart() {
  const tbody = document.getElementById("vsepr-chart-body");
  if (!tbody || typeof VSEPR_SHAPES === "undefined") return;
  tbody.innerHTML = VSEPR_SHAPES.map((s) => `
    <tr>
      <td class="formula-cell">${formatAxeHTML(s.axe)}</td>
      <td>${s.steric}</td>
      <td>${s.bonding} BP / ${s.lone} LP</td>
      <td>${capitalize(s.electronGeo)}</td>
      <td><strong>${capitalize(s.molecularGeo)}</strong></td>
      <td>${s.angle}</td>
      <td>${formatHybridHTML(s.hybridization)}</td>
      <td style="color:var(--text-muted)">${formatFormulaHTML(s.examples)}</td>
    </tr>
  `).join("");
}

function nextVseprQuestion() {
  const pool = getAllowedVseprShapes();
  if (pool.length === 0) return;
  const shape = pickRandom(pool);

  // Pick question kind based on difficulty
  const kinds = state.difficulty === "easy"
    ? ["molecularGeo", "angle"]
    : state.difficulty === "medium"
      ? ["molecularGeo", "electronGeo", "angle"]
      : ["molecularGeo", "electronGeo", "angle", "hybridization"];

  const kind = pickRandom(kinds);
  vsCurrent = { shape, kind };
  vsAnswered = false;

  const metaByKind = {
    molecularGeo: { badge: "Molecular Geometry", label: "What is the molecular geometry?" },
    electronGeo: { badge: "Electron Geometry", label: "What is the electron-domain geometry?" },
    angle: { badge: "Bond Angle", label: "What is the approximate bond angle?" },
    hybridization: { badge: "Hybridization", label: "What is the central atom hybridization?" }
  };

  document.getElementById("vs-type-badge").textContent = metaByKind[kind].badge;
  document.getElementById("vs-prompt-label").textContent = metaByKind[kind].label;
  document.getElementById("vs-prompt").innerHTML = formatAxeHTML(shape.axe);
  document.getElementById("vs-meta").innerHTML =
    `${shape.bonding} bonding pairs • ${shape.lone} lone ${shape.lone === 1 ? "pair" : "pairs"} • Examples: ${formatFormulaHTML(shape.examples)}`;

  document.getElementById("vs-feedback").classList.add("hidden");
  document.getElementById("vs-next-btn").classList.add("hidden");
  document.getElementById("vs-hint-btn").textContent = typeof t === "function" ? t("showHint") : "Show Hint";

  const allValues = [...new Set(VSEPR_SHAPES.map((s) => s[kind]))];
  const answerVal = shape[kind];
  const distractors = shuffle(allValues.filter((v) => v !== answerVal)).slice(0, 3);
  const options = shuffle([answerVal, ...distractors]);

  const grid = document.getElementById("vs-mc-grid");
  grid.innerHTML = "";
  options.forEach((val) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mc-option";
    btn.dataset.val = val;
    btn.innerHTML = kind === "hybridization" ? formatHybridHTML(val) : capitalize(val);
    btn.addEventListener("click", () => {
      if (vsAnswered) return;
      const ok = val === answerVal;
      Array.from(grid.children).forEach((child) => {
        child.disabled = true;
        if (child.dataset.val === answerVal) child.classList.add("correct");
      });
      if (!ok) btn.classList.add("wrong");
      finishVseprQuestion(ok);
    });
    grid.appendChild(btn);
  });
}

function finishVseprQuestion(ok) {
  vsAnswered = true;
  vsScoreTotal += 1;
  if (ok) {
    vsScoreCorrect += 1;
    vsStreak += 1;
  } else {
    vsStreak = 0;
  }
  recordAttempt(ok, null);

  document.getElementById("vs-score").textContent = `${vsScoreCorrect} / ${vsScoreTotal}`;
  document.getElementById("vs-streak").textContent = vsStreak;

  const { shape } = vsCurrent;
  const fb = document.getElementById("vs-feedback");
  fb.className = `feedback ${ok ? "ok" : "bad"}`;
  document.getElementById("vs-feedback-title").textContent = ok ? "Correct!" : "Not quite.";
  document.getElementById("vs-feedback-detail").innerHTML =
    `<strong>${formatAxeHTML(shape.axe)}</strong>: Molecular <strong>${capitalize(shape.molecularGeo)}</strong> • ` +
    `Electron: ${capitalize(shape.electronGeo)} • Angle: ${shape.angle} • ${formatHybridHTML(shape.hybridization)}`;
  document.getElementById("vs-feedback-hint").textContent = `Tip: ${shape.tip}`;
  document.getElementById("vs-next-btn").classList.remove("hidden");
}

// ---------- Electron Configuration Helper ----------

const AUFBAU_ORDER = [
  ["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6],
  ["4s", 2], ["3d", 10], ["4p", 6], ["5s", 2], ["4d", 10], ["5p", 6],
  ["6s", 2], ["4f", 14], ["5d", 10], ["6p", 6],
  ["7s", 2], ["5f", 14], ["6d", 10], ["7p", 6]
];

const NOBLE_CORES = [
  [86, "[Rn]"], [54, "[Xe]"], [36, "[Kr]"], [18, "[Ar]"], [10, "[Ne]"], [2, "[He]"]
];

// Classic Aufbau exceptions (noble-gas shorthand strings)
const ECONFIG_EXCEPTIONS = {
  24: "[Ar] 3d5 4s1",   // Cr
  29: "[Ar] 3d10 4s1",  // Cu
  41: "[Kr] 4d4 5s1",   // Nb
  42: "[Kr] 4d5 5s1",   // Mo
  44: "[Kr] 4d7 5s1",   // Ru
  45: "[Kr] 4d8 5s1",   // Rh
  46: "[Kr] 4d10",      // Pd
  47: "[Kr] 4d10 5s1",  // Ag
  57: "[Xe] 5d1 6s2",   // La
  58: "[Xe] 4f1 5d1 6s2", // Ce
  64: "[Xe] 4f7 5d1 6s2", // Gd
  78: "[Xe] 4f14 5d9 6s1", // Pt
  79: "[Xe] 4f14 5d10 6s1", // Au
  89: "[Rn] 6d1 7s2",   // Ac
  90: "[Rn] 6d2 7s2",   // Th
  91: "[Rn] 5f2 6d1 7s2", // Pa
  92: "[Rn] 5f3 6d1 7s2", // U
  93: "[Rn] 5f4 6d1 7s2", // Np
  96: "[Rn] 5f7 6d1 7s2", // Cm
  103: "[Rn] 5f14 7s2 7p1" // Lr
};

function getElectronConfigPlain(z) {
  if (ECONFIG_EXCEPTIONS[z]) return ECONFIG_EXCEPTIONS[z];
  let rem = z;
  const parts = [];
  for (const [orb, cap] of AUFBAU_ORDER) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    parts.push(`${orb}${take}`);
    rem -= take;
  }
  const core = NOBLE_CORES.find(([cz]) => z > cz);
  if (!core) return parts.join(" ");
  let skip = core[0];
  const tail = [];
  for (const [orb, cap] of AUFBAU_ORDER) {
    if (skip > 0) {
      skip -= cap;
      continue;
    }
    const found = parts.find((p) => p.startsWith(orb));
    if (found) tail.push(found);
  }
  // Sort valence subshells by principal quantum number n for clean display
  tail.sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10));
  return `${core[1]} ${tail.join(" ")}`;
}

function getFullElectronConfigPlain(z) {
  let rem = z;
  const parts = [];
  for (const [orb, cap] of AUFBAU_ORDER) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    parts.push(`${orb}${take}`);
    rem -= take;
  }
  return parts.join(" ");
}

function formatEconfigHTML(str) {
  return str.replace(/([spdf])(\d+)/g, "$1<sup>$2</sup>");
}

// ---------- Periodic Table ----------

let ptSelectedZ = 6; // Default to Carbon
let ptActiveSeries = null;

function renderPeriodicTable() {
  const legendEl = document.getElementById("pt-legend");
  const gridEl = document.getElementById("pt-grid");
  if (!legendEl || !gridEl || typeof ELEMENTS === "undefined") return;

  // Legend
  legendEl.innerHTML = ELEMENT_SERIES.map((s) => `
    <button type="button" class="pt-legend-btn" data-series="${s.id}">
      <span class="pt-swatch series-${s.id}"></span>
      <span>${s.label}</span>
    </button>
  `).join("");

  legendEl.querySelectorAll(".pt-legend-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sid = btn.dataset.series;
      ptActiveSeries = ptActiveSeries === sid ? null : sid;
      applyPeriodicFilters();
    });
  });

  // Grid cells
  gridEl.innerHTML = "";

  // Placeholder slots 57–71 and 89–103
  const placeholders = [
    { row: 6, col: 3, range: "57–71", label: "La–Lu", series: "lanthanide" },
    { row: 7, col: 3, range: "89–103", label: "Ac–Lr", series: "actinide" }
  ];
  placeholders.forEach((ph) => {
    const div = document.createElement("button");
    div.type = "button";
    div.className = `pt-placeholder series-${ph.series}`;
    div.style.gridColumn = ph.col;
    div.style.gridRow = ph.row;
    div.innerHTML = `<span>${ph.range}</span><span>${ph.label}</span>`;
    div.addEventListener("click", () => {
      ptActiveSeries = ptActiveSeries === ph.series ? null : ph.series;
      applyPeriodicFilters();
    });
    gridEl.appendChild(div);
  });

  ELEMENTS.forEach((el) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pt-cell series-${el.series}`;
    btn.style.gridColumn = el.group;
    btn.style.gridRow = el.period;
    btn.dataset.z = el.z;
    btn.dataset.series = el.series;
    btn.dataset.search = `${el.z} ${el.symbol} ${el.name} ${SERIES_MAP[el.series]}`.toLowerCase();
    btn.innerHTML = `
      <span class="pt-cell-z">${el.z}</span>
      <span class="pt-cell-sym">${el.symbol}</span>
      <span class="pt-cell-name">${el.name}</span>
      <span class="pt-cell-mass">${el.mass}</span>
    `;
    btn.addEventListener("mouseenter", () => updateElementInspector(el));
    btn.addEventListener("click", () => {
      ptSelectedZ = el.z;
      updateElementInspector(el);
      gridEl.querySelectorAll(".pt-cell").forEach((c) => c.classList.toggle("selected", Number(c.dataset.z) === ptSelectedZ));
    });
    gridEl.appendChild(btn);
  });

  gridEl.addEventListener("mouseleave", () => {
    const sel = ELEMENTS.find((e) => e.z === ptSelectedZ);
    if (sel) updateElementInspector(sel);
  });

  const initial = ELEMENTS.find((e) => e.z === ptSelectedZ) || ELEMENTS[0];
  updateElementInspector(initial);
  const initialBtn = gridEl.querySelector(`.pt-cell[data-z="${initial.z}"]`);
  if (initialBtn) initialBtn.classList.add("selected");
  applyPeriodicFilters();
}

function updateElementInspector(el) {
  const tile = document.getElementById("pt-insp-tile");
  tile.className = `pt-inspector-tile series-${el.series}`;
  document.getElementById("pt-insp-z").textContent = el.z;
  document.getElementById("pt-insp-sym").textContent = el.symbol;
  document.getElementById("pt-insp-name").textContent = el.name;
  document.getElementById("pt-insp-mass").textContent = el.mass;

  document.getElementById("pt-insp-title").textContent = `${el.name} (${el.symbol})`;
  const pill = document.getElementById("pt-insp-series");
  pill.textContent = SERIES_MAP[el.series];
  pill.className = `pill series-${el.series}`;

  document.getElementById("pt-insp-atomic").textContent = el.z;
  document.getElementById("pt-insp-mass-val").textContent = `${el.mass} u`;
  document.getElementById("pt-insp-phase").textContent = el.phase;
  document.getElementById("pt-insp-eneg").textContent = el.eneg;
  document.getElementById("pt-insp-charge").textContent = el.commonCharge;
  document.getElementById("pt-insp-shells").textContent = el.shells;
  const ecEl = document.getElementById("pt-insp-econfig");
  if (ecEl) {
    const shortCfg = getElectronConfigPlain(el.z);
    ecEl.innerHTML = formatEconfigHTML(shortCfg);
    ecEl.title = `Full: ${getFullElectronConfigPlain(el.z)}`;
  }
}

function applyPeriodicFilters() {
  const query = (document.getElementById("pt-search")?.value || "").trim().toLowerCase();
  document.querySelectorAll("#pt-legend .pt-legend-btn").forEach((btn) => {
    const active = ptActiveSeries === btn.dataset.series;
    btn.classList.toggle("active", active);
    btn.classList.toggle("dimmed", Boolean(ptActiveSeries && !active));
  });

  document.querySelectorAll("#pt-grid .pt-cell").forEach((cell) => {
    const matchSeries = !ptActiveSeries || cell.dataset.series === ptActiveSeries;
    const matchQuery = !query || cell.dataset.search.includes(query);
    cell.classList.toggle("dimmed", !(matchSeries && matchQuery));
  });
}

// ---------- Wire Events ----------

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderDashboard();
  rebuildFlashcardDeck();
  nextQuizQuestion();
  nextNomenclatureQuestion();
  renderVseprChart();
  nextVseprQuestion();
  renderPeriodicTable();
  initSolubilityChecker();
  renderChatUI();
  renderReferenceTable();

  // Navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goto));
  });

  // Settings modal & controls
  const settingsModal = document.getElementById("settings-modal");
  document.getElementById("settings-btn").addEventListener("click", openSettingsModal);
  document.getElementById("settings-close").addEventListener("click", closeSettingsModal);
  document.getElementById("settings-done").addEventListener("click", closeSettingsModal);
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });

  document.querySelectorAll("#appearance-control .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.dataset.appearance;
      saveState();
      initTheme();
    });
  });

  document.querySelectorAll("#bg-theme-control .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bgTheme = btn.dataset.bgtheme;
      saveState();
      applyBgTheme();
    });

    // Right-click on Gradient or Anime button opens Snowfall overlay option
    if (btn.dataset.bgtheme === "gradient" || btn.dataset.bgtheme === "anime") {
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        state.bgTheme = btn.dataset.bgtheme;
        saveState();
        applyBgTheme();
        openSnowCtxMenu(e.clientX, e.clientY);
      });
    }
  });

  // Right-click anywhere when Gradient or Anime theme is active
  const snowCtxMenu = document.getElementById("snow-ctx-menu");
  function openSnowCtxMenu(x, y) {
    snowCtxMenu.classList.remove("hidden");
    const menuW = 200;
    const menuH = 48;
    const left = Math.min(x, window.innerWidth - menuW);
    const top = Math.min(y, window.innerHeight - menuH);
    snowCtxMenu.style.left = `${left}px`;
    snowCtxMenu.style.top = `${top}px`;
  }
  function closeSnowCtxMenu() {
    snowCtxMenu.classList.add("hidden");
  }

  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("#bg-theme-control .seg-btn")) return;
    if (state.bgTheme === "gradient" || state.bgTheme === "anime") {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      e.preventDefault();
      openSnowCtxMenu(e.clientX, e.clientY);
    }
  });

  document.getElementById("ctx-toggle-snow").addEventListener("click", () => {
    state.snowOverlay = !state.snowOverlay;
    saveState();
    applyBgTheme();
    closeSnowCtxMenu();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#snow-ctx-menu")) closeSnowCtxMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSnowCtxMenu();
  });

  document.getElementById("grad-color-1").addEventListener("input", (e) => {
    state.gradStart = e.target.value;
    state.bgTheme = "gradient";
    saveState();
    applyBgTheme();
  });

  document.getElementById("grad-color-2").addEventListener("input", (e) => {
    state.gradEnd = e.target.value;
    state.bgTheme = "gradient";
    saveState();
    applyBgTheme();
  });

  document.querySelectorAll(".preset-swatch").forEach((swatch) => {
    swatch.addEventListener("click", () => {
      state.gradStart = swatch.dataset.c1;
      state.gradEnd = swatch.dataset.c2;
      state.bgTheme = "gradient";
      saveState();
      applyBgTheme();
    });
  });

  document.querySelectorAll("#difficulty-control .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.difficulty = btn.dataset.difficulty;
      saveState();
      applyDifficultyUI();
      rebuildFlashcardDeck();
      nextQuizQuestion();
      nextNomenclatureQuestion();
      nextVseprQuestion();
    });
  });

  document.getElementById("lang-select").addEventListener("change", (e) => {
    state.lang = e.target.value;
    saveState();
    applyLanguage();
  });

  // Reset
  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    if (!confirm("Reset all saved mastery progress, streaks, and quiz stats?")) return;
    const theme = state.theme;
    state = structuredClone(DEFAULT_STATE);
    state.theme = theme;
    saveState();
    renderDashboard();
    renderFlashcard();
    renderReferenceTable();
  });

  // Flashcards
  document.getElementById("fc-scene").addEventListener("click", flipFlashcard);
  document.getElementById("fc-prev").addEventListener("click", prevFlashcard);
  document.getElementById("fc-next").addEventListener("click", nextFlashcard);
  document.getElementById("fc-shuffle").addEventListener("click", () => {
    fcDeck = shuffle(fcDeck);
    fcIndex = 0;
    fcFlipped = false;
    renderFlashcard();
  });
  document.getElementById("fc-category").addEventListener("change", rebuildFlashcardDeck);
  document.getElementById("fc-direction").addEventListener("change", renderFlashcard);
  document.getElementById("fc-review-only").addEventListener("change", rebuildFlashcardDeck);
  document.querySelectorAll("[data-rate]").forEach((btn) => {
    btn.addEventListener("click", () => rateFlashcard(btn.dataset.rate));
  });

  // Ion Quiz
  document.getElementById("qz-category").addEventListener("change", nextQuizQuestion);
  document.getElementById("qz-direction").addEventListener("change", nextQuizQuestion);
  document.getElementById("qz-mode").addEventListener("change", nextQuizQuestion);
  document.getElementById("qz-type-form").addEventListener("submit", submitQuizType);
  document.getElementById("qz-next-btn").addEventListener("click", nextQuizQuestion);
  document.getElementById("qz-hint-btn").addEventListener("click", () => {
    if (!qzCurrent) return;
    document.getElementById("qz-hint-btn").textContent = qzCurrent.ion.hint;
  });

  // Nomenclature
  document.getElementById("nm-direction").addEventListener("change", nextNomenclatureQuestion);
  document.getElementById("nm-mode").addEventListener("change", nextNomenclatureQuestion);
  document.querySelectorAll("#nm-type-filters input").forEach((cb) => {
    cb.addEventListener("change", () => {
      const checked = document.querySelectorAll("#nm-type-filters input:checked");
      if (checked.length === 0) cb.checked = true;
      nextNomenclatureQuestion();
    });
  });
  document.getElementById("nm-type-form").addEventListener("submit", submitNomenclatureType);
  document.getElementById("nm-next-btn").addEventListener("click", nextNomenclatureQuestion);
  document.getElementById("nm-hint-btn").addEventListener("click", () => {
    if (!nmCurrent) return;
    document.getElementById("nm-hint-btn").textContent = nmCurrent.item.hint;
  });

  // VSEPR subtabs & controls
  document.querySelectorAll("#vsepr-subtabs .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.vseprTab;
      document.querySelectorAll("#vsepr-subtabs .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.getElementById("vsepr-quiz-panel").classList.toggle("hidden", tab !== "quiz");
      document.getElementById("vsepr-chart-panel").classList.toggle("hidden", tab !== "chart");
    });
  });
  document.getElementById("vs-next-btn").addEventListener("click", nextVseprQuestion);
  document.getElementById("vs-hint-btn").addEventListener("click", () => {
    if (!vsCurrent) return;
    document.getElementById("vs-hint-btn").textContent = vsCurrent.shape.tip;
  });

  // Periodic Table search
  document.getElementById("pt-search").addEventListener("input", applyPeriodicFilters);

  // Chem Bot events
  document.getElementById("chat-new-btn").addEventListener("click", () => createNewChat(true));
  document.getElementById("chat-clear-all-btn").addEventListener("click", () => {
    if (!confirm("Delete all saved chats?")) return;
    state.chats = [];
    state.activeChatId = null;
    createNewChat(true);
  });
  document.getElementById("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    sendChatQuestion(input.value);
    input.value = "";
    input.focus();
  });
  document.querySelectorAll("#chat-suggestions .suggest-chip").forEach((chip) => {
    chip.addEventListener("click", () => sendChatQuestion(chip.textContent));
  });

  // Reference
  document.getElementById("ref-search").addEventListener("input", renderReferenceTable);
  document.getElementById("ref-category").addEventListener("change", renderReferenceTable);

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.getElementById("settings-modal").classList.contains("hidden")) {
      closeSettingsModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    const activeView = document.querySelector(".view.active")?.id;
    if (activeView === "view-flashcards") {
      if (e.code === "Space") {
        e.preventDefault();
        flipFlashcard();
      } else if (e.key === "ArrowRight") {
        nextFlashcard();
      } else if (e.key === "ArrowLeft") {
        prevFlashcard();
      } else if (e.key === "1") {
        rateFlashcard("again");
      } else if (e.key === "2") {
        rateFlashcard("good");
      } else if (e.key === "3") {
        rateFlashcard("mastered");
      }
    } else if (activeView === "view-quiz" && qzAnswered && e.key === "Enter") {
      nextQuizQuestion();
    } else if (activeView === "view-nomenclature" && nmAnswered && e.key === "Enter") {
      nextNomenclatureQuestion();
    } else if (activeView === "view-vsepr" && vsAnswered && e.key === "Enter") {
      nextVseprQuestion();
    }
  });
});
