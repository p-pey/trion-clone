import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useMotionStore } from '@/store/useMotionStore';

/**
 * The Obsidian Shard — a faceted crystalline form with a glass/metal
 * physical material. Slowly rotates forever, floats with ambient motion,
 * and the camera drifts with a damped mouse parallax so the viewer feels
 * like they are looking through a heavy glass lens.
 *
 * Honors prefers-reduced-motion by freezing rotation.
 */
function Shard() {
  const meshRef = useRef(null);
  const matRef = useRef(null);
  const reduced = useMotionStore((s) => s.reducedMotion);

  // faceted shard geometry — an icosahedron scaled & distorted
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.6, 1);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = v.clone().normalize();
      // push vertices outward irregularly for a fractured look
      const d = 1 + Math.sin(n.x * 3.1) * 0.12 + Math.cos(n.y * 2.7) * 0.1 + Math.sin(n.z * 4.2) * 0.08;
      v.multiplyScalar(d);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    const m = meshRef.current;
    if (!m) return;
    if (!reduced) {
      m.rotation.y += delta * 0.12;
      m.rotation.x += delta * 0.04;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={reduced ? 0 : 0.25} floatIntensity={reduced ? 0 : 0.6}>
      <mesh ref={meshRef} geometry={geometry} scale={[1, 1.35, 1]}>
        <MeshTransmissionMaterial
          ref={matRef}
          transmission={0.85}
          thickness={1.4}
          roughness={0.08}
          metalness={0.6}
          ior={1.7}
          chromaticAberration={0.04}
          anisotropy={0.3}
          distortion={0.2}
          distortionScale={0.3}
          temporalDistortion={0.1}
          color="#0C0E14"
          attenuationColor="#00F0FF"
          attenuationDistance={3}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={1.8}
        />
      </mesh>
    </Float>
  );
}

/**
 * Camera rig — drifts the perspective with a damped mouse offset,
 * producing the "looking through a lens" parallax without rotating the
 * object itself.
 */
function CameraRig() {
  const { camera } = useThree();

  useFrame(() => {
    // read non-reactively to avoid per-frame React re-renders
    const { mouseX, mouseY } = useMotionStore.getState();
    const tx = mouseX * 0.6;
    const ty = -mouseY * 0.4;
    camera.position.x += (tx - camera.position.x) * 0.04;
    camera.position.y += (ty - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/**
 * Volumetric-ish soft lighting — colored point lights that breathe.
 */
function BreathingLights() {
  const l1 = useRef(null);
  const l2 = useRef(null);
  const reduced = useMotionStore((s) => s.reducedMotion);

  useFrame(({ clock }) => {
    if (reduced || !l1.current || !l2.current) return;
    const t = clock.getElapsedTime();
    l1.current.intensity = 2.4 + Math.sin(t * 0.6) * 0.8;
    l2.current.intensity = 1.8 + Math.cos(t * 0.45) * 0.6;
  });

  return (
    <>
      <pointLight ref={l1} position={[4, 3, 4]} intensity={2.4} color="#00F0FF" distance={18} />
      <pointLight ref={l2} position={[-5, -2, 3]} intensity={1.8} color="#3B6BFF" distance={20} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[0, 6, 2]} intensity={0.4} color="#E5E7EB" />
    </>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.8]}
      style={{ position: 'absolute', inset: 0 }}
    >
      <CameraRig />
      <BreathingLights />
      <Shard />
      <Environment preset="night" />
      {/* soft contact shadow plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
        <circleGeometry args={[3, 64]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.03} />
      </mesh>
    </Canvas>
  );
}