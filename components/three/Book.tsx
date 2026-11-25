"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { makeCoverTexture, makePageTexture } from "./textures";

type Props = {
  title: string;
  subtitle?: string | null;
  color: string;
  coverUrl?: string | null;
  /** 0 = fechado, 1 = aberto. Quando definido, controla a abertura. */
  openAmount?: number;
  /** Abre ao passar o cursor */
  openOnHover?: boolean;
  followPointer?: boolean;
};

const W = 2, H = 2.8, D = 0.42, T = 0.05;

export function Book({ title, subtitle, color, coverUrl, openAmount, openOnHover = true, followPointer = true }: Props) {
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    // espera pelas fontes para a capa não sair com a letra de recurso
    document.fonts?.ready.then(() => setFontsReady(true)) ?? setFontsReady(true);
  }, []);

  const [coverTex, setCoverTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!fontsReady) return;
    if (coverUrl) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      loader.load(
        coverUrl,
        (t) => { t.colorSpace = THREE.SRGBColorSpace; setCoverTex(t); },
        undefined,
        () => setCoverTex(makeCoverTexture({ title, subtitle, color })),
      );
    } else setCoverTex(makeCoverTexture({ title, subtitle, color }));
  }, [fontsReady, coverUrl, title, subtitle, color]);

  const pageTex = useMemo(() => (fontsReady ? makePageTexture() : null), [fontsReady]);

  const mats = useMemo(() => {
    const board = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
    const endpaper = new THREE.MeshStandardMaterial({ color: "#E8C887", roughness: 0.8 });
    const paper = new THREE.MeshStandardMaterial({ color: "#F6EBD5", roughness: 0.95 });
    return { board, endpaper, paper };
  }, [color]);

  const frontMaterials = useMemo(() => {
    const front = new THREE.MeshStandardMaterial({ map: coverTex ?? undefined, color: coverTex ? "#ffffff" : color, roughness: 0.45, metalness: 0.08 });
    return [mats.board, mats.board, mats.board, mats.board, front, mats.endpaper];
  }, [coverTex, color, mats]);

  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useFrame((state, dt) => {
    const target = openAmount ?? (openOnHover && hovered ? 1 : 0);
    if (pivot.current) {
      const goal = -target * Math.PI * 0.78;
      pivot.current.rotation.y = reduced ? goal : THREE.MathUtils.damp(pivot.current.rotation.y, goal, 4, dt);
    }
    if (root.current && followPointer && !reduced) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.35 + state.pointer.x * 0.35, 3, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.08 - state.pointer.y * 0.18, 3, dt);
    }
  });

  return (
    <group
      ref={root}
      rotation={[0.08, -0.35, 0]}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = ""; }}
    >
      {/* contracapa */}
      <mesh position={[0, 0, -D / 2 + T / 2]} castShadow receiveShadow material={mats.board}>
        <boxGeometry args={[W, H, T]} />
      </mesh>
      {/* lombada */}
      <mesh position={[-W / 2 + T / 2, 0, 0]} castShadow material={mats.board}>
        <boxGeometry args={[T, H, D]} />
      </mesh>
      {/* bloco de páginas */}
      <mesh position={[0.02, 0, 0]} castShadow receiveShadow material={mats.paper}>
        <boxGeometry args={[W - 0.1, H - 0.08, D - T * 2]} />
      </mesh>
      {/* primeira página */}
      {pageTex && (
        <mesh position={[0.02, 0, D / 2 - T - 0.0005 + 0.001]}>
          <planeGeometry args={[W - 0.16, H - 0.14]} />
          <meshStandardMaterial map={pageTex} roughness={0.95} />
        </mesh>
      )}
      {/* capa: roda à volta da lombada */}
      <group ref={pivot} position={[-W / 2, 0, D / 2 - T / 2]}>
        <mesh position={[W / 2, 0, 0]} castShadow material={frontMaterials}>
          <boxGeometry args={[W, H, T]} />
        </mesh>
      </group>
    </group>
  );
}
