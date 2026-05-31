'use client';

import { useState, useRef, useEffect } from 'react';
import SimulationCanvas from '../components/SimulationCanvas';
import Controls from '../components/Controls';
import { NBodyEngine } from '../lib/simulation';

export default function Home() {
  const engineRef = useRef<NBodyEngine>(new NBodyEngine(200));
  const [metrics, setMetrics] = useState<any>({});
  const [activeTab, setActiveTab] = useState<'sim' | 'evolution' | 'hypothesis'>('sim');

  const handleMetricsUpdate = (m: any) => {
    setMetrics(m);
  };

  // Auto start simulation with initial preset
  useEffect(() => {
    const engine = engineRef.current;
    engine.isRunning = true;
    engine.setPreset('bigbang');
    // Metrics update loop in Controls
  }, []);

  return (
    <main className="bg-black text-white overflow-hidden h-screen relative font-sans">
      {/* 3D Canvas */}
      <SimulationCanvas engine={engineRef.current} />

      {/* Left Controls Panel */}
      <Controls engine={engineRef.current} onMetricsUpdate={handleMetricsUpdate} />

      {/* Right Info Panel */}
      <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-xl text-cyan-200 p-6 rounded-3xl border border-cyan-400/20 w-80 z-50 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex text-xs uppercase mb-4 border-b border-white/10 pb-2 font-medium">
          <button 
            className={`flex-1 pb-1 ${activeTab === 'sim' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-cyan-400/60 hover:text-cyan-400'}`}
            onClick={() => setActiveTab('sim')}
          >
            SIM
          </button>
          <button 
            className={`flex-1 pb-1 ${activeTab === 'evolution' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-cyan-400/60 hover:text-cyan-400'}`}
            onClick={() => setActiveTab('evolution')}
          >
            EVOLUTION
          </button>
          <button 
            className={`flex-1 pb-1 ${activeTab === 'hypothesis' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-cyan-400/60 hover:text-cyan-400'}`}
            onClick={() => setActiveTab('hypothesis')}
          >
            HYPOTHESIS
          </button>
        </div>

        {activeTab === 'sim' && (
          <div className="space-y-6">
            <div>
              <div className="text-emerald-400 text-xs mb-3 font-medium tracking-widest">LIVE METRICS</div>
              <div className="bg-zinc-950/80 rounded-2xl p-5 space-y-4 text-xs font-mono">
                <div className="flex justify-between"><span>PARTICLES</span><span className="text-cyan-400">{metrics.particleCount || 200}</span></div>
                <div className="flex justify-between"><span>CLUSTERING (AU)</span><span className="text-cyan-400">{metrics.clustering ? metrics.clustering.toFixed(1) : 'N/A'}</span></div>
                <div className="flex justify-between"><span>AVG VELOCITY</span><span className="text-cyan-400">{metrics.avgSpeed ? metrics.avgSpeed.toFixed(2) : '0.00'}</span></div>
                <div className="flex justify-between"><span>LIFE VIABILITY</span><span className="text-emerald-400 font-bold">{metrics.lifeViability ? (metrics.lifeViability * 100).toFixed(0) + '%' : '12%'}</span></div>
              </div>
            </div>
            <div className="text-xs leading-relaxed text-cyan-300/70">
              Verlet integration ensures energy conservation for realistic galaxy formation and orbital stability.
            </div>
          </div>
        )}

        {activeTab === 'evolution' && (
          <div className="text-xs space-y-6">
            <div className="flex items-start gap-3">
              <div className="text-purple-400 font-mono text-sm">01</div>
              <div>
                <div className="text-purple-300">PARTICLE SOUP</div>
                <div className="text-cyan-300/70 text-[10px]">Big Bang → uniform hot gas</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-purple-400 font-mono text-sm">02</div>
              <div>
                <div className="text-purple-300">CLUSTERING</div>
                <div className="text-cyan-300/70 text-[10px]">Gravity forms proto-galaxies</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-purple-400 font-mono text-sm">03</div>
              <div>
                <div className="text-purple-300">STABLE SYSTEMS</div>
                <div className="text-cyan-300/70 text-[10px]">Stars, planets emerge</div>
              </div>
            </div>
            <div className="pt-4 border-t border-white/10 text-[10px] text-amber-300">
              Watch real-time evolution. Lower clustering score = galaxy-like structures.
            </div>
          </div>
        )}

        {activeTab === 'hypothesis' && (
          <div className="space-y-4">
            <h4 className="text-xs uppercase text-purple-300 mb-1">Test "What If"</h4>
            <p className="text-xs text-cyan-200/70">Tweak G or presets and observe life viability.</p>
            <button
              onClick={() => {
                const engine = engineRef.current;
                const viability = metrics.lifeViability || 0;
                console.log(`%cHypothesis test: G=${engine.G.toFixed(2)} → Life viability: ${(viability*100).toFixed(0)}%`, 'color: #67e8f9; font-family: monospace');
                alert(`Hypothesis logged: Changing gravity constant to ${engine.G.toFixed(2)} yields ${ (viability*100).toFixed(0)}% life viability proxy.\n\nExpand this into multi-run A/B testing.`);
              }}
              className="w-full py-4 px-6 bg-gradient-to-r from-cyan-400 to-purple-400 text-black font-semibold rounded-3xl hover:brightness-110 transition-all"
            >
              RUN HYPOTHESIS TEST
            </button>
            <div className="text-[10px] text-cyan-400/50 italic">
              Proxy metric based on density & velocity. Real science would include chemistry solvers.
            </div>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md px-8 py-3 rounded-3xl border border-cyan-400/10 text-xs flex items-center gap-6 text-cyan-300/80 shadow-inner">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
          VERLET N-BODY
        </span>
        <span className="w-px h-3 bg-white/20"></span>
        <span>REACT THREE FIBER</span>
        <span className="w-px h-3 bg-white/20"></span>
        <span>TAILWIND CSS</span>
      </div>
    </main>
  );
}
