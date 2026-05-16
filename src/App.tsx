/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Zap, 
  Activity, 
  Shield, 
  Terminal, 
  Cpu, 
  Layers, 
  Database, 
  Radio, 
  AlertTriangle,
  Lock,
  Unlock,
  ChevronsRight,
  Maximize2,
  Settings,
  Dna,
  History,
  Trophy,
  Play,
  Pause,
  SkipBack,
  SkipForward
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { NeuralMesh } from "./components/NeuralMesh.tsx";
import { RETICULUM_SPECS, INITIAL_METRICS, INITIAL_ACHIEVEMENTS, type Achievement, type SimEvent } from "./constants.ts";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Simulated data points for charts
const generateChartData = (points: number) => {
  return Array.from({ length: points }).map((_, i) => ({
    time: i,
    value: 95 + Math.random() * 5,
    entropy: Math.random() * 0.5,
  }));
};

interface SparklineProps {
  data: any[];
  width: number;
  height: number;
  color: string;
  type?: "line" | "area";
  dataKey?: string;
}

function Sparkline({ data, width, height, color, type = "line", dataKey = "value" }: SparklineProps) {
  if (width <= 0 || height <= 0 || data.length < 2) return null;
  
  const values = data.map(d => Number(d[dataKey] ?? 0));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padding = 4;
  const h = height - padding * 2;
  
  const points = values.map((val, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = padding + (h - ((val - min) / range) * h);
    return { x, y };
  });

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  
  if (type === "area") {
    const areaPath = `${pathData} L ${width} ${height} L 0 ${height} Z`;
    return (
      <svg width={width} height={height} className="overflow-visible">
        <path d={areaPath} fill={color} fillOpacity={0.1} />
        <path d={pathData} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={pathData} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LatticeMap({ phase, overdrive, isIgnited, onProbe }: { phase: string, overdrive: number, isIgnited: boolean, onProbe?: (id: number) => void }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 400 400" className="w-full h-full max-w-[500px]">
        {/* Background Grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-white/5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Connectivity Lines */}
        <g className="text-eden-accent/10">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.line 
              key={`h-${i}`}
              x1="0" y1={50 * i} x2="400" y2={50 * i}
              stroke="currentColor" strokeWidth="0.5"
              animate={phase === "braiding" ? { opacity: [0.1, 0.4, 0.1], y1: [50*i, 50*i + (Math.random()*10 - 5), 50*i] } : {}}
              transition={{ duration: 2 / overdrive, repeat: Infinity }}
            />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.line 
              key={`v-${i}`}
              x1={50 * i} y1="0" x2={50 * i} y2="400"
              stroke="currentColor" strokeWidth="0.5"
              animate={phase === "braiding" ? { opacity: [0.1, 0.4, 0.1], x1: [50*i, 50*i + (Math.random()*10 - 5), 50*i] } : {}}
              transition={{ duration: 2 / overdrive, repeat: Infinity }}
            />
          ))}
        </g>

        {/* The Nodes */}
        {Array.from({ length: 36 }).map((_, i) => {
          const x = 50 + (i % 6) * 60;
          const y = 50 + Math.floor(i / 6) * 60;
          return (
            <motion.g 
              key={i}
              className="cursor-crosshair"
              onClick={() => onProbe?.(i)}
            >
              <motion.circle 
                cx={x} cy={y} r={isIgnited ? 2 : 1}
                className={cn(
                  isIgnited ? "fill-eden-accent shadow-[0_0_10px_var(--color-eden-accent)]" : "fill-white/10"
                )}
                whileHover={{ r: 4, fill: "#F27D26", opacity: 1 }}
                animate={isIgnited ? { 
                  r: [2, 3, 2],
                  fillOpacity: [0.3, 1, 0.3]
                } : {}}
                transition={{ duration: 3 / overdrive, repeat: Infinity, delay: i * 0.05 }}
              />
              {isIgnited && phase === "braiding" && Math.random() > 0.3 && (
                <motion.line 
                  x1={x} y1={y}
                  x2={x + (Math.random() * 40 - 20)}
                  y2={y + (Math.random() * 40 - 20)}
                  stroke="var(--color-eden-accent)"
                  strokeWidth="0.5"
                  strokeOpacity="0.2"
                  animate={{ opacity: [0, 0.4, 0] }}
                  transition={{ duration: 1 / overdrive, repeat: Infinity }}
                />
              )}
            </motion.g>
          );
        })}

        {/* Central Singularity */}
        <motion.circle 
          cx="200" cy="200" r="100"
          fill="none" stroke="var(--color-eden-accent)"
          strokeWidth="0.5" strokeDasharray="5 5"
          className="opacity-20"
          animate={{ rotate: 360 }}
          transition={{ duration: 20 / overdrive, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle 
          cx="200" cy="200" r="60"
          fill="none" stroke="var(--color-eden-accent)"
          strokeWidth="1" strokeDasharray="10 20"
          className="opacity-40"
          animate={{ rotate: -360 }}
          transition={{ duration: 10 / overdrive, repeat: Infinity, ease: "linear" }}
        />
      </svg>
    </div>
  );
}
function useMeasuredSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const currentRef = ref.current;
    const observer = new ResizeObserver((entries) => {
      // Use requestAnimationFrame to avoid "ResizeObserver loop limit exceeded"
      requestAnimationFrame(() => {
        if (!entries[0]) return;
        setSize({
          width: entries[0].contentRect.width,
          height: entries[0].contentRect.height,
        });
      });
    });
    observer.observe(currentRef);
    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}

export default function App() {
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [logs, setLogs] = useState<{ id: number; text: string; type: "info" | "success" | "warning" | "danger" }[]>([]);
  const [isIgnited, setIsIgnited] = useState(false);
  const [phase, setPhase] = useState<"idle" | "igniting" | "braiding" | "collapsing" | "extracted">("idle");
  const [chartData, setChartData] = useState(generateChartData(20));
  const [foundKey, setFoundKey] = useState<string | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [history, setHistory] = useState<SimEvent[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<"specs" | "achievements" | "inspector">("specs");
  const [overdrive, setOverdrive] = useState(1);
  const [bytecode, setBytecode] = useState<string[]>([]);
  const [terminalInput, setTerminalInput] = useState("");
  const [isGlitching, setIsGlitching] = useState(false);

  const logEndRef = useRef<HTMLDivElement>(null);
  const maxTempRef = useRef(INITIAL_METRICS.temperature);
  const minStabilityRef = useRef(INITIAL_METRICS.stability);

  // Manual measurement refs for charts to avoid ResponsiveContainer issues in iframes
  const [analyticsChartRef, analyticsChartSize] = useMeasuredSize();
  const [entropyChartRef, entropyChartSize] = useMeasuredSize();
  const [footerChartRef, footerChartSize] = useMeasuredSize();

  const recordEvent = (phaseName: string, log?: string) => {
    setHistory(prev => [...prev, {
      timestamp: Date.now(),
      phase: phaseName,
      metrics: { ...metrics },
      logText: log
    }]);
  };

  const addLog = (text: string, type: "info" | "success" | "warning" | "danger" = "info") => {
    setLogs(prev => [...prev, { id: Date.now() + Math.random(), text, type }].slice(-50));
    if (!isReplaying) recordEvent(phase, text);
  };

  const checkAchievements = (currentPhase: string, currentIsIgnited: boolean) => {
    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;
      
      let shouldUnlock = false;
      if (ach.id === "lattice-stab" && currentIsIgnited) shouldUnlock = true;
      if (ach.id === "braid-fold" && currentPhase === "braiding") shouldUnlock = true;
      if (ach.id === "zero-key" && currentPhase === "extracted") shouldUnlock = true;
      if (ach.id === "cold-engine" && currentPhase === "extracted" && maxTempRef.current < 305) shouldUnlock = true;
      if (ach.id === "elite-operator" && currentPhase === "extracted" && minStabilityRef.current > 95) shouldUnlock = true;

      if (shouldUnlock) {
        // Show a little toast or log
        // addLog(`ACHIEVEMENT UNLOCKED: ${ach.title}`, "success");
      }
      return shouldUnlock ? { ...ach, unlocked: true } : ach;
    }));
  };

  useEffect(() => {
    if (isIgnited && !isReplaying) {
      maxTempRef.current = Math.max(maxTempRef.current, metrics.temperature);
      minStabilityRef.current = Math.min(minStabilityRef.current, metrics.stability);
    }
  }, [metrics.temperature, metrics.stability, isIgnited, isReplaying]);

  useEffect(() => {
    if (!isReplaying) {
      checkAchievements(phase, isIgnited);
    }
  }, [phase, isIgnited, isReplaying]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    if (phase === "braiding") {
      const interval = setInterval(() => {
        const hex = "0123456789ABCDEF";
        let line = "";
        for (let i = 0; i < 4; i++) {
          line += hex.charAt(Math.floor(Math.random() * hex.length));
        }
        setBytecode(prev => [`0x${line} [ANYONIC_BRAID_COLLAPSE]`, ...prev].slice(0, 15));
      }, 500 / overdrive);
      return () => clearInterval(interval);
    }
  }, [phase, overdrive]);

  useEffect(() => {
    if (overdrive > 3) {
      const interval = setInterval(() => {
        if (Math.random() > 0.7) {
          setIsGlitching(true);
          setTimeout(() => setIsGlitching(false), 150);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setIsGlitching(false);
    }
  }, [overdrive]);

  const processCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    addLog(`> ${trimmed}`, "info");
    
    if (trimmed === "help") {
      addLog("Available commands: lattice --realign, lattice --probe [id], power --overdrive [1-5], security --override, system --info, system --bruteforce, clear, help", "warning");
    } else if (trimmed === "clear") {
      setLogs([]);
    } else if (trimmed === "system --info") {
      addLog(`Reticulum-8024 OS v4.2.0-STABLE`, "info");
      addLog(`Hardware: 48-Dimensional Simplicial Manifold`, "info");
      addLog(`Status: ${phase.toUpperCase()} | Overdrive: x${overdrive}`, "info");
    } else if (trimmed === "system --bruteforce") {
      if (!isIgnited) { addLog("Error: Lattice not ignited.", "danger"); return; }
      addLog("Initializing recursive preimage scan...", "warning");
      for (let i = 0; i < 5; i++) {
        setTimeout(() => addLog(`Scanning Sector 0x${(i * 1024).toString(16).toUpperCase()}...`, "info"), (i + 1) * 600);
      }
      setTimeout(() => addLog("Warning: Entropy leakage detected. Stability dropping.", "danger"), 4000);
    } else if (trimmed === "lattice --realign") {
      addLog("Realigning MOF lattice spin-states...", "success");
      setMetrics(prev => ({ ...prev, stability: Math.min(100, prev.stability + 5) }));
    } else if (trimmed.startsWith("lattice --probe")) {
      const id = parseInt(trimmed.split(" ")[2]);
      if (!isNaN(id)) {
        handleProbe(id);
      } else {
        addLog("Usage: lattice --probe [node_id]", "danger");
      }
    } else if (trimmed === "security --override") {
      addLog("Enter security override code...", "warning");
      addLog("HINT: The zero-point singularity is the key.", "info");
    } else if (trimmed.startsWith("power --overdrive")) {
      const val = parseFloat(trimmed.split(" ")[2]);
      if (!isNaN(val) && val >= 1 && val <= 5) {
        setOverdrive(val);
        addLog(`Overdrive set to x${val}. Thermodynamic safety overridden.`, "danger");
      } else {
        addLog("Error: Overdrive value must be between 1.0 and 5.0", "danger");
      }
    } else {
      addLog(`Unknown command: ${trimmed}`, "danger");
    }
  };

  // Simulate metric drift
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        coherence: isIgnited ? Math.max(90, prev.coherence - (Math.random() * 0.05 * overdrive)) : 99.98,
        stability: isIgnited ? Math.max(80, prev.stability - (Math.random() * 0.02 * overdrive)) : 100,
        temperature: isIgnited ? prev.temperature + (Math.random() * 0.3 * overdrive) : 298.15,
      }));
      setChartData(prev => [...prev.slice(1), { time: Date.now(), value: 95 + Math.random() * 5, entropy: Math.random() * 0.5 }]);
    }, 2000);
    return () => clearInterval(interval);
  }, [isIgnited, overdrive]);

  const handleIgnition = async () => {
    if (phase !== "idle") return;
    setPhase("igniting");
    addLog("Initiating Reticulum-8024 Ignition Sequence Alpha...", "info");
    await new Promise(r => setTimeout(r, 1500));
    addLog("Charlotte Swarm: Diethylformamide vapors at 5.01% concentration detected.", "success");
    await new Promise(r => setTimeout(r, 1000));
    addLog("MOF Lattice stabilized. Gd(III) ion pinning verified.", "success");
    await new Promise(r => setTimeout(r, 1000));
    addLog("Coherence link established via NV-Center Diamond Defects.", "success");
    setIsIgnited(true);
    setPhase("igniting");
    addLog("Lattice at Room-Temperature Coherence. System Stable.", "success");
    recordEvent("igniting", "Lattice at Room-Temperature Coherence. System Stable.");
  };

  const startReplay = () => {
    if (history.length === 0) return;
    setIsReplaying(true);
    setReplayIndex(0);
    setPhase("idle");
    setIsIgnited(false);
    setFoundKey(null);
    setLogs([]);
  };

  useEffect(() => {
    if (isReplaying && replayIndex < history.length) {
      const timer = setTimeout(() => {
        const event = history[replayIndex];
        setPhase(event.phase as any);
        setMetrics(event.metrics);
        if (event.logText) {
          setLogs(prev => [...prev, { id: Date.now() + Math.random(), text: event.logText!, type: "info" }].slice(-50));
        }
        if (event.phase === "igniting") setIsIgnited(true);
        if (event.phase === "extracted") setFoundKey("7f862821d3e91127011d6d37651a37c7f862821d3e91127011d6d37651a37a01");
        setReplayIndex(prev => prev + 1);
        if (replayIndex === history.length - 1) {
          setTimeout(() => setIsReplaying(false), 2000);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isReplaying, replayIndex, history]);

  const handleBraiding = async () => {
    if (!isIgnited || phase === "braiding") return;
    setPhase("braiding");
    addLog("Initiating Topological Braiding via Neglectons...", "warning");
    addLog("Mapping 256-bit space into 48-Dimensional Simplicial Manifold...", "info");
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += (Math.random() * 10) * overdrive;
      if (progress >= 100) {
        clearInterval(interval);
        setPhase("collapsing");
        addLog("Manifold Fold detected. Singularity convergence in progress.", "warning");
        setTimeout(handleCollapse, 2000);
      }
      setMetrics(prev => ({ ...prev, phaseProgress: Math.min(100, progress) }));
    }, 4000);
  };

  const handleCollapse = () => {
    addLog("State Freeze triggered. Capturing Qudit superposition...", "info");
    setTimeout(() => {
      setFoundKey("7f862821d3e91127011d6d37651a37c7f862821d3e91127011d6d37651a37a01");
      setPhase("extracted");
      addLog("COLLISION DETECTED: Preimage extracted successfully.", "success");
      addLog("Target: 0x0000...0000 | Match: 100.00%", "success");
    }, 3000);
  };

  const handleProbe = (id: number) => {
    const hex = (id * 4096).toString(16).toUpperCase().padStart(4, "0");
    addLog(`Probing Node ${id} at offset 0x${hex}...`, "info");
    const spin = Math.random() > 0.5 ? "UP" : "DOWN";
    addLog(`Node ${id} state: Spin-${spin} | Coherence: ${(98 + Math.random() * 2).toFixed(2)}%`, "success");
  };

  return (
    <div className={cn(
      "flex h-screen w-screen bg-eden-bg text-[#e0e0e0] overflow-hidden selection:bg-eden-accent selection:text-black transition-all relative",
      isGlitching && "animate-glitch"
    )}>
      {isGlitching && <div className="absolute inset-0 z-50 pointer-events-none signal-interference opacity-30" />}
      {/* SIDEBAR: Specs & Achievements */}
      <aside className="w-72 border-r border-eden-border flex flex-col bg-eden-bg z-10">
        <div className="flex border-b border-eden-border">
          <button 
            onClick={() => setActiveTab("specs")}
            className={cn(
              "flex-1 py-4 terminal-text transition-all",
              activeTab === "specs" ? "bg-white/5 opacity-100 text-eden-accent" : "opacity-30 hover:opacity-60"
            )}
          >
            Specs
          </button>
          <button 
            onClick={() => setActiveTab("inspector")}
            className={cn(
              "flex-1 py-4 terminal-text transition-all flex items-center justify-center gap-2",
              activeTab === "inspector" ? "bg-white/5 opacity-100 text-eden-accent" : "opacity-30 hover:opacity-60"
            )}
          >
            Lattice
          </button>
          <button 
            onClick={() => setActiveTab("achievements")}
            className={cn(
              "flex-1 py-4 terminal-text transition-all flex items-center justify-center gap-2",
              activeTab === "achievements" ? "bg-white/5 opacity-100 text-eden-accent" : "opacity-30 hover:opacity-60"
            )}
          >
            Awards
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "specs" && (
            <>
              <section className="mb-8">
                <h3 className="serif text-lg mb-1 leading-none">Hardware Stack</h3>
                <div className="h-[1px] w-full bg-white/10 mb-4"></div>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] mono uppercase">
                      <span className="text-white/60">MOF-36 Lattice</span>
                      <span>{metrics.coherence.toFixed(1)}%</span>
                    </div>
                    <div className="stat-bar">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${metrics.coherence}%` }}
                        className="stat-fill"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] mono uppercase">
                      <span className="text-white/60">COF Interconnect</span>
                      <span>2ns Lat</span>
                    </div>
                    <div className="stat-bar">
                      <div className="stat-fill w-[88%]"></div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] mono uppercase">
                      <span className="text-white/60">SOF Healing</span>
                      <span className={cn(isIgnited ? "text-eden-accent" : "text-white/40")}>{isIgnited ? "Active" : "Standby"}</span>
                    </div>
                    <div className="stat-bar">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: isIgnited ? "100%" : "45%" }}
                        className="stat-fill"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="serif text-lg mb-1 leading-none">Layer Map</h3>
                <div className="h-[1px] w-full bg-white/10 mb-4"></div>
                <div className="space-y-3">
                  {RETICULUM_SPECS.layers.map(layer => (
                    <div key={layer.name} className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-bold tracking-wider">{layer.name}</p>
                        <p className="text-[9px] opacity-40 lowercase italic leading-tight">{layer.purpose}</p>
                      </div>
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full mt-1",
                        layer.status === "Active" ? "bg-eden-accent" : "bg-white/10"
                      )} />
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === "inspector" && (
            <div className="space-y-6">
              <section>
                <h3 className="serif text-lg mb-1 leading-none">Braid Inspector</h3>
                <div className="h-[1px] w-full bg-white/10 mb-4"></div>
                <div className="p-3 bg-black/40 border border-white/5 font-mono text-[9px] text-white/50 space-y-1 min-h-[160px]">
                  {bytecode.length === 0 && <p className="opacity-20 italic">Awaiting anyonic braid signals...</p>}
                  {bytecode.map((line, i) => (
                    <p key={i} className={cn(i === 0 && "text-eden-accent opacity-100")}>{line}</p>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="serif text-lg mb-1 leading-none">Manual Overdrive</h3>
                <div className="h-[1px] w-full bg-white/10 mb-4"></div>
                <div className="p-4 glass-panel border-white/5">
                  <div className="flex justify-between text-[10px] terminal-text mb-2">
                    <span>Neglecton Pinning Force</span>
                    <span className="text-eden-accent">x{overdrive.toFixed(1)}</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" max="5" step="0.5" 
                    value={overdrive} 
                    onChange={(e) => setOverdrive(parseFloat(e.target.value))}
                    disabled={!isIgnited}
                    className="w-full h-1.5 bg-white/10 appearance-none rounded-full accent-eden-accent cursor-pointer disabled:opacity-30 accent-eden-accent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-eden-accent shadow-[0_0_10px_var(--color-eden-accent)]"
                  />
                  <p className="text-[9px] opacity-40 mt-3 italic leading-tight">
                    *Warning: Increasing overdrive destabilizes the MOF lattice and spikes thermodynamic entropy.
                  </p>
                </div>
              </section>
            </div>
          )}

          {activeTab === "achievements" && (
            <div className="space-y-6">
              <h3 className="serif text-lg mb-1 leading-none">Achievements</h3>
              <div className="h-[1px] w-full bg-white/10 mb-4"></div>
              {achievements.map((ach) => (
                <div 
                  key={ach.id} 
                  className={cn(
                    "p-4 border transition-all",
                    ach.unlocked 
                      ? "border-eden-accent bg-eden-accent/5" 
                      : "border-white/5 bg-white/[0.01] opacity-40"
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <Trophy className={cn("w-4 h-4", ach.unlocked ? "text-eden-accent" : "text-white/20")} />
                    {ach.unlocked && (
                      <span className="text-[8px] mono uppercase bg-eden-accent text-black px-1">Unlocked</span>
                    )}
                  </div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider mb-1">{ach.title}</h4>
                  <p className="text-[9px] leading-tight opacity-60 italic lowercase">{ach.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto p-6">
          <div className="p-4 border border-white/5 bg-white/[0.02]">
            <h4 className="text-[10px] mono uppercase text-eden-accent mb-2">Environmental Log</h4>
            <div className="text-[10px] mono text-white/40 space-y-1">
              <p>[{new Date().toLocaleTimeString([], { hour12: false })}] VAPOR: DEF @ 5.01%</p>
              <p>[{new Date().toLocaleTimeString([], { hour12: false })}] CHARLOTTE: RE-PINNING Gd(III)</p>
              <p>[{new Date().toLocaleTimeString([], { hour12: false })}] SEISMIC: &lt;0.001 mG</p>
              <p>[{new Date().toLocaleTimeString([], { hour12: false })}] COOLING: OPTIMAL</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-black">
        <header className="h-16 flex items-center justify-between px-8 border-b border-white/10">
          <div className="flex items-center gap-6">
            <div className="w-10 h-10 border border-eden-accent flex items-center justify-center">
              <div className="w-6 h-6 bg-eden-accent opacity-80"></div>
            </div>
            <div>
              <h1 className="text-xl font-light tracking-[0.2em] uppercase leading-none">Operation Null-Void</h1>
              <p className="text-[9px] mono text-white/40 mt-1 uppercase">Reticulum-8024 // Eden Complex SL-10</p>
            </div>
          </div>

          <div className="flex gap-8 items-center">
            {history.length > 0 && (
              <button 
                onClick={startReplay}
                disabled={isReplaying}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 border transition-all text-[9px] mono uppercase",
                  isReplaying ? "border-eden-accent/50 text-eden-accent animate-pulse" : "border-white/10 text-white/40 hover:border-white/30 hover:text-white"
                )}
              >
                <History className="w-3 h-3" />
                {isReplaying ? `Replaying ${replayIndex}/${history.length}` : "Replay Sequence"}
              </button>
            )}
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase">Entanglement Rate</p>
              <p className="text-sm mono">{(RETICULUM_SPECS.entanglementRate / 1000000).toFixed(1)}M P/S</p>
            </div>
            <div className="h-8 w-[1px] bg-white/10"></div>
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase">Coherence Time</p>
              <p className="text-sm mono">0.842ms [T2]</p>
            </div>
            <div className="px-4 py-1 border border-eden-success/30 bg-eden-success/10 text-eden-success text-[10px] mono uppercase">
              System {isIgnited ? "Stable" : "Awaiting Ignition"}
            </div>
          </div>
        </header>

        <section className="flex-1 flex flex-col p-8 bg-black">
          <div className="flex justify-between items-end mb-6">
            <h2 className="serif text-3xl">Topological Phase Space</h2>
            <div className="text-right">
              <span className="text-[10px] mono text-white/40 uppercase block">Convergence Progress</span>
              <span className="text-2xl font-light">{metrics.phaseProgress.toFixed(1)}%</span>
            </div>
          </div>

          <div className="flex-1 glass-panel relative flex items-center justify-center p-12 overflow-hidden bg-[#111]">
            <LatticeMap phase={phase} overdrive={overdrive} isIgnited={isIgnited} onProbe={handleProbe} />
            
            <div className="absolute bottom-4 left-4 text-[10px] mono text-white/30 uppercase">
              Simplicial Complex Visualization // Layer 408
            </div>
            
            {phase === "extracted" && (
              <div className="absolute top-4 right-4 text-[10px] mono text-eden-success animate-pulse">
                COLLISION DETECTED IN SECTOR 7-G
              </div>
            )}

            {/* EXTRACTED KEY OVERLAY */}
            <AnimatePresence>
               {foundKey && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm px-12"
                 >
                    <div className="glass-panel p-8 border-eden-accent max-w-2xl bg-[#080808]">
                       <div className="flex items-center gap-3 mb-6 text-eden-accent uppercase tracking-widest font-bold">
                         <Lock className="w-5 h-5" />
                         <h2 className="serif text-xl italic font-normal">Singularity Extracted</h2>
                       </div>
                       <div className="p-4 bg-eden-accent/5 border border-eden-accent/20 rounded-none font-mono break-all text-sm leading-relaxed text-eden-accent">
                          {foundKey}
                       </div>
                       <div className="mt-8 flex justify-between items-center bg-white/5 p-4 rounded-none border border-white/10">
                          <div className="flex flex-col">
                            <span className="text-[9px] mono opacity-40 uppercase mb-1">Target Address</span>
                            <span className="mono text-xs text-white/80">0x0000000000000000000000000000000000000000</span>
                          </div>
                       </div>
                       <button 
                        onClick={() => setFoundKey(null)}
                        className="mt-6 w-full py-3 border border-eden-accent text-eden-accent text-[10px] uppercase font-bold tracking-[0.2em] hover:bg-eden-accent hover:text-black transition-all"
                       >
                         Secure Key & Reset Lattice
                       </button>
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>
          </div>
        </section>

        <section className="h-64 border-t border-white/10 flex flex-col bg-[#050505]">
          <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-[10px]">
            {logs.length === 0 && <p className="opacity-20 italic">Awaiting reticulum signals...</p>}
            {logs.map((log) => (
              <div key={log.id} className={cn(
                "flex gap-3",
                log.type === "success" && "text-eden-success",
                log.type === "warning" && "text-eden-accent",
                log.type === "danger" && "text-eden-danger",
                log.type === "info" && "opacity-60"
              )}>
                <span className="opacity-30 shrink-0">[{new Date(log.id).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                <p className="leading-tight break-all uppercase">{log.text}</p>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (terminalInput.trim()) {
                processCommand(terminalInput);
                setTerminalInput("");
              }
            }}
            className="p-4 border-t border-white/5 bg-black/40 flex items-center gap-3"
          >
            <span className="text-eden-accent mono text-[11px] font-bold tracking-widest">&gt;</span>
            <input 
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              placeholder="Enter command... (try 'help')"
              className="flex-1 bg-transparent border-none outline-none text-[11px] mono text-white/80 placeholder:text-white/10"
            />
          </form>
        </section>
      </main>

      {/* RIGHT SIDEBAR: Security & Analysis */}
      <aside className="w-72 border-l border-eden-border flex flex-col bg-eden-bg z-10">
        <div className="p-6 flex flex-col gap-8 flex-1 overflow-y-auto">
          <section>
            <h3 className="serif text-lg mb-1 leading-none">Security Status</h3>
            <div className="h-[1px] w-full bg-white/10 mb-4"></div>
            <div className="relative h-24 w-full mb-4 flex items-center justify-center border border-white/5 bg-black/20 overflow-hidden">
               <NeuralMesh width={240} height={96} active={isIgnited} overdrive={overdrive} />
               <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
            </div>
            <div className="space-y-4">
              <div className="p-3 border border-eden-danger/30 bg-eden-danger/10 text-eden-danger">
                <p className="text-[10px] mono uppercase font-bold mb-1">Paradox Alert</p>
                <p className="text-[11px] leading-tight">Network isolation recommended upon key extraction. Systemic risk: HIGH.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className={cn("w-2 h-2 rounded-full", isIgnited ? "bg-eden-success shadow-[0_0_8px_var(--color-eden-success)]" : "bg-white/10")} />
                <span className="text-[10px] mono uppercase opacity-60">Quantum Faraday Active</span>
              </div>
              <div className="flex items-center gap-3">
                <div className={cn("w-2 h-2 rounded-full", phase === "braiding" ? "bg-eden-success shadow-[0_0_8px_var(--color-eden-success)]" : "bg-white/10")} />
                <span className="text-[10px] mono uppercase opacity-60">Lattice Purge Ready</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="serif text-lg mb-1 leading-none">Analytics</h3>
            <div className="h-[1px] w-full bg-white/10 mb-4"></div>
            
            <div className="space-y-6">
              <section>
                <h3 className="text-[10px] terminal-text opacity-40 mb-3 uppercase">Coherence Drift</h3>
                <div ref={analyticsChartRef} className="h-32 w-full flex items-center justify-center border border-white/[0.03] bg-white/[0.01]">
                  {analyticsChartSize.width > 0 && (
                    <Sparkline 
                      data={chartData} 
                      width={analyticsChartSize.width} 
                      height={analyticsChartSize.height} 
                      color="#F27D26" 
                      dataKey="value"
                    />
                  )}
                </div>
              </section>

              <section>
                <h3 className="text-[10px] terminal-text opacity-40 mb-3 uppercase">Topological Entropy</h3>
                <div ref={entropyChartRef} className="h-32 w-full flex items-center justify-center border border-white/[0.03] bg-white/[0.01]">
                  {entropyChartSize.width > 0 && (
                    <Sparkline 
                      data={chartData} 
                      width={entropyChartSize.width} 
                      height={entropyChartSize.height} 
                      color="#F27D26" 
                      type="area"
                      dataKey="entropy"
                    />
                  )}
                </div>
              </section>
            </div>
          </section>

          <section>
            <h3 className="serif text-lg mb-1 leading-none">Lead Analyst</h3>
            <div className="h-[1px] w-full bg-white/10 mb-4"></div>
            <p className="text-xs text-white/50 leading-relaxed italic mb-6">
              Lattice entropy is {isIgnited ? "decreasing at a rate of 4.2 bps" : "stable"}. 
              {phase === "braiding" ? " Convergence on the zero-point singularity expected in T-01:44:02." : " Awaiting ignition sequence."}
            </p>
            
            <div className="space-y-4">
               <button 
                onClick={handleIgnition}
                disabled={isIgnited}
                className={cn(
                  "w-full py-3 border uppercase text-[10px] font-bold tracking-widest transition-all",
                  isIgnited ? "border-white/10 text-white/30 cursor-not-allowed" : "border-eden-accent text-eden-accent hover:bg-eden-accent hover:text-black"
                )}
               >
                 Initiate Ignition
               </button>

               <button 
                onClick={handleBraiding}
                disabled={!isIgnited || phase === "braiding"}
                className={cn(
                  "w-full py-1.5 border uppercase text-[9px] font-bold tracking-widest transition-all",
                  (!isIgnited || phase === "braiding") ? "border-white/5 text-white/10 cursor-not-allowed" : "border-white/20 text-white/40 hover:border-white hover:text-white"
                )}
               >
                 Start Braid Scan
               </button>
            </div>
          </section>

          <section className="mt-auto">
             <div ref={footerChartRef} className="h-24 w-full flex items-end">
               {footerChartSize.width > 0 && (
                 <Sparkline 
                  data={chartData} 
                  width={footerChartSize.width} 
                  height={footerChartSize.height} 
                  color="#F27D26" 
                  type="area"
                  dataKey="entropy"
                />
               )}
            </div>
            <p className="text-[9px] mono uppercase text-center opacity-30 mt-2">Entropy Flux Telemetry</p>
          </section>
        </div>
      </aside>

      {/* FOOTER */}
      <footer className="h-20 bg-white/[0.03] border-t border-eden-border px-8 flex items-center justify-between z-20">
        <div className="flex items-center gap-10">
          <div className="text-left">
            <p className="text-[10px] text-white/40 uppercase mb-1">Target Address</p>
            <p className="text-lg mono">0x0000000000000000000000000000000000000000</p>
          </div>
          <div className="h-8 w-[1px] bg-white/10"></div>
          <div className="text-left">
            <p className="text-[10px] text-white/40 uppercase mb-1">Candidate Preimage</p>
            <p className="text-lg mono text-eden-accent">
              {phase === "extracted" ? foundKey?.slice(0, 10).toUpperCase() : "0x8A2C...F94D"}
              <span className="opacity-40 animate-pulse">_</span>
            </p>
          </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] mono uppercase text-white/40">Sector Scan</p>
             <p className="text-[11px] mono">74,992,101 / 2^256</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] mono uppercase text-white/40">Time Elapsed</p>
             <p className="text-[11px] mono">08:44:12:09</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
