// زجاجة VELMORA: زجاج سميك شفاف، سائل ملوّن، أنبوب سحب، وكرة ذهبية ترتفع لتكشف البخاخ
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { softDot } from "./textures";

export interface Anim { cap: number; spray: number; time: number }

const BODY_H = 1.3;
function lathe(pts: [number, number][], seg = 96) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); }

/** مقطع جانبي مستدير الحواف */
function roundedProfile(r: number, h: number, rb: number, rt: number, y0 = 0, steps = 10): [number, number][] {
  const p: [number, number][] = [[0, y0]];
  for (let i = 0; i <= steps; i++) { const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2); p.push([r - rb + Math.cos(a) * rb, y0 + rb + Math.sin(a) * rb]); }
  for (let i = 0; i <= steps; i++) { const a = (i / steps) * (Math.PI / 2); p.push([r - rt + Math.cos(a) * rt, y0 + h - rt + Math.sin(a) * rt]); }
  p.push([0, y0 + h]);
  return p;
}

export function Bottle({ liquid = "#1fb7c1", anim }: { liquid?: string; anim: React.MutableRefObject<Anim> }) {
  const cap = useRef<THREE.Group>(null);
  const geo = useMemo(() => ({
    glass: lathe(roundedProfile(1, BODY_H, .14, .1), 96),
    liquid: lathe(roundedProfile(.92, BODY_H * .8, .1, .02, .14), 64),
    tube: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, BODY_H + .05, 0), new THREE.Vector3(.05, .9, .1), new THREE.Vector3(.35, .45, .15), new THREE.Vector3(.5, .2, .1)]), 40, .018, 8),
  }), []);
  const col = useMemo(() => new THREE.Color(liquid), [liquid]);
  // سائل بعمق زجاجي: الأطراف أغمق والوسط مضيء
  const liquidMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6, transparent: true, opacity: .97, toneMapped: false });
    m.onBeforeCompile = sh => {
      sh.uniforms.uDeep = { value: col.clone().multiplyScalar(.16) };
      sh.uniforms.uBright = { value: col.clone().multiplyScalar(1.05) };
      sh.fragmentShader = "uniform vec3 uDeep; uniform vec3 uBright;\n" + sh.fragmentShader.replace("#include <tonemapping_fragment>", `
        float fr = clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
        float lum = dot(gl_FragColor.rgb, vec3(.299, .587, .114));
        vec3 base = mix(uDeep, uBright, pow(fr, 1.25));
        gl_FragColor.rgb = base + vec3(max(lum - .9, 0.) * .9);
        #include <tonemapping_fragment>`);
    };
    return m;
  }, [col]);

  useFrame(() => {
    const c = cap.current; if (!c) return;
    const k = anim.current.cap;
    c.position.y = BODY_H + .5 + k * .9;
    c.position.x = k * .55;
    c.rotation.z = -k * .5; c.rotation.y = k * Math.PI * 1.2;
  });

  return (
    <group>
      {/* الزجاج */}
      <mesh geometry={geo.glass} castShadow renderOrder={2}>
        <meshPhysicalMaterial transparent opacity={.1} roughness={.02} clearcoat={1} clearcoatRoughness={.03} color="#ffffff" envMapIntensity={2.6} specularIntensity={1} depthWrite={false} />
      </mesh>
      {/* السائل */}
      <mesh geometry={geo.liquid} scale={[1, 1, 1]}>
        <primitive object={liquidMat} attach="material" />
      </mesh>
      {/* أنبوب السحب */}
      <mesh geometry={geo.tube}><meshPhysicalMaterial color="#ffffff" transparent opacity={.45} roughness={.1} /></mesh>
      {/* الرقبة والبخاخ */}
      <mesh position={[0, BODY_H + .05, 0]}><cylinderGeometry args={[.24, .26, .1, 48]} /><meshStandardMaterial color="#d8d8d8" metalness={1} roughness={.18} /></mesh>
      <mesh position={[0, BODY_H + .16, 0]}><cylinderGeometry args={[.17, .19, .14, 48]} /><meshStandardMaterial color="#d6ac5c" metalness={1} roughness={.15} /></mesh>
      <mesh position={[0, BODY_H + .27, 0]}><cylinderGeometry args={[.13, .15, .12, 48]} /><meshStandardMaterial color="#e7c27a" metalness={1} roughness={.12} /></mesh>
      <mesh position={[.13, BODY_H + .28, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.025, .025, .03, 16]} /><meshStandardMaterial color="#111" /></mesh>
      {/* الكرة الذهبية */}
      <group ref={cap} position={[0, BODY_H + .5, 0]}>
        <mesh castShadow><sphereGeometry args={[.52, 96, 64]} /><meshStandardMaterial color="#f0c56e" metalness={1} roughness={.14} envMapIntensity={2.2} /></mesh>
        <mesh position={[0, -.47, 0]}><cylinderGeometry args={[.2, .2, .08, 48]} /><meshStandardMaterial color="#b8903f" metalness={1} roughness={.2} /></mesh>
      </group>
      <Spray anim={anim} origin={[.16, BODY_H + .28, 0]} color={liquid} />
    </group>
  );
}

const N = 1400;
/** رذاذ العطر — جسيمات تخرج من فوهة البخاخ */
function Spray({ anim, origin, color }: { anim: React.MutableRefObject<Anim>; origin: [number, number, number]; color: string }) {
  const pts = useRef<THREE.Points>(null);
  const st = useMemo(() => {
    const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N).fill(0), age = new Float32Array(N), size = new Float32Array(N);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aLife", new THREE.BufferAttribute(age, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    return { pos, vel, life, age, size, g, next: 0, acc: 0 };
  }, []);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: softDot() }, uColor: { value: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), .55) }, uScale: { value: 620 } },
    vertexShader: `attribute float aLife; attribute float aSize; varying float vA; uniform float uScale;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uScale / -mv.z; vA = aLife; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
      void main(){ vec4 t = texture2D(uMap, gl_PointCoord); float a = t.a * smoothstep(0.,.15,vA) * (1.-smoothstep(.45,1.,vA)) * .38; if(a<.003) discard; gl_FragColor = vec4(uColor, a); }`,
  }), [color]);

  useFrame((_, dt) => {
    dt = Math.min(dt, .05);
    const s = st, I = anim.current.spray;
    s.acc += I * dt * 1400;
    while (s.acc > 1) {
      s.acc -= 1; const i = s.next; s.next = (s.next + 1) % N;
      s.pos[i * 3] = origin[0]; s.pos[i * 3 + 1] = origin[1]; s.pos[i * 3 + 2] = origin[2];
      const sp = 2.2 + Math.random() * 1.8, a = (Math.random() - .5) * .5, b = (Math.random() - .5) * .5;
      s.vel[i * 3] = sp; s.vel[i * 3 + 1] = sp * (.08 + a); s.vel[i * 3 + 2] = sp * (.25 + b);
      s.life[i] = 1.1 + Math.random() * 1.0; s.age[i] = 0.0001; s.size[i] = .04 + Math.random() * .05;
    }
    for (let i = 0; i < N; i++) {
      if (s.age[i] <= 0) continue;
      const k = i * 3; const drag = Math.exp(-dt * 2.4);
      s.vel[k] *= drag; s.vel[k + 1] = s.vel[k + 1] * drag + dt * .12; s.vel[k + 2] *= drag;
      s.vel[k] += (Math.random() - .5) * dt * .6; s.vel[k + 2] += (Math.random() - .5) * dt * .6;
      s.pos[k] += s.vel[k] * dt; s.pos[k + 1] += s.vel[k + 1] * dt; s.pos[k + 2] += s.vel[k + 2] * dt;
      s.age[i] += dt / s.life[i]; s.size[i] += dt * .22;
      if (s.age[i] >= 1) s.age[i] = 0;
    }
    s.g.attributes.position.needsUpdate = true; s.g.attributes.aLife.needsUpdate = true; s.g.attributes.aSize.needsUpdate = true;
  });
  return <points ref={pts} geometry={st.g} material={mat} frustumCulled={false} />;
}
