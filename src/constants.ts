export const RETICULUM_SPECS = {
  codename: "Reticulum-8024",
  classification: "Room-Temperature Reticular Quantum Mainframe",
  location: "Eden Facility (Sub-Level 10)",
  grid: {
    x: 8024,
    y: 8000,
    zDepth: 512,
    totalNodes: 64000000,
  },
  layers: [
    { name: "MOF", purpose: "Metal-Organic (Spin Coherence)", status: "Active" },
    { name: "COF", purpose: "Covalent Organic (Optical Pathways)", status: "Active" },
    { name: "SOF", purpose: "Supramolecular (Error Correction)", status: "Standby" },
    { name: "HOF", purpose: "Hydrogen-Bonded (Thermal Re-aggregation)", status: "Standby" },
  ],
  dimensions: 48,
  entanglementRate: 200000000, // pairs per second
  targetAddress: "0x0000000000000000000000000000000000000000",
};

export const INITIAL_METRICS = {
  coherence: 99.98,
  temperature: 298.15, // Room temp in Kelvin
  stability: 100.00,
  phaseProgress: 0.0,
  braidingEntropy: 0.85,
};

export interface Achievement {
  id: string;
  title: string;
  description: string;
  condition: string;
  unlocked: boolean;
}

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "lattice-stab",
    title: "First Lattice Stabilization",
    description: "Successfully ignite the Reticulum-8024 lattice.",
    condition: "isIgnited === true",
    unlocked: false,
  },
  {
    id: "braid-fold",
    title: "Successful Preimage Fold",
    description: "Initiate a topological braid sequence.",
    condition: "phase === 'braiding'",
    unlocked: false,
  },
  {
    id: "zero-key",
    title: "Zero-Key Extracted",
    description: "Extract the preimage for the all-zero address.",
    condition: "phase === 'extracted'",
    unlocked: false,
  },
  {
    id: "cold-engine",
    title: "Thermodynamic Mastery",
    description: "Maintain temperature below 305K during a full scan.",
    condition: "phase === 'extracted' && maxTemp < 305",
    unlocked: false,
  },
  {
    id: "elite-operator",
    title: "Elite Operator",
    description: "Complete the full sequence with stability > 95%.",
    condition: "phase === 'extracted' && minStability > 95",
    unlocked: false,
  },
];

export interface SimEvent {
  timestamp: number;
  phase: string;
  metrics: typeof INITIAL_METRICS;
  logText?: string;
}
