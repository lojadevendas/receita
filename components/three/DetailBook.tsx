"use client";
import { ContactShadows, Float } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { Book } from "./Book";

export default function DetailBook({ title, subtitle, color, coverUrl }: { title: string; subtitle?: string | null; color: string; coverUrl?: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0, 6.4], fov: 35 }} onClick={() => setOpen((o) => !o)}>
        <ambientLight intensity={0.6} color="#FFE7C7" />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#FFD9A8" castShadow />
        <pointLight position={[-3, -1, 3]} intensity={10} color="#E8731C" />
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
          <group position={[open ? 0.9 : 0, 0, 0]}>
            <Book title={title} subtitle={subtitle} color={color} coverUrl={coverUrl} openAmount={open ? 1 : 0} openOnHover={false} />
          </group>
        </Float>
        <ContactShadows position={[0, -2, 0]} opacity={0.35} scale={8} blur={2.4} far={3} color="#2A1A12" />
      </Canvas>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-cacau/80 px-4 py-2 text-sm text-nata backdrop-blur transition hover:bg-cacau"
      >
        {open ? "Fechar o livro" : "Abrir e espreitar"}
      </button>
    </div>
  );
}
