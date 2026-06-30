import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useMotionStore } from '@/store/useMotionStore';

/**
 * Floating particle field for the hero — thousands of tiny drifting
 * points in a spherical volume. They sway continuously and parallax
 * with the cursor. Additive blending gives them a luminous, volumetric
 * quality against the dark background.
 */
function ParticleField({ count = 1400 }) {
  const pointsRef = useRef(null);
  const reduced = useMotionStore((s) => s.reducedMotion);

  const { positions, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // distribute in a flattened sphere
      const r = 3 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random() * 0.03 + 0.005;
    }
    return { positions, sizes };
  }, [count]);

  useFrame(({ clock }, delta) => {
    const p = pointsRef.current;
    if (!p) return;
    if (!reduced) {
      p.rotation.y += delta * 0.025;
      p.rotation.x += delta * 0.008;
    }
    // parallax — read non-reactively to avoid per-frame re-renders
    const { mouseX, mouseY } = useMotionStore.getState();
    p.position.x += (mouseX * 0.6 - p.position.x) * 0.03;
    p.position.y += (-mouseY * 0.4 - p.position.y) * 0.03;

    // breathing scale
    const t = clock.getElapsedTime();
    const s = 1 + Math.sin(t * 0.5) * 0.04;
    p.scale.setScalar(s);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color="#00F0FF"
        transparent
        opacity={0.7}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function HeroParticles() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ParticleField />
    </Canvas>
  );
}