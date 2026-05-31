'use client';

import { useState, useEffect } from 'react';
import { NBodyEngine } from '../lib/simulation';

interface ControlsProps {
  engine: NBodyEngine;
  onMetricsUpdate: (metrics: any) => void;
}

export default function Controls({ engine, onMetricsUpdate }: ControlsProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [gValue, setGValue] = useState(engine.G);
  const [softening, setSoftening] = useState(engine.softening || 0.5);
  const [numParticles, setNumParticles] = useState(200);
  const [timeScale, setTimeScale] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      if (engine.isRunning) {
        onMetricsUpdate(engine.getMetrics());
      }
    }, 400);
    return () => clearInterval(interval);
  }, [engine, onMetricsUpdate]);

  const togglePlay = () => {
    engine.isRunning = !engine.isRunning;
    setIsPlaying(engine.isRunning);
  };

  const handleReset = () => {
    engine.reset(numParticles);
    setIsPlaying(false);
    engine.isRunning = false;
  };

  const handlePreset = (p: 'bigbang' | 'solar' | 'galaxy') => {
    engine.setPreset(p);
    setIsPlaying(false);
    engine.isRunning = false;
  };

  const updateG = (val: number) => {
    setGValue(val);
    engine.G = val;
  };

  const updateSoftening = (val: number) => {
    setSoftening(val);
    engine.softening = val; // add to class if not present, but since public ok
  };

  return (
    <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md text-cyan-300 p-6 rounded-3xl border border-cyan-500/30 w-80 max-h-[90vh] overflow-auto shadow-2xl z-50">
      <h1 className="text-3xl font-bold tracking-[-2px] mb-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">WHAT IF</h1>
      <p className="text-[10px] text-cyan-400/70 mb-8 tracking-[1px]">UNIVERSE SIMULATOR</p>
      
      {/* Time Controls */}
      <div className="flex gap-2 mb-8">
        <button
          onClick={togglePlay}
          className="flex-1 py-4 bg-cyan-400 hover:bg-cyan-300 text-black font-semibold rounded-3xl transition-all active:scale-[0.97] flex items-center justify-center gap-2"
        >
          {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
        </button>
        <button
          onClick={handleReset}
          className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-3xl transition-all active:scale-[0.97]"
        >
          RESET
        </button>
      </div>

      <div className="space-y-8">
        {/* Sliders */}
        <div>
          <label className="block text-xs text-cyan-400/80 mb-2">GRAVITY CONSTANT G: <span className="font-mono text-cyan-300">{gValue.toFixed(2)}</span></label>
          <input
            type="range"
            min="0.01"
            max="1.5"
            step="0.01"
            value={gValue}
            onChange={(e) => updateG(parseFloat(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-cyan-400/80 mb-2">SOFTENING: <span className="font-mono text-cyan-300">{softening.toFixed(1)}</span></label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={softening}
            onChange={(e) => updateSoftening(parseFloat(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-cyan-400/80 mb-2">TIME SCALE: <span className="font-mono text-cyan-300">{timeScale}x</span></label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={timeScale}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setTimeScale(v);
              engine.timeScale = v;
            }}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-cyan-400/80 mb-2">PARTICLES: <span className="font-mono text-cyan-300">{numParticles}</span></label>
          <input
            type="range"
            min="50"
            max="400"
            step="25"
            value={numParticles}
            onChange={(e) => setNumParticles(parseInt(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>
      </div>

      {/* Presets */}
      <div className="mt-10">
        <h3 className="text-xs uppercase tracking-widest text-purple-400 mb-4">PRESETS</h3>
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => handlePreset('bigbang')} className="py-3 text-xs border border-purple-500/60 hover:border-purple-400 rounded-3xl transition-colors">BIG BANG</button>
          <button onClick={() => handlePreset('solar')} className="py-3 text-xs border border-purple-500/60 hover:border-purple-400 rounded-3xl transition-colors">SOLAR</button>
          <button onClick={() => handlePreset('galaxy')} className="py-3 text-xs border border-purple-500/60 hover:border-purple-400 rounded-3xl transition-colors">GALAXY</button>
        </div>
      </div>

      <div className="mt-auto pt-8 border-t border-white/10 text-[10px] text-cyan-400/40 flex justify-between items-center">
        <div>N-BODY VERLET</div>
        <div className="text-emerald-400">O(n²) • Ready to expand</div>
      </div>
    </div>
  );
}
