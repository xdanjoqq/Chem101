// Full 118-element dataset for Chem101 Periodic Table (ptable.com Series style)
// Format: [Z, symbol, name, mass, group, period, series, phase, eneg, shells, commonCharge]

const ELEMENT_SERIES = [
  { id: "alkali-metal", label: "Alkali metals" },
  { id: "alkaline-earth", label: "Alkaline earth metals" },
  { id: "lanthanide", label: "Lanthanides" },
  { id: "actinide", label: "Actinides" },
  { id: "transition-metal", label: "Transition metals" },
  { id: "post-transition", label: "Post-transition metals" },
  { id: "metalloid", label: "Metalloids" },
  { id: "reactive-nonmetal", label: "Reactive nonmetals" },
  { id: "noble-gas", label: "Noble gases" }
];

const SERIES_MAP = Object.fromEntries(ELEMENT_SERIES.map((s) => [s.id, s.label]));

const RAW_ELEMENTS = [
  // Period 1
  [1, "H", "Hydrogen", "1.008", 1, 1, "reactive-nonmetal", "Gas", "2.20", "1", "+1 / −1"],
  [2, "He", "Helium", "4.0026", 18, 1, "noble-gas", "Gas", "—", "2", "0"],

  // Period 2
  [3, "Li", "Lithium", "6.94", 1, 2, "alkali-metal", "Solid", "0.98", "2, 1", "+1"],
  [4, "Be", "Beryllium", "9.0122", 2, 2, "alkaline-earth", "Solid", "1.57", "2, 2", "+2"],
  [5, "B", "Boron", "10.81", 13, 2, "metalloid", "Solid", "2.04", "2, 3", "+3"],
  [6, "C", "Carbon", "12.011", 14, 2, "reactive-nonmetal", "Solid", "2.55", "2, 4", "±4"],
  [7, "N", "Nitrogen", "14.007", 15, 2, "reactive-nonmetal", "Gas", "3.04", "2, 5", "−3"],
  [8, "O", "Oxygen", "15.999", 16, 2, "reactive-nonmetal", "Gas", "3.44", "2, 6", "−2"],
  [9, "F", "Fluorine", "18.998", 17, 2, "reactive-nonmetal", "Gas", "3.98", "2, 7", "−1"],
  [10, "Ne", "Neon", "20.180", 18, 2, "noble-gas", "Gas", "—", "2, 8", "0"],

  // Period 3
  [11, "Na", "Sodium", "22.990", 1, 3, "alkali-metal", "Solid", "0.93", "2, 8, 1", "+1"],
  [12, "Mg", "Magnesium", "24.305", 2, 3, "alkaline-earth", "Solid", "1.31", "2, 8, 2", "+2"],
  [13, "Al", "Aluminum", "26.982", 13, 3, "post-transition", "Solid", "1.61", "2, 8, 3", "+3"],
  [14, "Si", "Silicon", "28.085", 14, 3, "metalloid", "Solid", "1.90", "2, 8, 4", "±4"],
  [15, "P", "Phosphorus", "30.974", 15, 3, "reactive-nonmetal", "Solid", "2.19", "2, 8, 5", "−3"],
  [16, "S", "Sulfur", "32.06", 16, 3, "reactive-nonmetal", "Solid", "2.58", "2, 8, 6", "−2"],
  [17, "Cl", "Chlorine", "35.45", 17, 3, "reactive-nonmetal", "Gas", "3.16", "2, 8, 7", "−1"],
  [18, "Ar", "Argon", "39.948", 18, 3, "noble-gas", "Gas", "—", "2, 8, 8", "0"],

  // Period 4
  [19, "K", "Potassium", "39.098", 1, 4, "alkali-metal", "Solid", "0.82", "2, 8, 8, 1", "+1"],
  [20, "Ca", "Calcium", "40.078", 2, 4, "alkaline-earth", "Solid", "1.00", "2, 8, 8, 2", "+2"],
  [21, "Sc", "Scandium", "44.956", 3, 4, "transition-metal", "Solid", "1.36", "2, 8, 9, 2", "+3"],
  [22, "Ti", "Titanium", "47.867", 4, 4, "transition-metal", "Solid", "1.54", "2, 8, 10, 2", "+4"],
  [23, "V", "Vanadium", "50.942", 5, 4, "transition-metal", "Solid", "1.63", "2, 8, 11, 2", "+5 / +3"],
  [24, "Cr", "Chromium", "51.996", 6, 4, "transition-metal", "Solid", "1.66", "2, 8, 13, 1", "+3 / +6"],
  [25, "Mn", "Manganese", "54.938", 7, 4, "transition-metal", "Solid", "1.55", "2, 8, 13, 2", "+2 / +4 / +7"],
  [26, "Fe", "Iron", "55.845", 8, 4, "transition-metal", "Solid", "1.83", "2, 8, 14, 2", "+2 / +3"],
  [27, "Co", "Cobalt", "58.933", 9, 4, "transition-metal", "Solid", "1.88", "2, 8, 15, 2", "+2 / +3"],
  [28, "Ni", "Nickel", "58.693", 10, 4, "transition-metal", "Solid", "1.91", "2, 8, 16, 2", "+2"],
  [29, "Cu", "Copper", "63.546", 11, 4, "transition-metal", "Solid", "1.90", "2, 8, 18, 1", "+1 / +2"],
  [30, "Zn", "Zinc", "65.38", 12, 4, "transition-metal", "Solid", "1.65", "2, 8, 18, 2", "+2"],
  [31, "Ga", "Gallium", "69.723", 13, 4, "post-transition", "Solid", "1.81", "2, 8, 18, 3", "+3"],
  [32, "Ge", "Germanium", "72.630", 14, 4, "metalloid", "Solid", "2.01", "2, 8, 18, 4", "+4"],
  [33, "As", "Arsenic", "74.922", 15, 4, "metalloid", "Solid", "2.18", "2, 8, 18, 5", "−3 / +3"],
  [34, "Se", "Selenium", "78.971", 16, 4, "reactive-nonmetal", "Solid", "2.55", "2, 8, 18, 6", "−2"],
  [35, "Br", "Bromine", "79.904", 17, 4, "reactive-nonmetal", "Liquid", "2.96", "2, 8, 18, 7", "−1"],
  [36, "Kr", "Krypton", "83.798", 18, 4, "noble-gas", "Gas", "3.00", "2, 8, 18, 8", "0"],

  // Period 5
  [37, "Rb", "Rubidium", "85.468", 1, 5, "alkali-metal", "Solid", "0.82", "2, 8, 18, 8, 1", "+1"],
  [38, "Sr", "Strontium", "87.62", 2, 5, "alkaline-earth", "Solid", "0.95", "2, 8, 18, 8, 2", "+2"],
  [39, "Y", "Yttrium", "88.906", 3, 5, "transition-metal", "Solid", "1.22", "2, 8, 18, 9, 2", "+3"],
  [40, "Zr", "Zirconium", "91.224", 4, 5, "transition-metal", "Solid", "1.33", "2, 8, 18, 10, 2", "+4"],
  [41, "Nb", "Niobium", "92.906", 5, 5, "transition-metal", "Solid", "1.6", "2, 8, 18, 12, 1", "+5"],
  [42, "Mo", "Molybdenum", "95.95", 6, 5, "transition-metal", "Solid", "2.16", "2, 8, 18, 13, 1", "+6"],
  [43, "Tc", "Technetium", "(98)", 7, 5, "transition-metal", "Solid", "1.9", "2, 8, 18, 13, 2", "+7"],
  [44, "Ru", "Ruthenium", "101.07", 8, 5, "transition-metal", "Solid", "2.2", "2, 8, 18, 15, 1", "+3 / +4"],
  [45, "Rh", "Rhodium", "102.91", 9, 5, "transition-metal", "Solid", "2.28", "2, 8, 18, 16, 1", "+3"],
  [46, "Pd", "Palladium", "106.42", 10, 5, "transition-metal", "Solid", "2.20", "2, 8, 18, 18", "+2 / +4"],
  [47, "Ag", "Silver", "107.87", 11, 5, "transition-metal", "Solid", "1.93", "2, 8, 18, 18, 1", "+1"],
  [48, "Cd", "Cadmium", "112.41", 12, 5, "transition-metal", "Solid", "1.69", "2, 8, 18, 18, 2", "+2"],
  [49, "In", "Indium", "114.82", 13, 5, "post-transition", "Solid", "1.78", "2, 8, 18, 18, 3", "+3"],
  [50, "Sn", "Tin", "118.71", 14, 5, "post-transition", "Solid", "1.96", "2, 8, 18, 18, 4", "+2 / +4"],
  [51, "Sb", "Antimony", "121.76", 15, 5, "metalloid", "Solid", "2.05", "2, 8, 18, 18, 5", "±3 / +5"],
  [52, "Te", "Tellurium", "127.60", 16, 5, "metalloid", "Solid", "2.1", "2, 8, 18, 18, 6", "−2"],
  [53, "I", "Iodine", "126.90", 17, 5, "reactive-nonmetal", "Solid", "2.66", "2, 8, 18, 18, 7", "−1"],
  [54, "Xe", "Xenon", "131.29", 18, 5, "noble-gas", "Gas", "2.6", "2, 8, 18, 18, 8", "0"],

  // Period 6
  [55, "Cs", "Cesium", "132.91", 1, 6, "alkali-metal", "Solid", "0.79", "2, 8, 18, 18, 8, 1", "+1"],
  [56, "Ba", "Barium", "137.33", 2, 6, "alkaline-earth", "Solid", "0.89", "2, 8, 18, 18, 8, 2", "+2"],
  // Lanthanides (displayed in row 9, cols 3–17)
  [57, "La", "Lanthanum", "138.91", 3, 9, "lanthanide", "Solid", "1.1", "2, 8, 18, 18, 9, 2", "+3"],
  [58, "Ce", "Cerium", "140.12", 4, 9, "lanthanide", "Solid", "1.12", "2, 8, 18, 19, 9, 2", "+3 / +4"],
  [59, "Pr", "Praseodymium", "140.91", 5, 9, "lanthanide", "Solid", "1.13", "2, 8, 18, 21, 8, 2", "+3"],
  [60, "Nd", "Neodymium", "144.24", 6, 9, "lanthanide", "Solid", "1.14", "2, 8, 18, 22, 8, 2", "+3"],
  [61, "Pm", "Promethium", "(145)", 7, 9, "lanthanide", "Solid", "1.13", "2, 8, 18, 23, 8, 2", "+3"],
  [62, "Sm", "Samarium", "150.36", 8, 9, "lanthanide", "Solid", "1.17", "2, 8, 18, 24, 8, 2", "+3"],
  [63, "Eu", "Europium", "151.96", 9, 9, "lanthanide", "Solid", "1.2", "2, 8, 18, 25, 8, 2", "+3 / +2"],
  [64, "Gd", "Gadolinium", "157.25", 10, 9, "lanthanide", "Solid", "1.2", "2, 8, 18, 25, 9, 2", "+3"],
  [65, "Tb", "Terbium", "158.93", 11, 9, "lanthanide", "Solid", "1.2", "2, 8, 18, 27, 8, 2", "+3"],
  [66, "Dy", "Dysprosium", "162.50", 12, 9, "lanthanide", "Solid", "1.22", "2, 8, 18, 28, 8, 2", "+3"],
  [67, "Ho", "Holmium", "164.93", 13, 9, "lanthanide", "Solid", "1.23", "2, 8, 18, 29, 8, 2", "+3"],
  [68, "Er", "Erbium", "167.26", 14, 9, "lanthanide", "Solid", "1.24", "2, 8, 18, 30, 8, 2", "+3"],
  [69, "Tm", "Thulium", "168.93", 15, 9, "lanthanide", "Solid", "1.25", "2, 8, 18, 31, 8, 2", "+3"],
  [70, "Yb", "Ytterbium", "173.05", 16, 9, "lanthanide", "Solid", "1.1", "2, 8, 18, 32, 8, 2", "+3 / +2"],
  [71, "Lu", "Lutetium", "174.97", 17, 9, "lanthanide", "Solid", "1.27", "2, 8, 18, 32, 9, 2", "+3"],
  // Back to Period 6 main grid
  [72, "Hf", "Hafnium", "178.49", 4, 6, "transition-metal", "Solid", "1.3", "2, 8, 18, 32, 10, 2", "+4"],
  [73, "Ta", "Tantalum", "180.95", 5, 6, "transition-metal", "Solid", "1.5", "2, 8, 18, 32, 11, 2", "+5"],
  [74, "W", "Tungsten", "183.84", 6, 6, "transition-metal", "Solid", "2.36", "2, 8, 18, 32, 12, 2", "+6"],
  [75, "Re", "Rhenium", "186.21", 7, 6, "transition-metal", "Solid", "1.9", "2, 8, 18, 32, 13, 2", "+7"],
  [76, "Os", "Osmium", "190.23", 8, 6, "transition-metal", "Solid", "2.2", "2, 8, 18, 32, 14, 2", "+4"],
  [77, "Ir", "Iridium", "192.22", 9, 6, "transition-metal", "Solid", "2.20", "2, 8, 18, 32, 15, 2", "+3 / +4"],
  [78, "Pt", "Platinum", "195.08", 10, 6, "transition-metal", "Solid", "2.28", "2, 8, 18, 32, 17, 1", "+2 / +4"],
  [79, "Au", "Gold", "196.97", 11, 6, "transition-metal", "Solid", "2.54", "2, 8, 18, 32, 18, 1", "+1 / +3"],
  [80, "Hg", "Mercury", "200.59", 12, 6, "transition-metal", "Liquid", "2.00", "2, 8, 18, 32, 18, 2", "+1 (Hg₂²⁺) / +2"],
  [81, "Tl", "Thallium", "204.38", 13, 6, "post-transition", "Solid", "1.62", "2, 8, 18, 32, 18, 3", "+1 / +3"],
  [82, "Pb", "Lead", "207.2", 14, 6, "post-transition", "Solid", "2.33", "2, 8, 18, 32, 18, 4", "+2 / +4"],
  [83, "Bi", "Bismuth", "208.98", 15, 6, "post-transition", "Solid", "2.02", "2, 8, 18, 32, 18, 5", "+3"],
  [84, "Po", "Polonium", "(209)", 16, 6, "post-transition", "Solid", "2.0", "2, 8, 18, 32, 18, 6", "+2 / +4"],
  [85, "At", "Astatine", "(210)", 17, 6, "metalloid", "Solid", "2.2", "2, 8, 18, 32, 18, 7", "−1"],
  [86, "Rn", "Radon", "(222)", 18, 6, "noble-gas", "Gas", "2.2", "2, 8, 18, 32, 18, 8", "0"],

  // Period 7
  [87, "Fr", "Francium", "(223)", 1, 7, "alkali-metal", "Solid", "0.7", "2, 8, 18, 32, 18, 8, 1", "+1"],
  [88, "Ra", "Radium", "(226)", 2, 7, "alkaline-earth", "Solid", "0.9", "2, 8, 18, 32, 18, 8, 2", "+2"],
  // Actinides (displayed in row 10, cols 3–17)
  [89, "Ac", "Actinium", "(227)", 3, 10, "actinide", "Solid", "1.1", "2, 8, 18, 32, 18, 9, 2", "+3"],
  [90, "Th", "Thorium", "232.04", 4, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 18, 10, 2", "+4"],
  [91, "Pa", "Protactinium", "231.04", 5, 10, "actinide", "Solid", "1.5", "2, 8, 18, 32, 20, 9, 2", "+5"],
  [92, "U", "Uranium", "238.03", 6, 10, "actinide", "Solid", "1.38", "2, 8, 18, 32, 21, 9, 2", "+6 / +4"],
  [93, "Np", "Neptunium", "(237)", 7, 10, "actinide", "Solid", "1.36", "2, 8, 18, 32, 22, 9, 2", "+5"],
  [94, "Pu", "Plutonium", "(244)", 8, 10, "actinide", "Solid", "1.28", "2, 8, 18, 32, 24, 8, 2", "+4 / +3"],
  [95, "Am", "Americium", "(243)", 9, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 25, 8, 2", "+3"],
  [96, "Cm", "Curium", "(247)", 10, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 25, 9, 2", "+3"],
  [97, "Bk", "Berkelium", "(247)", 11, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 27, 8, 2", "+3"],
  [98, "Cf", "Californium", "(251)", 12, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 28, 8, 2", "+3"],
  [99, "Es", "Einsteinium", "(252)", 13, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 29, 8, 2", "+3"],
  [100, "Fm", "Fermium", "(257)", 14, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 30, 8, 2", "+3"],
  [101, "Md", "Mendelevium", "(258)", 15, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 31, 8, 2", "+3"],
  [102, "No", "Nobelium", "(259)", 16, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 32, 8, 2", "+2 / +3"],
  [103, "Lr", "Lawrencium", "(266)", 17, 10, "actinide", "Solid", "1.3", "2, 8, 18, 32, 32, 8, 3", "+3"],
  // Back to Period 7 main grid
  [104, "Rf", "Rutherfordium", "(267)", 4, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 10, 2", "+4"],
  [105, "Db", "Dubnium", "(268)", 5, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 11, 2", "+5"],
  [106, "Sg", "Seaborgium", "(269)", 6, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 12, 2", "+6"],
  [107, "Bh", "Bohrium", "(270)", 7, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 13, 2", "+7"],
  [108, "Hs", "Hassium", "(277)", 8, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 14, 2", "+8"],
  [109, "Mt", "Meitnerium", "(278)", 9, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 15, 2", "—"],
  [110, "Ds", "Darmstadtium", "(281)", 10, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 17, 1", "—"],
  [111, "Rg", "Roentgenium", "(282)", 11, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 18, 1", "—"],
  [112, "Cn", "Copernicium", "(285)", 12, 7, "transition-metal", "Solid", "—", "2, 8, 18, 32, 32, 18, 2", "+2"],
  [113, "Nh", "Nihonium", "(286)", 13, 7, "post-transition", "Solid", "—", "2, 8, 18, 32, 32, 18, 3", "+1"],
  [114, "Fl", "Flerovium", "(289)", 14, 7, "post-transition", "Solid", "—", "2, 8, 18, 32, 32, 18, 4", "+2"],
  [115, "Mc", "Moscovium", "(290)", 15, 7, "post-transition", "Solid", "—", "2, 8, 18, 32, 32, 18, 5", "+1 / +3"],
  [116, "Lv", "Livermorium", "(293)", 16, 7, "post-transition", "Solid", "—", "2, 8, 18, 32, 32, 18, 6", "+2"],
  [117, "Ts", "Tennessine", "(294)", 17, 7, "metalloid", "Solid", "—", "2, 8, 18, 32, 32, 18, 7", "−1"],
  [118, "Og", "Oganesson", "(294)", 18, 7, "noble-gas", "Solid", "—", "2, 8, 18, 32, 32, 18, 8", "0"]
];

const ELEMENTS = RAW_ELEMENTS.map(([z, symbol, name, mass, group, period, series, phase, eneg, shells, commonCharge]) => ({
  z,
  symbol,
  name,
  mass,
  group,
  period,
  series,
  phase,
  eneg,
  shells,
  commonCharge
}));
