// College Gen Chem 1 Chemistry Dataset for Danjo

const CATEGORY_LABELS = {
  core: "Common Core",
  halogen: "Halogen Oxyanions",
  "sulfur-phosphorus": "Sulfur & Phosphorus",
  "nitrogen-carbon": "Nitrogen & Carbon",
  "metal-other": "Metals & Other"
};

const POLYATOMIC_IONS = [
  // Common Core
  { id: "ammonium", name: "ammonium", formula: "NH4", charge: 1, category: "core", hint: "The most common polyatomic cation (+1)." },
  { id: "hydronium", name: "hydronium", formula: "H3O", charge: 1, category: "core", hint: "Water (H2O) plus one H+ proton." },
  { id: "hydroxide", name: "hydroxide", formula: "OH", charge: -1, category: "core", hint: "The classic strong-base anion (-1)." },
  { id: "nitrate", name: "nitrate", formula: "NO3", charge: -1, category: "core", hint: "1 N, 3 O, charge -1. Forms nitric acid (HNO3)." },
  { id: "nitrite", name: "nitrite", formula: "NO2", charge: -1, category: "core", hint: "One fewer oxygen than nitrate (-1)." },
  { id: "carbonate", name: "carbonate", formula: "CO3", charge: -2, category: "core", hint: "1 C, 3 O, charge -2. Forms carbonic acid (H2CO3)." },
  { id: "bicarbonate", name: "hydrogen carbonate", altNames: ["bicarbonate"], formula: "HCO3", charge: -1, category: "core", hint: "Also called bicarbonate: carbonate + H+ reduces charge by 1." },
  { id: "sulfate", name: "sulfate", formula: "SO4", charge: -2, category: "core", hint: "1 S, 4 O, charge -2. Forms sulfuric acid (H2SO4)." },
  { id: "sulfite", name: "sulfite", formula: "SO3", charge: -2, category: "core", hint: "One fewer oxygen than sulfate (-2)." },
  { id: "phosphate", name: "phosphate", formula: "PO4", charge: -3, category: "core", hint: "1 P, 4 O, charge -3. Forms phosphoric acid (H3PO4)." },
  { id: "acetate", name: "acetate", altFormulas: ["CH3COO", "CH3CO2"], formula: "C2H3O2", charge: -1, category: "core", hint: "Also written CH3COO-. Forms acetic acid (HC2H3O2)." },
  { id: "cyanide", name: "cyanide", formula: "CN", charge: -1, category: "core", hint: "One carbon triple-bonded to one nitrogen (-1)." },
  { id: "peroxide", name: "peroxide", formula: "O2", charge: -2, category: "core", hint: "Two oxygens bonded together with total charge -2 (each O is -1)." },

  // Halogen Oxyanions
  { id: "perchlorate", name: "perchlorate", formula: "ClO4", charge: -1, category: "halogen", hint: "One more oxygen than chlorate (per-…-ate)." },
  { id: "chlorate", name: "chlorate", formula: "ClO3", charge: -1, category: "halogen", hint: "Anchor of the chlorine oxyanion series: 3 O, -1." },
  { id: "chlorite", name: "chlorite", formula: "ClO2", charge: -1, category: "halogen", hint: "One fewer oxygen than chlorate (-ite)." },
  { id: "hypochlorite", name: "hypochlorite", formula: "ClO", charge: -1, category: "halogen", hint: "Active ion in bleach. Fewest oxygens (hypo-…-ite)." },
  { id: "perbromate", name: "perbromate", formula: "BrO4", charge: -1, category: "halogen", hint: "Follows the same pattern as perchlorate (4 O, -1)." },
  { id: "bromate", name: "bromate", formula: "BrO3", charge: -1, category: "halogen", hint: "Same pattern as chlorate, with bromine (3 O, -1)." },
  { id: "bromite", name: "bromite", formula: "BrO2", charge: -1, category: "halogen", hint: "One fewer oxygen than bromate (-1)." },
  { id: "hypobromite", name: "hypobromite", formula: "BrO", charge: -1, category: "halogen", hint: "Fewest oxygens in the bromine series (-1)." },
  { id: "periodate", name: "periodate", formula: "IO4", charge: -1, category: "halogen", hint: "Most oxygens in the iodine series (4 O, -1)." },
  { id: "iodate", name: "iodate", formula: "IO3", charge: -1, category: "halogen", hint: "Same pattern as chlorate, with iodine (3 O, -1)." },
  { id: "iodite", name: "iodite", formula: "IO2", charge: -1, category: "halogen", hint: "One fewer oxygen than iodate (-1)." },
  { id: "hypoiodite", name: "hypoiodite", formula: "IO", charge: -1, category: "halogen", hint: "Fewest oxygens in the iodine series (-1)." },

  // Sulfur & Phosphorus
  { id: "hydrogen-sulfate", name: "hydrogen sulfate", altNames: ["bisulfate"], formula: "HSO4", charge: -1, category: "sulfur-phosphorus", hint: "Also called bisulfate: SO4 2- + H+ = HSO4-." },
  { id: "hydrogen-sulfite", name: "hydrogen sulfite", altNames: ["bisulfite"], formula: "HSO3", charge: -1, category: "sulfur-phosphorus", hint: "Also called bisulfite: SO3 2- + H+ = HSO3-." },
  { id: "thiosulfate", name: "thiosulfate", formula: "S2O3", charge: -2, category: "sulfur-phosphorus", hint: "'Thio-' means replace one O in sulfate (SO4) with S → S2O3 2-." },
  { id: "hydrogen-phosphate", name: "hydrogen phosphate", altNames: ["monohydrogen phosphate"], formula: "HPO4", charge: -2, category: "sulfur-phosphorus", hint: "Phosphate + 1 H+ changes charge from -3 to -2." },
  { id: "dihydrogen-phosphate", name: "dihydrogen phosphate", formula: "H2PO4", charge: -1, category: "sulfur-phosphorus", hint: "Phosphate + 2 H+ changes charge from -3 to -1." },
  { id: "phosphite", name: "phosphite", formula: "PO3", charge: -3, category: "sulfur-phosphorus", hint: "One fewer oxygen than phosphate, same -3 charge." },

  // Nitrogen & Carbon
  { id: "oxalate", name: "oxalate", formula: "C2O4", charge: -2, category: "nitrogen-carbon", hint: "Dimer of CO2 with a -2 charge (forms oxalic acid, H2C2O4)." },
  { id: "cyanate", name: "cyanate", formula: "OCN", altFormulas: ["CNO"], charge: -1, category: "nitrogen-carbon", hint: "Cyanide (CN-) plus one oxygen." },
  { id: "thiocyanate", name: "thiocyanate", formula: "SCN", charge: -1, category: "nitrogen-carbon", hint: "Cyanate with O replaced by S ('thio-')." },
  { id: "formate", name: "formate", altFormulas: ["HCO2"], formula: "HCOO", charge: -1, category: "nitrogen-carbon", hint: "Conjugate base of formic acid (HCOOH)." },
  { id: "azide", name: "azide", formula: "N3", charge: -1, category: "nitrogen-carbon", hint: "Three nitrogens in a linear ion with charge -1." },

  // Metals & Other
  { id: "permanganate", name: "permanganate", formula: "MnO4", charge: -1, category: "metal-other", hint: "Deep purple ion; Mn is in the +7 oxidation state." },
  { id: "chromate", name: "chromate", formula: "CrO4", charge: -2, category: "metal-other", hint: "Bright yellow ion: 1 Cr, 4 O, charge -2." },
  { id: "dichromate", name: "dichromate", formula: "Cr2O7", charge: -2, category: "metal-other", hint: "Bright orange ion: 2 Cr, 7 O, charge -2." },
  { id: "mercury-i", name: "mercury(I)", altNames: ["mercurous"], formula: "Hg2", charge: 2, category: "metal-other", hint: "Always exists as a diatomic pair Hg2 2+, never lone Hg+." },
  { id: "silicate", name: "silicate", formula: "SiO3", charge: -2, category: "metal-other", hint: "Silicon sits below carbon, so SiO3 2- mirrors CO3 2-." },
  { id: "borate", name: "borate", formula: "BO3", charge: -3, category: "metal-other", hint: "1 B, 3 O, charge -3. Forms boric acid (H3BO3)." }
];

// Ions used by the Nomenclature Generator
const MAIN_GROUP_CATIONS = [
  { name: "sodium", formula: "Na", charge: 1 },
  { name: "potassium", formula: "K", charge: 1 },
  { name: "lithium", formula: "Li", charge: 1 },
  { name: "calcium", formula: "Ca", charge: 2 },
  { name: "magnesium", formula: "Mg", charge: 2 },
  { name: "barium", formula: "Ba", charge: 2 },
  { name: "strontium", formula: "Sr", charge: 2 },
  { name: "aluminum", formula: "Al", charge: 3 },
  { name: "zinc", formula: "Zn", charge: 2 },
  { name: "silver", formula: "Ag", charge: 1 },
  { name: "ammonium", formula: "NH4", charge: 1, polyatomic: true }
];

const TRANSITION_CATIONS = [
  { name: "iron(II)", formula: "Fe", charge: 2, roman: "II" },
  { name: "iron(III)", formula: "Fe", charge: 3, roman: "III" },
  { name: "copper(I)", formula: "Cu", charge: 1, roman: "I" },
  { name: "copper(II)", formula: "Cu", charge: 2, roman: "II" },
  { name: "cobalt(II)", formula: "Co", charge: 2, roman: "II" },
  { name: "cobalt(III)", formula: "Co", charge: 3, roman: "III" },
  { name: "chromium(III)", formula: "Cr", charge: 3, roman: "III" },
  { name: "lead(II)", formula: "Pb", charge: 2, roman: "II" },
  { name: "lead(IV)", formula: "Pb", charge: 4, roman: "IV" },
  { name: "tin(II)", formula: "Sn", charge: 2, roman: "II" },
  { name: "tin(IV)", formula: "Sn", charge: 4, roman: "IV" },
  { name: "nickel(II)", formula: "Ni", charge: 2, roman: "II" },
  { name: "manganese(II)", formula: "Mn", charge: 2, roman: "II" },
  { name: "gold(III)", formula: "Au", charge: 3, roman: "III" }
];

const MONATOMIC_ANIONS = [
  { name: "chloride", formula: "Cl", charge: -1, polyatomic: false },
  { name: "bromide", formula: "Br", charge: -1, polyatomic: false },
  { name: "iodide", formula: "I", charge: -1, polyatomic: false },
  { name: "fluoride", formula: "F", charge: -1, polyatomic: false },
  { name: "oxide", formula: "O", charge: -2, polyatomic: false },
  { name: "sulfide", formula: "S", charge: -2, polyatomic: false },
  { name: "nitride", formula: "N", charge: -3, polyatomic: false },
  { name: "phosphide", formula: "P", charge: -3, polyatomic: false }
];

const COVALENT_COMPOUNDS = [
  { formula: "CO", name: "carbon monoxide", hint: "Omit 'mono-' on the first element; drop one 'o' in mono+oxide." },
  { formula: "CO2", name: "carbon dioxide", hint: "1 C (no mono-), 2 O (di-oxide)." },
  { formula: "N2O", name: "dinitrogen monoxide", hint: "2 N (di-), 1 O (monoxide)." },
  { formula: "NO", name: "nitrogen monoxide", hint: "1 N (no mono-), 1 O (monoxide)." },
  { formula: "NO2", name: "nitrogen dioxide", hint: "1 N (no mono-), 2 O (dioxide)." },
  { formula: "N2O3", name: "dinitrogen trioxide", hint: "2 N (di-), 3 O (tri-)." },
  { formula: "N2O4", name: "dinitrogen tetroxide", hint: "Drop the 'a' in tetra- before oxide → tetroxide." },
  { formula: "N2O5", name: "dinitrogen pentoxide", hint: "Drop the 'a' in penta- before oxide → pentoxide." },
  { formula: "SO2", name: "sulfur dioxide", hint: "1 S (no mono-), 2 O (dioxide)." },
  { formula: "SO3", name: "sulfur trioxide", hint: "1 S (no mono-), 3 O (trioxide)." },
  { formula: "SF6", name: "sulfur hexafluoride", hint: "1 S, 6 F (hexa-)." },
  { formula: "PCl3", name: "phosphorus trichloride", hint: "1 P, 3 Cl (tri-)." },
  { formula: "PCl5", name: "phosphorus pentachloride", hint: "1 P, 5 Cl (penta-)." },
  { formula: "P4O10", name: "tetraphosphorus decoxide", altNames: ["tetraphosphorus decaoxide"], hint: "4 P (tetra-), 10 O (decoxide)." },
  { formula: "P2O5", name: "diphosphorus pentoxide", hint: "2 P (di-), 5 O (pentoxide)." },
  { formula: "CCl4", name: "carbon tetrachloride", hint: "1 C, 4 Cl (tetra-)." },
  { formula: "CS2", name: "carbon disulfide", hint: "1 C, 2 S (di-)." },
  { formula: "OF2", name: "oxygen difluoride", hint: "1 O, 2 F (di-)." },
  { formula: "ClF3", name: "chlorine trifluoride", hint: "1 Cl, 3 F (tri-)." },
  { formula: "IF7", name: "iodine heptafluoride", hint: "1 I, 7 F (hepta-)." },
  { formula: "XeF4", name: "xenon tetrafluoride", hint: "1 Xe, 4 F (tetra-)." },
  { formula: "BCl3", name: "boron trichloride", hint: "1 B, 3 Cl (tri-)." }
];

const ACID_COMPOUNDS = [
  { formula: "HCl", name: "hydrochloric acid", rule: "Binary acid (-ide → hydro-…-ic acid)", anion: "Cl⁻ (chloride)" },
  { formula: "HBr", name: "hydrobromic acid", rule: "Binary acid (-ide → hydro-…-ic acid)", anion: "Br⁻ (bromide)" },
  { formula: "HI", name: "hydroiodic acid", rule: "Binary acid (-ide → hydro-…-ic acid)", anion: "I⁻ (iodide)" },
  { formula: "HF", name: "hydrofluoric acid", rule: "Binary acid (-ide → hydro-…-ic acid)", anion: "F⁻ (fluoride)" },
  { formula: "H2S", name: "hydrosulfuric acid", rule: "Binary acid (-ide → hydro-…-ic acid)", anion: "S²⁻ (sulfide)" },
  { formula: "HCN", name: "hydrocyanic acid", rule: "-ide anion (cyanide) → hydro-…-ic acid", anion: "CN⁻ (cyanide)" },
  { formula: "HNO3", name: "nitric acid", rule: "Oxyacid (-ate → -ic acid)", anion: "NO₃⁻ (nitrate)" },
  { formula: "HNO2", name: "nitrous acid", rule: "Oxyacid (-ite → -ous acid)", anion: "NO₂⁻ (nitrite)" },
  { formula: "H2SO4", name: "sulfuric acid", rule: "Oxyacid (-ate → -ic acid; keeps -ur-)", anion: "SO₄²⁻ (sulfate)" },
  { formula: "H2SO3", name: "sulfurous acid", rule: "Oxyacid (-ite → -ous acid; keeps -ur-)", anion: "SO₃²⁻ (sulfite)" },
  { formula: "H3PO4", name: "phosphoric acid", rule: "Oxyacid (-ate → -ic acid; keeps -or-)", anion: "PO₄³⁻ (phosphate)" },
  { formula: "H3PO3", name: "phosphorous acid", rule: "Oxyacid (-ite → -ous acid; keeps -or-)", anion: "PO₃³⁻ (phosphite)" },
  { formula: "H2CO3", name: "carbonic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "CO₃²⁻ (carbonate)" },
  { formula: "HC2H3O2", altFormulas: ["CH3COOH"], name: "acetic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "C₂H₃O₂⁻ (acetate)" },
  { formula: "HClO4", name: "perchloric acid", rule: "Oxyacid (per-…-ate → per-…-ic acid)", anion: "ClO₄⁻ (perchlorate)" },
  { formula: "HClO3", name: "chloric acid", rule: "Oxyacid (-ate → -ic acid)", anion: "ClO₃⁻ (chlorate)" },
  { formula: "HClO2", name: "chlorous acid", rule: "Oxyacid (-ite → -ous acid)", anion: "ClO₂⁻ (chlorite)" },
  { formula: "HClO", name: "hypochlorous acid", rule: "Oxyacid (hypo-…-ite → hypo-…-ous acid)", anion: "ClO⁻ (hypochlorite)" },
  { formula: "HBrO3", name: "bromic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "BrO₃⁻ (bromate)" },
  { formula: "HIO3", name: "iodic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "IO₃⁻ (iodate)" },
  { formula: "H2C2O4", name: "oxalic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "C₂O₄²⁻ (oxalate)" },
  { formula: "H2CrO4", name: "chromic acid", rule: "Oxyacid (-ate → -ic acid)", anion: "CrO₄²⁻ (chromate)" }
];
