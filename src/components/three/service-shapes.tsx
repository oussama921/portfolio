"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ACCENT, mountScene, trackPointer } from "./loop";

const COUNT = 5200;
const MORPH_SECONDS = 1.5;

type Generator = (i: number, out: THREE.Vector3) => void;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

// One point cloud per service, in the order the services are listed.
const shapes: Generator[] = [
  // Frontend: three browser windows floating in depth.
  (i, out) => {
    const k = i % 3;
    const ox = (k - 1) * 0.35, oy = (1 - k) * 0.3, oz = (k - 1) * 0.6;
    const w = 1.7, h = 1.15;
    const r = Math.random();
    if (r < 0.45) {
      // Outline
      const p = Math.random() * 2 * (w + h);
      const x = p < w ? p : p < w + h ? w : p < 2 * w + h ? 2 * w + h - p : 0;
      const y = p < w ? 0 : p < w + h ? p - w : p < 2 * w + h ? h : 2 * (w + h) - p;
      out.set(x - w / 2, y - h / 2, 0);
    } else if (r < 0.6) {
      // Title bar
      out.set(rand(-w / 2, w / 2), h / 2 - 0.16, 0);
    } else {
      // Content lines
      const line = Math.floor(rand(0, 5));
      out.set(rand(-w / 2 + 0.15, w / 2 - (line % 2 ? 0.6 : 0.15)), h / 2 - 0.38 - line * 0.17, 0);
    }
    out.x += ox;
    out.y += oy;
    out.z += oz;
  },
  // Backend: a stack of database discs.
  (i, out) => {
    const disc = i % 3;
    const cy = (1 - disc) * 0.62;
    const a = Math.random() * Math.PI * 2;
    if (Math.random() < 0.65) {
      out.set(Math.cos(a) * 0.9, cy + rand(-0.22, 0.22), Math.sin(a) * 0.9);
    } else {
      const rr = Math.sqrt(Math.random()) * 0.9;
      out.set(Math.cos(a) * rr, cy + 0.22, Math.sin(a) * rr);
    }
  },
  // Modernization: a double helix climbing upward.
  (i, out) => {
    const t = Math.random();
    const a = t * Math.PI * 6;
    const y = t * 2.6 - 1.3;
    if (Math.random() < 0.18) {
      const s = rand(-1, 1);
      out.set(Math.cos(a) * 0.6 * s, y, Math.sin(a) * 0.6 * s);
    } else {
      const phase = i % 2 ? Math.PI : 0;
      out.set(Math.cos(a + phase) * 0.6, y, Math.sin(a + phase) * 0.6);
    }
  },
  // AI-first: a small neural network, nodes and the links between layers.
  (() => {
    const layers = [3, 5, 5, 2].map((n, l) =>
      Array.from({ length: n }, (_, j) =>
        new THREE.Vector3(l * 0.8 - 1.2, (j - (n - 1) / 2) * 0.48, Math.sin(j * 1.7 + l) * 0.35),
      ),
    );
    return (_i: number, out: THREE.Vector3) => {
      if (Math.random() < 0.45) {
        const layer = layers[Math.floor(Math.random() * layers.length)];
        const node = layer[Math.floor(Math.random() * layer.length)];
        out.set(node.x + rand(-0.06, 0.06), node.y + rand(-0.06, 0.06), node.z + rand(-0.06, 0.06));
      } else {
        const l = Math.floor(Math.random() * (layers.length - 1));
        const a = layers[l][Math.floor(Math.random() * layers[l].length)];
        const b = layers[l + 1][Math.floor(Math.random() * layers[l + 1].length)];
        out.lerpVectors(a, b, Math.random());
      }
    };
  })(),
  // SaaS: a 3×3×3 grid of tenant cubes, drawn as wireframes.
  (i, out) => {
    const c = i % 27;
    const cx = (c % 3) - 1, cy = (Math.floor(c / 3) % 3) - 1, cz = Math.floor(c / 9) - 1;
    const s = 0.22;
    const axis = Math.floor(Math.random() * 3);
    const e = [Math.random() < 0.5 ? -s : s, Math.random() < 0.5 ? -s : s];
    const t = rand(-s, s);
    const v = axis === 0 ? [t, e[0], e[1]] : axis === 1 ? [e[0], t, e[1]] : [e[0], e[1], t];
    out.set(cx * 0.62 + v[0], cy * 0.62 + v[1], cz * 0.62 + v[2]);
  },
  // DevOps: the CI/CD infinity loop, as a twisted tube.
  (_i, out) => {
    const t = Math.random() * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const x = (1.45 * Math.cos(t)) / d;
    const y = (1.45 * Math.sin(t) * Math.cos(t)) / d;
    const a = Math.random() * Math.PI * 2;
    out.set(x, y + Math.cos(a) * 0.13, Math.sin(a) * 0.13 + Math.sin(t * 2) * 0.25);
  },
];

const vertexShader = /* glsl */ `
  uniform float uSize;
  attribute float aScale;
  attribute float aAccent;
  varying float vAccent;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale / -mv.z;
    vAccent = aAccent;
    vDepth = smoothstep(7.0, 4.0, -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  varying float vAccent;
  varying float vDepth;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.3, r) * mix(0.35, 0.95, vDepth);
    gl_FragColor = vec4(mix(uInk, uAccent, vAccent), alpha);
  }
`;

export default function ServiceShapes({ active }: { active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cleanup: () => void;
    try {
      cleanup = mountScene(container, ({ renderer }) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
        camera.position.z = 5.6;

        // Every shape's points, computed once.
        const v = new THREE.Vector3();
        const targets = shapes.map((gen) => {
          const arr = new Float32Array(COUNT * 3);
          for (let i = 0; i < COUNT; i++) {
            gen(i, v);
            v.toArray(arr, i * 3);
          }
          return arr;
        });

        const positions = Float32Array.from(targets[activeRef.current % shapes.length]);
        const from = Float32Array.from(positions);
        const delays = new Float32Array(COUNT);
        const scales = new Float32Array(COUNT);
        const accents = new Float32Array(COUNT);
        const swirl = new Float32Array(COUNT * 3);
        for (let i = 0; i < COUNT; i++) {
          delays[i] = Math.random() * 0.35;
          scales[i] = rand(0.6, 1.5);
          accents[i] = Math.random() < 0.16 ? 1 : 0;
          v.randomDirection().multiplyScalar(rand(0.3, 0.9)).toArray(swirl, i * 3);
        }

        const geometry = new THREE.BufferGeometry();
        const positionAttr = new THREE.BufferAttribute(positions, 3);
        positionAttr.setUsage(THREE.DynamicDrawUsage);
        geometry.setAttribute("position", positionAttr);
        geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
        geometry.setAttribute("aAccent", new THREE.BufferAttribute(accents, 1));

        const ink = () =>
          new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#161616");
        const uniforms = {
          uSize: { value: 0 },
          uInk: { value: ink() },
          uAccent: { value: ACCENT },
        };
        const scheme = window.matchMedia("(prefers-color-scheme: dark)");
        const onScheme = () => (uniforms.uInk.value = ink());
        scheme.addEventListener("change", onScheme);

        const points = new THREE.Points(
          geometry,
          new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false }),
        );
        const rig = new THREE.Group();
        rig.add(points);
        scene.add(rig);

        const pointer = trackPointer();
        let shown = activeRef.current % shapes.length;
        let morph = 1;
        let spin = 0;

        return {
          scene,
          camera,
          resize(_w, h) {
            uniforms.uSize.value = (h / 520) * 16 * renderer.getPixelRatio();
          },
          frame(time, delta) {
            pointer.update(delta, 3);
            const next = activeRef.current % shapes.length;
            if (next !== shown) {
              // Start the next morph from wherever the points are now.
              from.set(positions);
              shown = next;
              morph = 0;
            }

            if (morph < 1) {
              morph = still ? 1 : Math.min(morph + delta / MORPH_SECONDS, 1);
              const target = targets[shown];
              for (let i = 0; i < COUNT; i++) {
                const t = Math.min(Math.max((morph - delays[i]) / 0.65, 0), 1);
                const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
                const lift = Math.sin(Math.PI * e); // points bow outward mid-flight
                for (let j = 0; j < 3; j++) {
                  const k = i * 3 + j;
                  positions[k] = from[k] + (target[k] - from[k]) * e + swirl[k] * lift;
                }
              }
              positionAttr.needsUpdate = true;
              spin += delta * 2.2 * Math.sin(Math.PI * morph);
            }

            const t = still ? 0 : time;
            rig.rotation.y = t * 0.18 + spin + pointer.current.x * 0.5;
            rig.rotation.x = 0.18 - pointer.current.y * 0.3 + Math.sin(t * 0.5) * 0.05;
          },
          dispose() {
            pointer.dispose();
            scheme.removeEventListener("change", onScheme);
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
