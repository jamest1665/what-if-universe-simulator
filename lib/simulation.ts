import * as THREE from 'three';

// Note: O(n^2) brute force N-body. For N>500 performance drops significantly on CPU.
// Optimization paths (future):
// 1. Barnes-Hut approximation O(n log n)
// 2. GPU compute shaders via WebGPU or Three.js examples
// 3. Spatial hashing / grid for short-range
// 4. Worker threads for simulation off main thread

export interface Particle {
  id: number;
  position: THREE.Vector3;
  prevPosition: THREE.Vector3;
  mass: number;
  velocity: THREE.Vector3; // derived for display/metrics
  radius?: number; // for visualization
}

export class NBodyEngine {
  particles: Particle[] = [];
  G: number = 0.1; // tweakable gravitational constant (scaled for sim, real G=6.67430e-11)
  dt: number = 0.016; // timestep ~60fps
  softening: number = 0.5; // prevent singularity
  timeScale: number = 1.0;
  isRunning: boolean = false;
  private lastTime: number = 0;

  constructor(initialParticles: number = 200) {
    this.reset(initialParticles);
  }

  reset(numParticles: number = 200) {
    this.particles = [];
    const center = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < numParticles; i++) {
      const particle: Particle = {
        id: i,
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100
        ),
        prevPosition: new THREE.Vector3(),
        mass: 1 + Math.random() * 4, // varied masses
        velocity: new THREE.Vector3(),
        radius: 0.5 + Math.random() * 1.5,
      };
      // Initial velocity for some orbital-like motion
      particle.prevPosition.copy(particle.position).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2
        )
      );
      this.particles.push(particle);
    }
    // Optional: add central massive particle for presets
    console.log(`Reset with ${numParticles} particles`);
  }

  setPreset(preset: 'bigbang' | 'solar' | 'galaxy') {
    this.particles = [];
    if (preset === 'bigbang') {
      // Dense central cluster with high velocities
      for (let i = 0; i < 300; i++) {
        const p = new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
        const particle: Particle = {
          id: i,
          position: p,
          prevPosition: p.clone().add(new THREE.Vector3((Math.random()-0.5)*5, (Math.random()-0.5)*5, (Math.random()-0.5)*5)),
          mass: 0.5 + Math.random(),
          velocity: new THREE.Vector3(),
          radius: 0.3,
        };
        this.particles.push(particle);
      }
    } else if (preset === 'solar') {
      // Central sun + orbiting planets (simplified)
      // Central
      this.particles.push({
        id: 0,
        position: new THREE.Vector3(0, 0, 0),
        prevPosition: new THREE.Vector3(0, 0, 0),
        mass: 1000,
        velocity: new THREE.Vector3(),
        radius: 3,
      });
      // Planets
      for (let i = 1; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 20 + Math.random() * 40;
        const pos = new THREE.Vector3(Math.cos(angle) * dist, (Math.random()-0.5)*5, Math.sin(angle) * dist);
        const particle: Particle = {
          id: i,
          position: pos,
          prevPosition: pos.clone().add(new THREE.Vector3(-Math.sin(angle)*5, 0, Math.cos(angle)*5)), // tangential vel
          mass: 1,
          velocity: new THREE.Vector3(),
          radius: 0.8,
        };
        this.particles.push(particle);
      }
    } else if (preset === 'galaxy') {
      // Disk galaxy approximation
      for (let i = 0; i < 400; i++) {
        const radius = 5 + Math.random() * 60;
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 5;
        const pos = new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
        const particle: Particle = {
          id: i,
          position: pos,
          prevPosition: pos.clone().add(new THREE.Vector3(-Math.sin(angle) * 3, 0, Math.cos(angle) * 3)),
          mass: 1 + Math.random() * 2,
          velocity: new THREE.Vector3(),
          radius: 0.4,
        };
        this.particles.push(particle);
      }
    }
  }

  update() {
    if (!this.isRunning) return;

    const forces: THREE.Vector3[] = this.particles.map(() => new THREE.Vector3());

    // Compute accelerations O(n^2)
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const p1 = this.particles[i];
        const p2 = this.particles[j];
        const dir = new THREE.Vector3().subVectors(p2.position, p1.position);
        const distSq = dir.lengthSq() + this.softening * this.softening;
        const dist = Math.sqrt(distSq);
        const forceMag = (this.G * p1.mass * p2.mass) / distSq;
        dir.normalize();
        const force1 = dir.clone().multiplyScalar(forceMag / p1.mass);
        const force2 = dir.clone().multiplyScalar(-forceMag / p2.mass);
        forces[i].add(force1);
        forces[j].add(force2);
      }
    }

    // Verlet integration for stability
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const acc = forces[i]; // already a / mass basically? Wait, in code above force1 is a1
      // Correction: above force1 = (G m2 / r^2 ) * unit , which is acceleration for p1
      const a = acc.clone(); // acceleration

      const temp = p.position.clone();
      // Verlet position update: x_new = 2*x - x_old + a * dt^2
      p.position.multiplyScalar(2).sub(p.prevPosition).add(a.multiplyScalar(this.dt * this.dt * this.timeScale));
      p.prevPosition.copy(temp);

      // Derive velocity
      p.velocity.subVectors(p.position, p.prevPosition).divideScalar(2 * this.dt);
    }
  }

  getMetrics() {
    // Simple metrics for evolution stages
    let totalMass = 0;
    let centerOfMass = new THREE.Vector3();
    let velocityDispersion = 0;
    this.particles.forEach(p => {
      totalMass += p.mass;
      centerOfMass.add(p.position.clone().multiplyScalar(p.mass));
    });
    centerOfMass.divideScalar(totalMass);

    // Clustering proxy: average distance to CoM
    let avgDist = 0;
    this.particles.forEach(p => {
      avgDist += p.position.distanceTo(centerOfMass);
    });
    avgDist /= this.particles.length;

    return {
      particleCount: this.particles.length,
      totalMass,
      clustering: avgDist, // lower = more clustered (galaxies)
      avgSpeed: this.particles.reduce((sum, p) => sum + p.velocity.length(), 0) / this.particles.length,
      // Chemistry/Life proxy: simplistic
      chemistryScore: Math.max(0, 1 - avgDist / 50), // arbitrary
      lifeViability: this.particles.filter(p => p.mass > 1 && p.velocity.length() < 10).length / this.particles.length, // habitable proxy
    };
  }
}
