// Built-in offline Chem101 Tutor Chatbot (English, 简体中文, 繁體中文)

const ELEMENT_MASS_NUM = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085,
  P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Sc: 44.956,
  Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693,
  Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.63, As: 74.922, Se: 78.971, Br: 79.904,
  Kr: 83.798, Rb: 85.468, Sr: 87.62, Ag: 107.87, Sn: 118.71, I: 126.90, Xe: 131.29,
  Cs: 132.91, Ba: 137.33, Au: 196.97, Hg: 200.59, Pb: 207.2
};

// Chinese aliases -> polyatomic ion id
const ION_ZH_MAP = [
  { id: "ammonium", keys: ["铵根", "銨根", "铵离子", "銨離子"] },
  { id: "hydronium", keys: ["水合氢", "水合氫"] },
  { id: "hydroxide", keys: ["氢氧根", "氫氧根"] },
  { id: "perchlorate", keys: ["高氯酸根"] },
  { id: "hypochlorite", keys: ["次氯酸根"] },
  { id: "chlorite", keys: ["亚氯酸根", "亞氯酸根"] },
  { id: "chlorate", keys: ["氯酸根"] },
  { id: "nitrite", keys: ["亚硝酸根", "亞硝酸根"] },
  { id: "nitrate", keys: ["硝酸根"] },
  { id: "bicarbonate", keys: ["碳酸氢根", "碳酸氫根", "小苏打"] },
  { id: "carbonate", keys: ["碳酸根"] },
  { id: "thiosulfate", keys: ["硫代硫酸根"] },
  { id: "hydrogen-sulfate", keys: ["硫酸氢根", "硫酸氫根"] },
  { id: "hydrogen-sulfite", keys: ["亚硫酸氢根", "亞硫酸氫根"] },
  { id: "sulfite", keys: ["亚硫酸根", "亞硫酸根"] },
  { id: "sulfate", keys: ["硫酸根"] },
  { id: "dihydrogen-phosphate", keys: ["磷酸二氢根", "磷酸二氫根"] },
  { id: "hydrogen-phosphate", keys: ["磷酸氢根", "磷酸氫根"] },
  { id: "phosphite", keys: ["亚磷酸根", "亞磷酸根"] },
  { id: "phosphate", keys: ["磷酸根"] },
  { id: "acetate", keys: ["醋酸根", "乙酸根"] },
  { id: "thiocyanate", keys: ["硫氰酸根"] },
  { id: "cyanate", keys: ["氰酸根"] },
  { id: "cyanide", keys: ["氰根"] },
  { id: "peroxide", keys: ["过氧根", "過氧根", "过氧化"] },
  { id: "permanganate", keys: ["高锰酸根", "高錳酸根"] },
  { id: "dichromate", keys: ["重铬酸根", "重鉻酸根"] },
  { id: "chromate", keys: ["铬酸根", "鉻酸根"] },
  { id: "oxalate", keys: ["草酸根"] },
  { id: "formate", keys: ["甲酸根"] },
  { id: "azide", keys: ["叠氮", "疊氮"] },
  { id: "silicate", keys: ["硅酸根", "矽酸根"] },
  { id: "borate", keys: ["硼酸根"] },
  { id: "mercury-i", keys: ["亚汞", "亞汞"] }
];

// Chinese element names -> symbol
const ELEMENT_ZH_MAP = {
  "氢": "H", "氫": "H", "氦": "He", "锂": "Li", "鋰": "Li", "铍": "Be", "鈹": "Be",
  "硼": "B", "碳": "C", "氮": "N", "氧": "O", "氟": "F", "氖": "Ne",
  "钠": "Na", "鈉": "Na", "镁": "Mg", "鎂": "Mg", "铝": "Al", "鋁": "Al",
  "硅": "Si", "矽": "Si", "磷": "P", "硫": "S", "氯": "Cl", "氩": "Ar", "氬": "Ar",
  "钾": "K", "鉀": "K", "钙": "Ca", "鈣": "Ca", "铁": "Fe", "鐵": "Fe",
  "铜": "Cu", "銅": "Cu", "锌": "Zn", "鋅": "Zn", "银": "Ag", "銀": "Ag",
  "金": "Au", "汞": "Hg", "铅": "Pb", "鉛": "Pb", "锡": "Sn", "錫": "Sn",
  "溴": "Br", "碘": "I", "钡": "Ba", "鋇": "Ba", "锶": "Sr", "鍶": "Sr",
  "锰": "Mn", "錳": "Mn", "铬": "Cr", "鉻": "Cr", "镍": "Ni", "鎳": "Ni",
  "钴": "Co", "鈷": "Co"
};

// Chinese VSEPR shape keywords -> shape id
const VSEPR_ZH_MAP = [
  { id: "linear-2", keys: ["直线型", "直線型", "直线形", "直線形"] },
  { id: "trigonal-planar", keys: ["平面三角形"] },
  { id: "trigonal-pyramidal", keys: ["三角锥", "三角錐"] },
  { id: "trigonal-bipyramidal", keys: ["三角双锥", "三角雙錐"] },
  { id: "seesaw", keys: ["跷跷板", "蹺蹺板"] },
  { id: "t-shaped", keys: ["t型", "t形"] },
  { id: "square-pyramidal", keys: ["四角锥", "四角錐"] },
  { id: "square-planar", keys: ["平面正方形"] },
  { id: "octahedral", keys: ["八面体", "八面體"] },
  { id: "tetrahedral", keys: ["四面体", "四面體"] },
  { id: "bent-4", keys: ["弯曲", "彎曲", "折线", "折線", "v形", "水分子", "水"] }
];

function detectReplyLang(rawText) {
  const hasCJK = /[\u4e00-\u9fff]/.test(rawText);
  if (hasCJK) {
    if (typeof state !== "undefined" && state.lang === "zh-TW") return "zh-TW";
    // Detect common Traditional characters
    if (/[嗎什麼這個為會裡點開關體學氫氧鈣鈉鉀鐵銅銀鉛鋁矽錳鉻亞過離子酸週]/u.test(rawText)) {
      return "zh-TW";
    }
    return "zh-CN";
  }
  if (typeof state !== "undefined" && (state.lang === "zh-CN" || state.lang === "zh-TW")) {
    return state.lang;
  }
  return "en";
}

function computeMolarMass(formula) {
  function parse(str) {
    const counts = {};
    const stack = [counts];
    let i = 0;
    while (i < str.length) {
      if (str[i] === "(") {
        stack.push({});
        i++;
      } else if (str[i] === ")") {
        i++;
        let numStr = "";
        while (i < str.length && /\d/.test(str[i])) numStr += str[i++];
        const mult = numStr ? parseInt(numStr, 10) : 1;
        const popped = stack.pop();
        if (!stack.length) return null;
        const top = stack[stack.length - 1];
        for (const [el, cnt] of Object.entries(popped)) {
          top[el] = (top[el] || 0) + cnt * mult;
        }
      } else if (/[A-Z]/.test(str[i])) {
        let sym = str[i++];
        while (i < str.length && /[a-z]/.test(str[i])) sym += str[i++];
        let numStr = "";
        while (i < str.length && /\d/.test(str[i])) numStr += str[i++];
        const cnt = numStr ? parseInt(numStr, 10) : 1;
        const top = stack[stack.length - 1];
        top[sym] = (top[sym] || 0) + cnt;
      } else {
        return null;
      }
    }
    return stack.length === 1 ? counts : null;
  }

  const counts = parse(formula.trim());
  if (!counts || Object.keys(counts).length === 0) return null;
  let total = 0;
  const parts = [];
  for (const [sym, cnt] of Object.entries(counts)) {
    const m = ELEMENT_MASS_NUM[sym];
    if (!m) return null;
    const sub = m * cnt;
    total += sub;
    parts.push(`${sym}: ${cnt} × ${m} = ${sub.toFixed(3)}`);
  }
  return { total, parts };
}

function generateBotReply(rawQuestion) {
  const q = rawQuestion.trim();
  const ql = q.toLowerCase();
  const lang = detectReplyLang(q);
  const isTW = lang === "zh-TW";
  const isZH = lang === "zh-CN" || lang === "zh-TW";

  // 1. Greetings / Help
  if (/^(hi|hello|hey|yo|sup|help|what can you do)\b/.test(ql) || /你好|您好|嗨|哈喽|哈囉|帮助|幫助|你可以做|你能做/.test(q)) {
    if (isTW) {
      return (
        "嗨！我是 **Chem101 化學助手**，內建離線化學助教。你可以問我：\n" +
        "• **多原子離子：** *「什麼是硫酸根？」* 或 *「NH4 的電荷？」*\n" +
        "• **元素查詢：** *「介紹一下氧」* 或 *「元素 26」*\n" +
        "• **莫耳質量：** *「Ca(NO3)2 的莫耳質量」*\n" +
        "• **VSEPR 構型：** *「NH3 的形狀？」* 或 *「水的鍵角」*\n" +
        "• **溶解度：** *「AgCl 溶不溶？」* 或 *「溶解度規則」*\n" +
        "• **命名規則：** *「怎麼命名酸？」* 或 *「-ate 跟 -ite 的差別」*"
      );
    }
    if (isZH) {
      return (
        "嗨！我是 **Chem101 化学助手**，内置离线化学助教。你可以问我：\n" +
        "• **多原子离子：** *“什么是硫酸根？”* 或 *“NH4 的电荷？”*\n" +
        "• **元素查询：** *“介绍一下氧”* 或 *“元素 26”*\n" +
        "• **摩尔质量：** *“Ca(NO3)2 的摩尔质量”*\n" +
        "• **VSEPR 构型：** *“NH3 的形状？”* 或 *“水的键角”*\n" +
        "• **溶解度：** *“AgCl 溶不溶？”* 或 *“溶解度规则”*\n" +
        "• **命名规则：** *“怎么命名酸？”* 或 *“-ate 和 -ite 的区别”*"
      );
    }
    return (
      "Hey! I'm **Chem101 Bot**, your built-in offline chemistry tutor. You can ask me:\n" +
      "• **Polyatomic ions:** *\"What is sulfate?\"* or *\"Charge of NH4?\"*\n" +
      "• **Elements:** *\"Tell me about Oxygen\"* or *\"Element 26\"*\n" +
      "• **Molar mass:** *\"Molar mass of Ca(NO3)2\"*\n" +
      "• **VSEPR shapes:** *\"Shape of AX3E?\"* or *\"Bond angle of water\"*\n" +
      "• **Solubility:** *\"Is AgCl soluble?\"* or *\"Explain solubility rules\"*\n" +
      "• **Naming rules:** *\"Difference between -ate and -ite?\"* or *\"How to name acids?\"*"
    );
  }

  // 2. Molar Mass calculation
  if (/molar mass|molecular weight|mass of\b|摩尔质量|摩爾質量|莫耳質量|分子量/.test(ql)) {
    const formulaMatch = q.match(/([A-Z][A-Za-z0-9()]{0,20})/);
    if (formulaMatch) {
      const formula = formulaMatch[1];
      const res = computeMolarMass(formula);
      if (res) {
        const label = isTW
          ? `**${formula} 的莫耳質量：** **${res.total.toFixed(3)} g/mol**`
          : isZH
            ? `**${formula} 的摩尔质量：** **${res.total.toFixed(3)} g/mol**`
            : `**Molar mass of ${formula}:** **${res.total.toFixed(3)} g/mol**`;
        return `${label}\n\n${res.parts.map((p) => `• ${p}`).join("\n")}`;
      }
    }
    return isTW
      ? "試著這樣問：*「H2SO4 的莫耳質量」* 或 *「Ca(NO3)2 的莫耳質量」*。"
      : isZH
        ? "试试这样问：*“H2SO4 的摩尔质量”* 或 *“Ca(NO3)2 的摩尔质量”*。"
        : "Try asking like: *\"Molar mass of H2SO4\"* or *\"Molar mass of Ca(NO3)2\"*.";
  }

  // 3. Solubility questions
  if (/solubl|precipitat|dissolv|溶解|沉淀|沉澱|溶不溶/.test(ql)) {
    if (/rule|规则|規則/.test(ql)) {
      if (isTW) {
        return (
          "**溶解度規則（25°C 水溶液）：**\n" +
          "• **一定可溶：** 1A 族（`Li⁺, Na⁺, K⁺`）、`NH₄⁺`、`NO₃⁻`、`C₂H₃O₂⁻`、`ClO₃⁻`、`ClO₄⁻`。\n" +
          "• **通常可溶：** 鹵化物（`Cl⁻, Br⁻, I⁻`），例外：`Ag⁺, Pb²⁺, Hg₂²⁺`；硫酸鹽（`SO₄²⁻`），例外：`Ba²⁺, Sr²⁺, Pb²⁺, Hg₂²⁺`。\n" +
          "• **通常不溶：** `CO₃²⁻, PO₄³⁻, CrO₄²⁻`、`OH⁻`（除 1A、`NH₄⁺, Ba²⁺, Sr²⁺`）與 `S²⁻`（除 1A、`NH₄⁺, Ca²⁺, Sr²⁺, Ba²⁺`）。"
        );
      }
      if (isZH) {
        return (
          "**溶解度规则（25°C 水溶液）：**\n" +
          "• **一定可溶：** 1A 族（`Li⁺, Na⁺, K⁺`）、`NH₄⁺`、`NO₃⁻`、`C₂H₃O₂⁻`、`ClO₃⁻`、`ClO₄⁻`。\n" +
          "• **通常可溶：** 卤化物（`Cl⁻, Br⁻, I⁻`），例外：`Ag⁺, Pb²⁺, Hg₂²⁺`；硫酸盐（`SO₄²⁻`），例外：`Ba²⁺, Sr²⁺, Pb²⁺, Hg₂²⁺`。\n" +
          "• **通常不溶：** `CO₃²⁻, PO₄³⁻, CrO₄²⁻`、`OH⁻`（除 1A、`NH₄⁺, Ba²⁺, Sr²⁺`）和 `S²⁻`（除 1A、`NH₄⁺, Ca²⁺, Sr²⁺, Ba²⁺`）。"
        );
      }
      return (
        "**Quick Solubility Rules (25°C):**\n" +
        "• **Always soluble:** Group 1A (`Li⁺, Na⁺, K⁺`), `NH₄⁺`, `NO₃⁻`, `C₂H₃O₂⁻`, `ClO₃⁻`, `ClO₄⁻`.\n" +
        "• **Usually soluble:** Halides (`Cl⁻, Br⁻, I⁻`) except `Ag⁺, Pb²⁺, Hg₂²⁺`; Sulfates (`SO₄²⁻`) except `Ba²⁺, Sr²⁺, Pb²⁺, Hg₂²⁺`.\n" +
        "• **Usually insoluble:** `CO₃²⁻, PO₄³⁻, CrO₄²⁻`, `OH⁻` (except Group 1A, `NH₄⁺, Ba²⁺, Sr²⁺`), and `S²⁻` (except Group 1A, `NH₄⁺, Ca²⁺, Sr²⁺, Ba²⁺`).\n\n" +
        "Check out the **Reference** tab for an interactive Solubility Checker!"
      );
    }

    const catMatch = [
      { keys: ["ag", "silver", "银", "銀"], id: "Ag" },
      { keys: ["pb", "lead", "铅", "鉛"], id: "Pb" },
      { keys: ["hg2", "mercury", "汞"], id: "Hg2" },
      { keys: ["ba", "barium", "钡", "鋇"], id: "Ba" },
      { keys: ["sr", "strontium", "锶", "鍶"], id: "Sr" },
      { keys: ["ca", "calcium", "钙", "鈣"], id: "Ca" },
      { keys: ["na", "sodium", "钠", "鈉"], id: "Na" },
      { keys: ["k", "potassium", "钾", "鉀"], id: "K" },
      { keys: ["nh4", "ammonium", "铵", "銨"], id: "NH4" },
      { keys: ["li", "lithium", "锂", "鋰"], id: "Li" },
      { keys: ["fe", "iron", "铁", "鐵"], id: "Fe" },
      { keys: ["cu", "copper", "铜", "銅"], id: "Cu" },
      { keys: ["mg", "magnesium", "镁", "鎂"], id: "Mg" },
      { keys: ["al", "aluminum", "铝", "鋁"], id: "Al" }
    ].find((c) => c.keys.some((k) => /[\u4e00-\u9fff]/.test(k) ? q.includes(k) : new RegExp(`\\b${k}`, "i").test(q)));

    const anMatch = [
      { keys: ["so4", "sulfate", "硫酸"], id: "SO4" },
      { keys: ["no3", "nitrate", "硝酸"], id: "NO3" },
      { keys: ["co3", "carbonate", "碳酸"], id: "CO3" },
      { keys: ["po4", "phosphate", "磷酸"], id: "PO4" },
      { keys: ["oh", "hydroxide", "氢氧化", "氫氧化", "氢氧", "氫氧"], id: "OH" },
      { keys: ["c2h3o2", "acetate", "醋酸", "乙酸"], id: "C2H3O2" },
      { keys: ["cl", "chloride", "氯化", "氯"], id: "Cl" },
      { keys: ["br", "bromide", "溴化", "溴"], id: "Br" },
      { keys: ["i", "iodide", "碘化", "碘"], id: "I" },
      { keys: ["s", "sulfide", "硫化"], id: "S" }
    ].find((a) => a.keys.some((k) => /[\u4e00-\u9fff]/.test(k) ? q.includes(k) : new RegExp(`${k}\\b|${k}\\d`, "i").test(q)));

    if (catMatch && anMatch && typeof evaluateSolubility === "function") {
      const res = evaluateSolubility(catMatch.id, anMatch.id);
      if (isZH) {
        const st = res.status.startsWith("Soluble")
          ? (isTW ? "可溶 (aq)" : "可溶 (aq)")
          : res.status.startsWith("Slightly")
            ? (isTW ? "微溶" : "微溶")
            : (isTW ? "不溶 / 沉澱 (s)" : "不溶 / 沉淀 (s)");
        return `**${isTW ? "結果" : "结果"}：${st}**\n${res.reason}`;
      }
      return `**Result: ${res.status}**\n${res.reason}`;
    }
  }

  // 4. Naming rules questions
  if (/-ate|-ite|oxyanion|per-|hypo-|含氧酸根|酸根规律|酸根規律/.test(ql)) {
    if (isTW) {
      return (
        "**含氧酸根命名規律：**\n" +
        "• **per-___-ate（高…酸根）：** 比 `-ate` 多 1 個氧（`ClO₄⁻` perchlorate）\n" +
        "• **___-ate（…酸根）：** 基準離子（`ClO₃⁻` chlorate、`SO₄²⁻` sulfate）\n" +
        "• **___-ite（亞…酸根）：** 比 `-ate` 少 1 個氧（`ClO₂⁻` chlorite、`SO₃²⁻` sulfite）\n" +
        "• **hypo-___-ite（次…酸根）：** 比 `-ate` 少 2 個氧（`ClO⁻` hypochlorite）\n" +
        "*同系列的電荷保持不變！*"
      );
    }
    if (isZH) {
      return (
        "**含氧酸根命名规律：**\n" +
        "• **per-___-ate（高…酸根）：** 比 `-ate` 多 1 个氧（`ClO₄⁻` perchlorate）\n" +
        "• **___-ate（…酸根）：** 基准离子（`ClO₃⁻` chlorate、`SO₄²⁻` sulfate）\n" +
        "• **___-ite（亚…酸根）：** 比 `-ate` 少 1 个氧（`ClO₂⁻` chlorite、`SO₃²⁻` sulfite）\n" +
        "• **hypo-___-ite（次…酸根）：** 比 `-ate` 少 2 个氧（`ClO⁻` hypochlorite）\n" +
        "*同系列的电荷保持不变！*"
      );
    }
    return (
      "**Oxyanion Naming Pattern:**\n" +
      "• **per-___-ate:** +1 oxygen than `-ate` (e.g., `ClO₄⁻` perchlorate)\n" +
      "• **___-ate:** base ion (e.g., `ClO₃⁻` chlorate, `SO₄²⁻` sulfate, `NO₃⁻` nitrate)\n" +
      "• **___-ite:** −1 oxygen than `-ate` (e.g., `ClO₂⁻` chlorite, `SO₃²⁻` sulfite)\n" +
      "• **hypo-___-ite:** −2 oxygens than `-ate` (e.g., `ClO⁻` hypochlorite)\n" +
      "*Notice the charge stays the same across the whole series!*"
    );
  }
  if (/acid/.test(ql) && /(name|naming|rule|how)/.test(ql) || (/酸/.test(q) && /命名|规则|規則|怎么|怎麼/.test(q))) {
    if (isTW) {
      return (
        "**酸的命名規則：**\n" +
        "1. **-ide** 陰離子 → **hydro-___-ic acid**（`HCl` = hydrochloric acid）\n" +
        "2. **-ate** 陰離子 → **___-ic acid**（`HNO₃` = nitric acid、`H₂SO₄` = sulfuric acid）\n" +
        "3. **-ite** 陰離子 → **___-ous acid**（`HNO₂` = nitrous acid、`H₂SO₃` = sulfurous acid）"
      );
    }
    if (isZH) {
      return (
        "**酸的命名规则：**\n" +
        "1. **-ide** 阴离子 → **hydro-___-ic acid**（`HCl` = hydrochloric acid）\n" +
        "2. **-ate** 阴离子 → **___-ic acid**（`HNO₃` = nitric acid、`H₂SO₄` = sulfuric acid）\n" +
        "3. **-ite** 阴离子 → **___-ous acid**（`HNO₂` = nitrous acid、`H₂SO₃` = sulfurous acid）"
      );
    }
    return (
      "**Acid Naming Rules:**\n" +
      "1. **-ide** anion → **hydro-___-ic acid** (`HCl` = hydrochloric acid, `H₂S` = hydrosulfuric acid)\n" +
      "2. **-ate** anion → **___-ic acid** (`HNO₃` = nitric acid, `H₂SO₄` = sulfuric acid)\n" +
      "3. **-ite** anion → **___-ous acid** (`HNO₂` = nitrous acid, `H₂SO₃` = sulfurous acid)\n" +
      "*Easy mnemonic:* \"I **ate** something **ic**ky, and the **ite** was delici**ous**!\""
    );
  }
  if (/roman numeral|transition metal|罗马数字|羅馬數字|过渡金属|過渡金屬/.test(ql)) {
    return isTW
      ? "**過渡金屬的羅馬數字：** 像 `Fe, Cu, Co, Cr, Pb, Sn` 這類金屬有多種價數，羅馬數字表示**金屬離子的電荷**，不是下標！\n• `FeCl₃`：3 個 `Cl⁻` = −3 → `Fe` 為 **+3** → **iron(III) chloride**。"
      : isZH
        ? "**过渡金属的罗马数字：** 像 `Fe, Cu, Co, Cr, Pb, Sn` 这类金属有多种价态，罗马数字表示**金属离子的电荷**，不是下标！\n• `FeCl₃`：3 个 `Cl⁻` = −3 → `Fe` 为 **+3** → **iron(III) chloride**。"
        : "**Roman Numerals for Transition Metals:**\nMany transition metals (like `Fe, Cu, Co, Cr, Pb, Sn`) can form more than one charge. The Roman numeral tells you the **charge on the metal**, NOT the subscript!\n• `FeCl₃`: 3 `Cl⁻` = −3, so `Fe` must be **+3** → **iron(III) chloride**.\n• `Fe₂(SO₄)₃`: 3 `SO₄²⁻` = −6, split across 2 `Fe` → **iron(III) sulfate**.";
  }
  if (/prefix|covalent|molecular|前缀|前綴|共价|共價/.test(ql)) {
    return isTW
      ? "**共價前綴（1–10）：** 1 `mono-`, 2 `di-`, 3 `tri-`, 4 `tetra-`, 5 `penta-`, 6 `hexa-`, 7 `hepta-`, 8 `octa-`, 9 `nona-`, 10 `deca-`。\n• 第一個元素省略 `mono-`（`CO₂` = carbon dioxide）。\n• `oxide` 前省略結尾的 `a/o`（`N₂O₄` = dinitrogen tetroxide）。"
      : isZH
        ? "**共价前缀（1–10）：** 1 `mono-`, 2 `di-`, 3 `tri-`, 4 `tetra-`, 5 `penta-`, 6 `hexa-`, 7 `hepta-`, 8 `octa-`, 9 `nona-`, 10 `deca-`。\n• 第一个元素省略 `mono-`（`CO₂` = carbon dioxide）。\n• `oxide` 前省略结尾的 `a/o`（`N₂O₄` = dinitrogen tetroxide）。"
        : "**Covalent Prefixes (1–10):**\n1 `mono-`, 2 `di-`, 3 `tri-`, 4 `tetra-`, 5 `penta-`, 6 `hexa-`, 7 `hepta-`, 8 `octa-`, 9 `nona-`, 10 `deca-`.\n\n• Omit `mono-` on the **first** element (`CO₂` = carbon dioxide, not monocarbon dioxide).\n• Drop trailing `a/o` before `oxide` (`N₂O₄` = dinitrogen tetroxide, `CO` = carbon monoxide).";
  }

  // 5. Polyatomic ion lookup (English & Chinese)
  if (typeof POLYATOMIC_IONS !== "undefined") {
    let ion = null;
    const zhHit = ION_ZH_MAP.find((entry) => entry.keys.some((k) => q.includes(k)));
    if (zhHit) {
      ion = POLYATOMIC_IONS.find((i) => i.id === zhHit.id);
    }
    if (!ion) {
      ion = POLYATOMIC_IONS.find((i) => {
        const names = [i.name, ...(i.altNames || [])];
        return names.some((n) => ql.includes(n.toLowerCase())) ||
          new RegExp(`\\b${i.formula.toLowerCase()}\\b`).test(ql);
      });
    }
    if (ion) {
      const charge = ion.charge > 0 ? `+${ion.charge}` : `${ion.charge}`;
      return (
        `**${ion.name.charAt(0).toUpperCase() + ion.name.slice(1)}** (\`${ion.formula}\`, ${isTW ? "電荷" : isZH ? "电荷" : "charge"} **${charge}**)\n` +
        `• ${isTW ? "分類" : isZH ? "分类" : "Category"}: ${CATEGORY_LABELS[ion.category] || ion.category}\n` +
        `• ${isTW ? "提示" : isZH ? "提示" : "Tip"}: ${ion.hint}`
      );
    }
  }

  // 6. VSEPR lookup (English & Chinese)
  if (typeof VSEPR_SHAPES !== "undefined") {
    const qCompact = ql.replace(/\s+/g, "");
    let shape = null;
    const zhShape = VSEPR_ZH_MAP.find((entry) => entry.keys.some((k) => q.includes(k)));
    if (zhShape) {
      shape = VSEPR_SHAPES.find((s) => s.id === zhShape.id);
    }
    if (!shape) {
      shape = VSEPR_SHAPES.find((s) =>
        qCompact.includes(s.axe.toLowerCase()) ||
        ql.includes(s.molecularGeo.toLowerCase()) ||
        (s.altNames && s.altNames.some((a) => ql.includes(a.toLowerCase()))) ||
        (ql.includes("water") && s.id === "bent-4") ||
        (ql.includes("h2o") && s.id === "bent-4") ||
        (ql.includes("nh3") && s.id === "trigonal-pyramidal") ||
        (ql.includes("ch4") && s.id === "tetrahedral") ||
        (ql.includes("sf6") && s.id === "octahedral") ||
        (ql.includes("xef4") && s.id === "square-planar") ||
        (ql.includes("pcl5") && s.id === "trigonal-bipyramidal")
      );
    }
    if (shape) {
      return (
        `**VSEPR — ${shape.molecularGeo.charAt(0).toUpperCase() + shape.molecularGeo.slice(1)} (\`${shape.axe}\`)**\n` +
        `• ${isTW ? "電子域數" : isZH ? "电子域数" : "Steric number"}: **${shape.steric}** (${shape.bonding} BP, ${shape.lone} LP)\n` +
        `• ${isTW ? "電子幾何" : isZH ? "电子几何" : "Electron geometry"}: ${shape.electronGeo}\n` +
        `• ${isTW ? "鍵角" : isZH ? "键角" : "Bond angle"}: **${shape.angle}** • ${isTW ? "混成" : isZH ? "杂化" : "Hybridization"}: **${shape.hybridization}**\n` +
        `• ${isTW ? "範例" : isZH ? "示例" : "Examples"}: ${shape.examples}`
      );
    }
  }

  // 7. Periodic Table element lookup (English & Chinese)
  if (typeof ELEMENTS !== "undefined") {
    const numMatch = ql.match(/\belement\s*(\d{1,3})\b|\batomic number\s*(\d{1,3})\b|元素\s*(\d{1,3})|原子序[号数數]?\s*(\d{1,3})/);
    let el = null;
    if (numMatch) {
      const z = parseInt(numMatch[1] || numMatch[2] || numMatch[3] || numMatch[4], 10);
      el = ELEMENTS.find((e) => e.z === z);
    }
    if (!el) {
      const zhSymKey = Object.keys(ELEMENT_ZH_MAP).find((k) => q.includes(k));
      if (zhSymKey) {
        el = ELEMENTS.find((e) => e.symbol === ELEMENT_ZH_MAP[zhSymKey]);
      }
    }
    if (!el) {
      el = ELEMENTS.find((e) =>
        new RegExp(`\\b${e.name.toLowerCase()}\\b`).test(ql) ||
        (e.symbol.length >= 2 && new RegExp(`\\b${e.symbol}\\b`).test(q))
      );
    }
    if (el) {
      const econfig = typeof getElectronConfigPlain === "function" ? getElectronConfigPlain(el.z) : "";
      const econfigLine = econfig
        ? `\n• ${isTW ? "電子組態" : isZH ? "电子排布" : "Electron config"}: \`${econfig}\``
        : "";
      return (
        `**${el.name} (${el.symbol})** — ${isTW ? "原子序" : isZH ? "原子序数" : "Atomic #"} **${el.z}**\n` +
        `• ${isTW ? "原子量" : isZH ? "原子量" : "Atomic mass"}: **${el.mass} u**\n` +
        `• ${isTW ? "系列" : isZH ? "系列" : "Series"}: ${SERIES_MAP[el.series]}\n` +
        `• ${isTW ? "狀態" : isZH ? "状态" : "State at STP"}: ${el.phase} • ${isTW ? "電負度" : isZH ? "电负性" : "Electronegativity"}: ${el.eneg}\n` +
        `• ${isTW ? "常見電荷" : isZH ? "常见电荷" : "Common charge"}: **${el.commonCharge}** • ${isTW ? "電子層" : isZH ? "电子层" : "Shells"}: ${el.shells}` +
        econfigLine
      );
    }
  }

  // 8. Fallback
  if (isTW) {
    return (
      "我是離線化學助教，支援中文與英文提問！你可以試試：\n" +
      "• *「什麼是硫酸根？」* 或 *「硝酸根的電荷」*\n" +
      "• *「Ca(NO3)2 的莫耳質量」*\n" +
      "• *「AgCl 溶不溶？」* 或 *「溶解度規則」*\n" +
      "• *「NH3 的形狀？」* 或 *「AX4E2」*\n" +
      "• *「怎麼命名酸？」* 或 *「介紹元素 26」*"
    );
  }
  if (isZH) {
    return (
      "我是离线化学助教，支持中文与英文提问！你可以试试：\n" +
      "• *“什么是硫酸根？”* 或 *“硝酸根的电荷”*\n" +
      "• *“Ca(NO3)2 的摩尔质量”*\n" +
      "• *“AgCl 溶不溶？”* 或 *“溶解度规则”*\n" +
      "• *“NH3 的形状？”* 或 *“AX4E2”*\n" +
      "• *“怎么命名酸？”* 或 *“介绍元素 26”*"
    );
  }
  return (
    "I'm a local offline chemistry tutor, so I understand questions about:\n" +
    "• **Polyatomic ions** (e.g., *\"What is sulfate?\"*)\n" +
    "• **Elements** (e.g., *\"Tell me about carbon\"* or *\"element 26\"*)\n" +
    "• **Molar mass** (e.g., *\"Molar mass of Ca(NO3)2\"*)\n" +
    "• **Solubility** (e.g., *\"Is AgCl soluble?\"*)\n" +
    "• **VSEPR shapes** (e.g., *\"Shape of NH3?\"* or *\"AX4E2\"*)\n" +
    "• **Naming rules** (*\"-ate vs -ite\"*, *\"acid rules\"*, *\"covalent prefixes\"*)\n\n" +
    "Try rephrasing your question with one of those keywords!"
  );
}
