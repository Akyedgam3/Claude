// عارض المنتج ثلاثي الأبعاد: تدوير بالسحب + زر «رشّة» يرفع الكرة ويرش العطر
import { Suspense, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Bottle, type Anim } from "./Bottle";

function Rig({ liquid, spray }: { liquid: string; spray: React.MutableRefObject<number> }) {
  const anim = useRef<Anim>({ cap: 0, spray: 0, time: 0 });
  useFrame((_, dt) => {
    const on = performance.now() - spray.current < 2600;
    const a = anim.current;
    a.cap += ((on ? 1 : 0) - a.cap) * (1 - Math.exp(-dt * 5));
    a.spray = on && a.cap > .85 && performance.now() - spray.current < 1700 ? 1 : 0;
  });
  return <group position={[0, -1, 0]}><Bottle liquid={liquid} anim={anim} /></group>;
}

export default function Viewer({ liquid, spray }: { liquid: string; spray: React.MutableRefObject<number> }) {
  return (
    <Canvas dpr={[1, 1.8]} camera={{ fov: 30, position: [0, .7, 7.6] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, alpha: true }}>
      <ambientLight intensity={.3} />
      <spotLight position={[3, 6, 4]} intensity={80} angle={.5} penumbra={.8} color="#ffe2b0" />
      <pointLight position={[-3, 2, 2]} intensity={10} color="#2fd3c0" />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#3b2c14"]} />
          <Lightformer form="rect" intensity={3} position={[0, 5, -5]} scale={[10, 2, 1]} color="#fff4dc" />
          <Lightformer form="rect" intensity={2} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffd79a" />
          <Lightformer form="ring" intensity={4} position={[0, 3, 5]} scale={2} />
        </Environment>
        <Rig liquid={liquid} spray={spray} />
        <ContactShadows position={[0, -1, 0]} opacity={.6} scale={6} blur={2.2} far={2} />
      </Suspense>
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.2} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 1.9} target={[0, 0, 0]} />
    </Canvas>
  );
}
