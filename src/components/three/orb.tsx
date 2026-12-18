"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ACCENT, mountScene, trackPointer } from "./loop";

// Ashima Arts 3D simplex noise (MIT).
const noise = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vDisp;
  ${noise}

  float displace(vec3 p) {
    return snoise(p * 1.3 + uTime * 0.22) * (0.22 + uEnergy * 0.25)
         + snoise(p * 3.2 - uTime * 0.3) * 0.05;
  }

  void main() {
    vec3 n = normalize(position);
    float d = displace(n);
    vec3 p = n * (1.0 + d);

    // Normal from neighbouring displaced points, so lighting follows the waves.
    vec3 t = normalize(cross(n, abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 b = cross(n, t);
    float e = 0.01;
    vec3 n1 = normalize(n + t * e);
    vec3 n2 = normalize(n + b * e);
    vec3 p1 = n1 * (1.0 + displace(n1));
    vec3 p2 = n2 * (1.0 + displace(n2));
    vec3 dn = normalize(cross(p1 - p, p2 - p));

    vec4 world = modelMatrix * vec4(p, 1.0);
    vNormal = normalize(mat3(modelMatrix) * dn);
    vView = normalize(cameraPosition - world.xyz);
    vDisp = d;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uAccent;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vDisp;

  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), vView), 0.0), 2.2);
    vec3 light = normalize(vec3(-0.6, 0.8, 0.6));
    float diffuse = max(dot(vNormal, light), 0.0);
    float spec = pow(max(dot(reflect(-light, vNormal), vView), 0.0), 40.0);
    // Thin contour bands that slide over the surface.
    float bands = smoothstep(0.92, 1.0, sin(vDisp * 38.0 - uTime * 1.5) * 0.5 + 0.5);

    vec3 base = mix(vec3(0.05), uAccent * 0.28, diffuse);
    vec3 color = base + uAccent * fresnel * 1.3 + vec3(spec * 0.7) + uAccent * bands * 0.35;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function Orb() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cleanup: () => void;
    try {
      cleanup = mountScene(container, () => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
        camera.position.z = 7;

        const uniforms = {
          uTime: { value: 0 },
          uEnergy: { value: 0 },
          uAccent: { value: ACCENT },
        };
        const orb = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1, 64),
          new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
        );

        // Wireframe ring orbiting the orb, tilted so it reads in depth.
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.006, 8, 220),
          new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.55 }),
        );
        const ring2 = new THREE.Mesh(
          new THREE.TorusGeometry(2.15, 0.004, 8, 220),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }),
        );
        const rig = new THREE.Group();
        rig.add(orb, ring, ring2);
        scene.add(rig);

        const pointer = trackPointer();
        let lastScroll = window.scrollY;

        return {
          scene,
          camera,
          resize(w, h) {
            // Beside the headline on wide screens; above-right and smaller on phones.
            const aspect = w / Math.max(h, 1);
            if (aspect > 1.1) {
              rig.position.set(Math.min(aspect * 1.25, 3.4), 0.35, 0);
              rig.scale.setScalar(1.2);
            } else {
              rig.position.set(1.0, 1.05, 0);
              rig.scale.setScalar(0.62);
            }
          },
          frame(time, delta) {
            const t = still ? 0 : time;
            pointer.update(delta, 3);
            // Scroll speed excites the surface, then it settles.
            const velocity = Math.abs(window.scrollY - lastScroll) / Math.max(delta, 1e-3);
            lastScroll = window.scrollY;
            const energy = Math.min(velocity / 3000, 1);
            uniforms.uEnergy.value += (energy - uniforms.uEnergy.value) * (1 - Math.exp(-3 * delta));
            uniforms.uTime.value = t;

            const progress = 1 - container.getBoundingClientRect().top / window.innerHeight;
            orb.rotation.y = t * 0.15 + progress * 1.2;
            ring.rotation.set(1.2 + pointer.current.y * 0.3, t * 0.2, 0.35 + progress * 0.6);
            ring2.rotation.set(1.4 - pointer.current.y * 0.2, -t * 0.12, -0.5 - progress * 0.4);
            rig.rotation.y = pointer.current.x * 0.35;
            rig.rotation.x = -pointer.current.y * 0.2;
          },
          dispose() {
            pointer.dispose();
          },
        };
      });
    } catch {
      return;
    }
    return () => cleanup();
  }, []);

  return <div ref={ref} aria-hidden className="absolute inset-0" />;
}
