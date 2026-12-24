// VSEPR Theory Dataset for Chem101 (Steric numbers 2–6)

const VSEPR_SHAPES = [
  // Steric Number 2 (Easy)
  {
    id: "linear-2",
    steric: 2,
    bonding: 2,
    lone: 0,
    axe: "AX2",
    electronGeo: "linear",
    molecularGeo: "linear",
    angle: "180°",
    hybridization: "sp",
    examples: "CO2, BeCl2, HCN",
    difficulty: "easy",
    tip: "2 bonding groups spread as far apart as possible: 180° apart."
  },

  // Steric Number 3 (Easy)
  {
    id: "trigonal-planar",
    steric: 3,
    bonding: 3,
    lone: 0,
    axe: "AX3",
    electronGeo: "trigonal planar",
    molecularGeo: "trigonal planar",
    angle: "120°",
    hybridization: "sp2",
    examples: "BF3, SO3, CO3 2−",
    difficulty: "easy",
    tip: "3 bonding groups lie flat in a triangle at 120°."
  },
  {
    id: "bent-3",
    steric: 3,
    bonding: 2,
    lone: 1,
    axe: "AX2E",
    electronGeo: "trigonal planar",
    molecularGeo: "bent",
    altNames: ["v-shaped", "angular"],
    angle: "<120°",
    hybridization: "sp2",
    examples: "SO2, O3, NO2 −",
    difficulty: "easy",
    tip: "1 lone pair pushes the 2 bonding pairs slightly closer than 120°."
  },

  // Steric Number 4 (Easy)
  {
    id: "tetrahedral",
    steric: 4,
    bonding: 4,
    lone: 0,
    axe: "AX4",
    electronGeo: "tetrahedral",
    molecularGeo: "tetrahedral",
    angle: "109.5°",
    hybridization: "sp3",
    examples: "CH4, CCl4, NH4 +",
    difficulty: "easy",
    tip: "Classic 3D pyramid base shape with 109.5° bond angles."
  },
  {
    id: "trigonal-pyramidal",
    steric: 4,
    bonding: 3,
    lone: 1,
    axe: "AX3E",
    electronGeo: "tetrahedral",
    molecularGeo: "trigonal pyramidal",
    angle: "~107°",
    hybridization: "sp3",
    examples: "NH3, PCl3, H3O +",
    difficulty: "easy",
    tip: "1 lone pair on top compresses bond angles from 109.5° to ~107°."
  },
  {
    id: "bent-4",
    steric: 4,
    bonding: 2,
    lone: 2,
    axe: "AX2E2",
    electronGeo: "tetrahedral",
    molecularGeo: "bent",
    altNames: ["v-shaped", "angular"],
    angle: "~104.5°",
    hybridization: "sp3",
    examples: "H2O, H2S, OF2",
    difficulty: "easy",
    tip: "2 lone pairs strongly repel bonding pairs, compressing water to 104.5°."
  },

  // Steric Number 5 (Medium)
  {
    id: "trigonal-bipyramidal",
    steric: 5,
    bonding: 5,
    lone: 0,
    axe: "AX5",
    electronGeo: "trigonal bipyramidal",
    molecularGeo: "trigonal bipyramidal",
    angle: "90°, 120°",
    hybridization: "sp3d",
    examples: "PCl5, AsF5",
    difficulty: "medium",
    tip: "3 equatorial positions (120°) and 2 axial positions (90°)."
  },
  {
    id: "seesaw",
    steric: 5,
    bonding: 4,
    lone: 1,
    axe: "AX4E",
    electronGeo: "trigonal bipyramidal",
    molecularGeo: "seesaw",
    altNames: ["see-saw", "disphenoidal"],
    angle: "<90°, <120°",
    hybridization: "sp3d",
    examples: "SF4, TeCl4",
    difficulty: "medium",
    tip: "Lone pair always goes in the equatorial position to minimize repulsion."
  },
  {
    id: "t-shaped",
    steric: 5,
    bonding: 3,
    lone: 2,
    axe: "AX3E2",
    electronGeo: "trigonal bipyramidal",
    molecularGeo: "T-shaped",
    altNames: ["t shaped", "tshaped"],
    angle: "<90°",
    hybridization: "sp3d",
    examples: "ClF3, BrF3",
    difficulty: "medium",
    tip: "2 equatorial lone pairs leave the remaining 3 bonds in a T shape."
  },
  {
    id: "linear-5",
    steric: 5,
    bonding: 2,
    lone: 3,
    axe: "AX2E3",
    electronGeo: "trigonal bipyramidal",
    molecularGeo: "linear",
    angle: "180°",
    hybridization: "sp3d",
    examples: "XeF2, I3 −",
    difficulty: "medium",
    tip: "All 3 lone pairs sit on the equator; the 2 axial bonds stay 180° straight."
  },

  // Steric Number 6 (Hard)
  {
    id: "octahedral",
    steric: 6,
    bonding: 6,
    lone: 0,
    axe: "AX6",
    electronGeo: "octahedral",
    molecularGeo: "octahedral",
    angle: "90°",
    hybridization: "sp3d2",
    examples: "SF6, PF6 −",
    difficulty: "hard",
    tip: "All 6 positions are equivalent and perpendicular (90°)."
  },
  {
    id: "square-pyramidal",
    steric: 6,
    bonding: 5,
    lone: 1,
    axe: "AX5E",
    electronGeo: "octahedral",
    molecularGeo: "square pyramidal",
    angle: "<90°",
    hybridization: "sp3d2",
    examples: "BrF5, IF5, XeOF4",
    difficulty: "hard",
    tip: "1 lone pair on the bottom leaves a 4-sided pyramid base."
  },
  {
    id: "square-planar",
    steric: 6,
    bonding: 4,
    lone: 2,
    axe: "AX4E2",
    electronGeo: "octahedral",
    molecularGeo: "square planar",
    angle: "90°",
    hybridization: "sp3d2",
    examples: "XeF4, ICl4 −",
    difficulty: "hard",
    tip: "2 lone pairs sit opposite each other (180°), leaving a flat square."
  }
];
