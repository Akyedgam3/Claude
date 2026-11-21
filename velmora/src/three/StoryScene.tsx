// المشهد الرئيسي: كل حركة مربوطة بنسبة التمرير (0 → 1)
// 0 الزجاجة على الرخام بين العلبتين · 1 ترتفع وتدور · 2 الكرة الذهبية ترتفع ويُرش العطر · 3 المكوّنات تدور حولها · 4 تعود بين العلبتين
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { Bottle, type Anim } from "./Bottle";
import { backdrop, boxFront, boxSide, fontsReady, marble } from "./textures";

type V3 = [number, number, number];
const ss = (x: number) => x * x * (3 - 2 * x);
/** مفاتيح حركة: [نسبة, قيمة] مع تنعيم بينها */
function kf(p: number, keys: [number, number][]): number {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i], [t0, v0] = keys[i - 1];
    if (p <= t1) return v0 + (v1 - v0) * ss((p - t0) / (t1 - t0 || 1));
  }
  return keys[keys.length - 1][1];
}
const kv = (p: number, keys: [number, V3][]): V3 => [0, 1, 2].map(i => kf(p, keys.map(([t, v]) => [t, v[i]]))) as V3;

function Box({ theme, position, rotY, fade }: { theme: "green" | "cream"; position: V3; rotY: number; fade: React.MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const [mats, setMats] = useState<THREE.Material[] | null>(null);
  useEffect(() => {
    let dead = false;
    fontsReady().then(() => {
      if (dead) return;
      const side = boxSide(theme), front = boxFront(theme);
      const plain = new THREE.MeshStandardMaterial({ color: theme === "green" ? "#0c3127" : "#ece2cb", roughness: .55, metalness: .05 });
      const s = new THREE.MeshStandardMaterial({ map: side, roughness: .5, metalness: .15, color: theme === "cream" ? "#cfc4ab" : "#ffffff" });
      const f = new THREE.MeshStandardMaterial({ map: front, roughness: .42, metalness: .2, color: theme === "cream" ? "#cfc4ab" : "#ffffff" });
      setMats([s, s, plain, plain, f, s]);
    });
    return () => { dead = true; };
  }, [theme]);
  useFrame(() => {
    const k = fade.current, gr = g.current; if (!gr) return;
    gr.position.set(position[0] * (1 + (1 - k) * .9), position[1] - (1 - k) * 2.4, position[2] - (1 - k) * 1.5);
    gr.rotation.y = rotY * (1 + (1 - k) * 1.5);
    gr.visible = k > .01;
  });
  if (!mats) return null;
  return <group ref={g}><mesh material={mats} castShadow receiveShadow position={[0, .86, 0]}><boxGeometry args={[2.3, 1.72, .95]} /></mesh></group>;
}

/** مكوّنات العطر: ياسمين، عود، برغموت */
function Ingredients({ amt }: { amt: React.MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const petal = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.12, .08, .12, .3, 0, .38); s.bezierCurveTo(-.12, .3, -.12, .08, 0, 0);
    return new THREE.ExtrudeGeometry(s, { depth: .01, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 });
  }, []);
  const items = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    kind: i % 3, r: 2.1 + (i % 4) * .45, a: (i / 18) * Math.PI * 2, y: .6 + ((i * 37) % 27) / 10, s: .45 + ((i * 13) % 7) / 18, sp: .15 + (i % 5) * .04,
  })), []);
  useFrame(({ clock }) => {
    const gr = g.current; if (!gr) return;
    const k = amt.current; gr.visible = k > .01;
    gr.children.forEach((c, i) => {
      const it = items[i]; const a = it.a + clock.elapsedTime * it.sp;
      const r = it.r * (.4 + k * .6);
      c.position.set(Math.cos(a) * r, it.y + Math.sin(clock.elapsedTime * .8 + i) * .12 - (1 - k) * 1.2, Math.sin(a) * r);
      c.rotation.set(clock.elapsedTime * .3 + i, clock.elapsedTime * .4 + i * 2, 0);
      c.scale.setScalar(it.s * k);
    });
  });
  return (
    <group ref={g}>
      {items.map((it, i) => it.kind === 0 ? (
        <group key={i}>{[0, 1, 2, 3, 4].map(k => <mesh key={k} geometry={petal} rotation={[0, 0, (k / 5) * Math.PI * 2]}><meshStandardMaterial color="#fbf7ef" roughness={.5} side={THREE.DoubleSide} /></mesh>)}
          <mesh position={[0, 0, .02]}><sphereGeometry args={[.05, 12, 12]} /><meshStandardMaterial color="#f2c14e" emissive="#f2a92e" emissiveIntensity={.3} /></mesh></group>
      ) : it.kind === 1 ? (
        <mesh key={i}><boxGeometry args={[.75, .09, .12]} /><meshStandardMaterial color="#6a3d1e" roughness={.85} /></mesh>
      ) : (
        <mesh key={i}><sphereGeometry args={[.11, 24, 24]} /><meshStandardMaterial color="#d6c25a" roughness={.55} emissive="#6b5a10" emissiveIntensity={.3} /></mesh>
      ))}
    </group>
  );
}

function Rig({ progress, side, compact }: { progress: MotionValue<number>; side: number; compact: boolean }) {
  const { camera, size } = useThree();
  const cur = useRef(progress.get());
  const anim = useRef<Anim>({ cap: 0, spray: 0, time: 0 });
  const boxFade = useRef(1), ingr = useRef(0);
  const bottle = useRef<THREE.Group>(null);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const target = progress.get();
    cur.current += (target - cur.current) * (1 - Math.exp(-Math.min(dt, .1) * 5));
    const p = cur.current, t = clock.elapsedTime;

    // الكاميرا
    const cam = kv(p, [[0, [0, 2.3, 11.5]], [.2, [2.2, 2.6, 8.2]], [.42, [1.5, 3.5, 6.6]], [.58, [1.2, 3.3, 6.8]], [.74, [-2.4, 2.6, 9.2]], [1, [0, 2.3, 12]]]);
    const lk = kv(p, [[0, [0, 1.45, 0]], [.2, [0, 2.0, 0]], [.42, [.2, 2.75, 0]], [.58, [.6, 2.7, 0]], [.74, [0, 2.0, 0]], [1, [0, 1.45, 0]]]);
    if (compact) { cam[2] += 4.5; cam[1] += .6; }
    camera.position.set(...cam); look.set(...lk); camera.lookAt(look);
    // إزاحة الإطار بدل تحريك العالم: الزجاجة جهة، والنص جهة
    const pc = camera as THREE.PerspectiveCamera;
    pc.setViewOffset(size.width, size.height, -side * size.width * .2, compact ? size.height * .2 : 0, size.width, size.height);

    // الزجاجة
    const b = bottle.current;
    if (b) {
      b.position.y = .25 + kf(p, [[0, 0], [.2, .7], [.42, .85], [.74, .7], [.92, 0]]) + Math.sin(t * 1.1) * .03 * kf(p, [[0, 0], [.15, 1], [.85, 1], [.95, 0]]);
      b.rotation.y = kf(p, [[0, -.5], [.2, Math.PI * .6], [.42, Math.PI * 1.9], [.58, Math.PI * 2], [.74, Math.PI * 2.6], [1, Math.PI * 3.5]]) + t * .05;
      b.rotation.z = kf(p, [[0, 0], [.2, -.1], [.36, 0], [1, 0]]);
    }
    anim.current.cap = kf(p, [[.3, 0], [.42, 1], [.66, 1], [.8, 0]]);
    const sprayWin = kf(p, [[.43, 0], [.47, 1], [.6, 1], [.64, 0]]);
    anim.current.spray = sprayWin * (.55 + .45 * Math.max(0, Math.sin(t * 5)));
    boxFade.current = kf(p, [[0, 1], [.16, 0], [.82, 0], [.97, 1]]);
    ingr.current = kf(p, [[.56, 0], [.64, 1], [.8, 1], [.88, 0]]);
  });

  return (
    <group>
      <group ref={bottle}><Bottle anim={anim} /></group>
      <Ingredients amt={ingr} />
      <Box theme="green" position={[-1.55, .25, -1.5]} rotY={.32} fade={boxFade} />
      <Box theme="cream" position={[1.55, .25, -1.5]} rotY={-.32} fade={boxFade} />
      <Plinth />
    </group>
  );
}

function Plinth() {
  const tex = useMemo(() => { const t = marble("#0b2420"); t.repeat.set(1, .2); return t; }, []);
  const top = useMemo(() => marble("#173a31"), []);
  return (
    <group>
      <mesh position={[0, .12, 0]} castShadow receiveShadow material={[new THREE.MeshStandardMaterial({ map: tex, roughness: .25 }), new THREE.MeshStandardMaterial({ map: tex, roughness: .25 }), new THREE.MeshStandardMaterial({ map: top, roughness: .35, metalness: .1, envMapIntensity: .25 }), new THREE.MeshStandardMaterial({ color: "#061411" }), new THREE.MeshStandardMaterial({ map: tex, roughness: .25 }), new THREE.MeshStandardMaterial({ map: tex, roughness: .25 })]}>
        <boxGeometry args={[2.6, .24, 2.6]} />
      </mesh>
      {[[0, 1.3, 2.64, .03], [0, -1.3, 2.64, .03], [1.3, 0, .03, 2.64], [-1.3, 0, .03, 2.64]].map(([x, z, w, d], i) => <mesh key={i} position={[x, .245, z]}><boxGeometry args={[w, .015, d]} /><meshStandardMaterial color="#d8b36a" metalness={1} roughness={.2} /></mesh>)}
    </group>
  );
}

function Floor() {
  const map = useMemo(() => { const t = marble("#061814"); t.repeat.set(4, 4); return t; }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial map={map} roughness={.42} metalness={.25} envMapIntensity={.5} />
    </mesh>
  );
}

function Backdrop() {
  const t = useMemo(() => backdrop(), []);
  return <mesh position={[0, 5, -9]}><planeGeometry args={[34, 17]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>;
}

export default function StoryScene({ progress, side, compact, onReady }: { progress: MotionValue<number>; side: number; compact: boolean; onReady?: () => void }) {
  const low = compact || (typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 8) <= 4);
  return (
    <Canvas shadows dpr={[1, low ? 1.4 : 1.8]} camera={{ fov: 32, position: [0, 2.3, 11.5], near: .1, far: 80 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} onCreated={() => onReady?.()}>
      <color attach="background" args={["#06191a"]} />
      <fog attach="fog" args={["#06191a", 16, 36]} />
      <ambientLight intensity={.4} />
      <spotLight position={[4, 8, 5]} angle={.4} penumbra={.8} intensity={600} color="#ffe2b0" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 3, 3]} intensity={70} color="#2fd3c0" />
      <pointLight position={[3, 2, -2]} intensity={60} color="#ffb766" />
      <pointLight position={[0, 1.2, 2.5]} intensity={25} color="#9ff5ea" />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#3b2c14"]} />
          <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 2, 1]} color="#fff4dc" />
          <Lightformer form="rect" intensity={2.2} position={[-5, 2, 1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={2.2} position={[5, 2, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffd79a" />
          <Lightformer form="ring" intensity={4} position={[0, 4, 5]} scale={2} color="#ffe9c2" />
          <Lightformer form="rect" intensity={.6} position={[0, -3, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#8a6a34" />
        </Environment>
        <Backdrop />
        <Rig progress={progress} side={side} compact={compact} />
        <Floor />
        <ContactShadows position={[0, .005, 0]} opacity={.55} scale={12} blur={2.4} far={4} />
        <Sparkles count={low ? 40 : 90} scale={[12, 6, 6]} position={[0, 3, -1]} size={2.2} speed={.25} opacity={.7} color="#e6c98a" />
      </Suspense>
    </Canvas>
  );
}
