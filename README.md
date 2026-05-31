# What If Universe Simulator 🌌

**A fully functional, expandable N-body gravity simulator built as a Next.js + React Three Fiber prototype.**

Simulate particle universes, tweak physics constants, watch evolution from chaos to galaxies, and test "what if" hypotheses on chemistry & life viability.

## Features Implemented
- **N-body gravity** with **Verlet integration** (stable orbits & collapses)
- Tweakable constants (G, timestep, particle count)
- Presets (Big Bang, Solar System, Spiral Galaxy)
- Time controls + speed multiplier
- Live metrics: clustering, avg velocity, life viability proxy
- Evolution stage explanations
- Hypothesis tester panel
- Dark cosmic Tailwind UI with neon accents
- Modular TypeScript code with detailed comments
- O(n²) noted + optimization paths documented

## Get Running Tonight

```bash
cd what-if-universe-simulator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Dependencies pre-added in package.json** (run install to fetch @react-three/fiber, three, etc.)

## Code Highlights
- `lib/simulation.ts`: Core engine (Verlet, presets, metrics)
- `components/SimulationCanvas.tsx`: R3F Canvas + Points for particles + Stars background
- `components/Controls.tsx`: Sliders, play/pause, presets
- `app/page.tsx`: Main app with tabs for sim/evolution/hypothesis

## Next Steps for Expansion (Principal Engineer Recommendations)
1. **Performance**: Implement Barnes-Hut or spatial grid (trade-off: accuracy vs speed)
2. **Hypothesis Tester**: Add parallel simulation instances for side-by-side comparison
3. **Chemistry/Life**: Add particle "types" and reaction rules
4. **UI Polish**: Add leva.dev for advanced controls or recording
5. **Edge Cases**: Softening parameter, boundary conditions, relativistic effects (future)

**Assumptions flagged**: Simulation scaled units (G not real value), proxy metrics for "life". Trade-offs balanced for immediate interactivity vs scientific precision.

Enjoy exploring "What If" universes!