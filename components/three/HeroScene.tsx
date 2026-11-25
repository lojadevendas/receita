"use client";
import { ContactShadows, Float } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Book } from "./Book";
import { Ingredients } from "./Ingredients";

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setNarrow(window.innerWidth < 768);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, narrow ? 7.6 : 7.2], fov: 35 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.55} color="#FFE7C7" />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#FFD9A8" castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-4, -1, 2]} intensity={18} color="#E8731C" distance={12} />
        <pointLight position={[3, 2, -3]} intensity={10} color="#D4A24C" distance={10} />

        <Float speed={reduced ? 0 : 1.6} rotationIntensity={reduced ? 0 : 0.35} floatIntensity={reduced ? 0 : 0.8}>
          <Book title="Sabores de Moçambique" subtitle="60 receitas de casa" color="#E8731C" />
        </Float>
        {!narrow && <Ingredients animate={!reduced} />}

        <ContactShadows position={[0, -2.1, 0]} opacity={0.45} scale={9} blur={2.6} far={3.5} color="#1E120C" />
      </Canvas>
    </div>
  );
}
