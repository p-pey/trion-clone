import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useMotionStore } from '@/store/useMotionStore';

/**
 * Reactive particle cloud for the DNA Lab section. The cloud slowly
 * morphs between two target shapes (sphere ↔ torus) driven by the
 * global scroll progress, and drifts with continuous rotation + mouse
 * parallax. Represents the "living process" behind the work.
 */
function DnaCloud({ count = 2500 }) {
  const ref = useRef(null);
  const reduced = useMotionStore((s) => s.reducedMotion);

  const { a, b } = useMemo(() => {
    const a = new Float32Array(count * 3); // sphere
    const b = new Float32Array(count * 3); // torus
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2.2 + Math.random() * 0.3;
      a[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      a[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      a[i * 3 + 2] = r * Math.cos(phi);

      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 2.0;
      const rr = 0.7;
      b[i * 3] = (R + rr * Math.cos(v)) * Math.cos(u);
      b[i * 3 + 1] = (R + rr * Math.cos(v)) * Math.sin(u);
      b[i * 3 + 2] = rr * Math.sin(v);
    }
    return { a, b };
  }, [count]);

  const current = useMemo(() => a.slice(), [a]);

  useFrame(({ clock }, delta) => {
    const p = ref.current;
    if (!p) return;
    const t = clock.getElapsedTime();

    // read non-reactively — these change every frame/scroll, avoid re-renders
    const { scrollProgress, mouseX, mouseY } = useMotionStore.getState();

    // morph factor 0..1 based on scroll progress band
    const morph = THREE.MathUtils.clamp((scrollProgress - 0.35) / 0.25, 0, 1);
    const pos = p.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const tx = a[i3] * (1 - morph) + b[i3] * morph;
      const ty = a[i3 + 1] * (1 - morph) + b[i3 + 1] * morph;
      const tz = a[i3 + 2] * (1 - morph) + b[i3 + 2] * morph;
      const wobble = reduced ? 0 : Math.sin(t * 0.8 + i * 0.01) * 0.03;
      pos.array[i3] += (tx + wobble - pos.array[i3]) * 0.05;
      pos.array[i3 + 1] += (ty + wobble - pos.array[i3 + 1]) * 0.05;
      pos.array[i3 + 2] += (tz - pos.array[i3 + 2]) * 0.05;
    }
    pos.needsUpdate = true;

    if (!reduced) {
      p.rotation.y += delta * 0.1;
      p.rotation.z += delta * 0.03;
    }
    p.position.x += (mouseX * 0.8 - p.position.x) * 0.03;
    p.position.y += (-mouseY * 0.5 - p.position.y) * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={current.length / 3}
          array={current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.018}
        color="#00F0FF"
        transparent
        opacity={0.65}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function DnaParticles() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      style={{ position: 'absolute', inset: 0 }}
    >
      <DnaCloud />
    </Canvas>
  );
}