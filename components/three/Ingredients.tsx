"use client";
import { Float } from "@react-three/drei";
import type { ReactNode } from "react";

type Item = { pos: [number, number, number]; speed: number; node: ReactNode; rot?: [number, number, number] };

const Tomato = () => (
  <group>
    <mesh castShadow scale={[1, 0.85, 1]}>
      <sphereGeometry args={[0.32, 32, 32]} />
      <meshStandardMaterial color="#D9381E" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.27, 0]} rotation={[0, 0, 0]}>
      <coneGeometry args={[0.12, 0.08, 5]} />
      <meshStandardMaterial color="#3E7A2E" />
    </mesh>
  </group>
);

const Egg = () => (
  <mesh castShadow scale={[0.8, 1.05, 0.8]}>
    <sphereGeometry args={[0.26, 32, 32]} />
    <meshStandardMaterial color="#F3E2C7" roughness={0.6} />
  </mesh>
);

const Lemon = () => (
  <mesh castShadow scale={[1.2, 0.9, 0.9]}>
    <sphereGeometry args={[0.24, 32, 32]} />
    <meshStandardMaterial color="#E8C232" roughness={0.45} />
  </mesh>
);

const Chili = () => (
  <group rotation={[0, 0, 0.9]}>
    <mesh castShadow>
      <capsuleGeometry args={[0.08, 0.5, 8, 16]} />
      <meshStandardMaterial color="#C21E12" roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.03, 0.05, 0.12]} />
      <meshStandardMaterial color="#3E7A2E" />
    </mesh>
  </group>
);

const Leaf = () => (
  <mesh castShadow scale={[0.5, 0.06, 1]}>
    <sphereGeometry args={[0.3, 24, 16]} />
    <meshStandardMaterial color="#4E8C34" roughness={0.5} />
  </mesh>
);

const Spoon = () => (
  <group rotation={[0, 0, -0.6]}>
    <mesh castShadow position={[0, -0.45, 0]}>
      <cylinderGeometry args={[0.04, 0.05, 1.1]} />
      <meshStandardMaterial color="#9A6446" roughness={0.7} />
    </mesh>
    <mesh castShadow position={[0, 0.2, 0]} scale={[0.7, 1, 0.3]}>
      <sphereGeometry args={[0.2, 24, 16]} />
      <meshStandardMaterial color="#9A6446" roughness={0.7} />
    </mesh>
  </group>
);

const Cinnamon = () => (
  <mesh castShadow rotation={[0.3, 0, 1.2]}>
    <cylinderGeometry args={[0.06, 0.06, 0.7, 16, 1, true]} />
    <meshStandardMaterial color="#7A3E1E" roughness={0.9} side={2} />
  </mesh>
);

const ITEMS: Item[] = [
  { pos: [-2.4, 1.2, -0.5], speed: 1.4, node: <Tomato /> },
  { pos: [2.3, 1.5, -0.8], speed: 1.1, node: <Lemon /> },
  { pos: [2.6, -0.9, 0.3], speed: 1.6, node: <Chili /> },
  { pos: [-2.2, -1.3, 0.4], speed: 1.2, node: <Egg /> },
  { pos: [1.6, 2.1, -1.4], speed: 1.8, node: <Leaf /> },
  { pos: [-1.4, 2.2, -1.2], speed: 1.3, node: <Cinnamon /> },
  { pos: [3.1, 0.4, -1.6], speed: 0.9, node: <Spoon /> },
  { pos: [-3.0, 0.1, -1.5], speed: 1.5, node: <Leaf /> },
];

export function Ingredients({ animate = true }: { animate?: boolean }) {
  return (
    <>
      {ITEMS.map((it, i) => (
        <Float key={i} position={it.pos} speed={animate ? it.speed : 0} rotationIntensity={animate ? 1.2 : 0} floatIntensity={animate ? 1.4 : 0}>
          {it.node}
        </Float>
      ))}
    </>
  );
}
