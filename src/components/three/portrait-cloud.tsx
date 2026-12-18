"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ACCENT, mountScene, trackPointer } from "./loop";

const GRID = 256; // points per side
const FOV = 35;
// Camera distance at which a plane 2 units tall exactly fills the viewport height.
const DISTANCE = 1 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const vertexShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uIntro;
  uniform float uScroll;
  uniform float uSize;
  uniform vec2 uMouse;
  attribute vec3 aRandom;
  varying float vLum;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    vec2 uv = position.xy * 0.5 + 0.5;
    float lum = smoothstep(0.03, 0.9, texture2D(uTex, uv).r);

    // Relief: brighter pixels (the lit face) come toward the camera.
    vec3 p = position;
    p.z = lum * 0.45;
    p.z += sin(uTime * 1.3 + p.y * 5.0 + aRandom.x * 6.2831) * 0.012 * lum;

    // Pointer pushes points aside and forward.
    vec2 away = p.xy - uMouse;
    float heat = smoothstep(0.38, 0.0, length(away));
    p.xy += normalize(away + 1e-5) * heat * 0.09;
    p.z += heat * 0.3 * (0.4 + aRandom.y);

    // Intro: points fly in from a scattered cloud, staggered per point.
    float t = clamp((uIntro - aRandom.z * 0.4) / 0.6, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 4.0);
    p = mix((aRandom - 0.5) * vec3(7.0, 7.0, 6.0), p, t);

    // Scrolling away blows the portrait apart toward the viewer.
    float s = uScroll * uScroll;
    p += (aRandom - 0.5) * vec3(3.0, 3.0, 2.0) * s;
    p.z += s * 2.2 * aRandom.y;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float edge = smoothstep(1.0, 0.55, length(position.xy));
    vAlpha = edge * smoothstep(0.02, 0.14, lum) * t * (1.0 - uScroll * 0.7);
    vLum = lum;
    vHeat = heat;
    gl_PointSize = uSize * (0.35 + lum) * (1.0 + heat * 0.8) / -mv.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uAccent;
  varying float vLum;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, r);
    vec3 color = mix(vec3(0.12 + vLum * 0.75), uAccent * 1.2, vHeat * 0.9);
    gl_FragColor = vec4(color, soft * vAlpha);
  }
`;

export default function PortraitCloud({
  src,
  onReady,
}: {
  src: string;
  onReady: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    // The flat portrait stays in place for reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: () => void;
    try {
      cleanup = mountScene(container, ({ renderer, height }) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
        camera.position.z = DISTANCE;

        const positions = new Float32Array(GRID * GRID * 3);
        const randoms = new Float32Array(GRID * GRID * 3);
        for (let y = 0; y < GRID; y++) {
          for (let x = 0; x < GRID; x++) {
            const i = (y * GRID + x) * 3;
            positions[i] = (x / (GRID - 1)) * 2 - 1;
            positions[i + 1] = (y / (GRID - 1)) * 2 - 1;
            randoms[i] = Math.random();
            randoms[i + 1] = Math.random();
            randoms[i + 2] = Math.random();
          }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));

        const uniforms = {
          uTex: { value: null as THREE.Texture | null },
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uScroll: { value: 0 },
          uSize: { value: 1 },
          uMouse: { value: new THREE.Vector2(9, 9) },
          uAccent: { value: ACCENT },
        };
        const sizeFor = (h: number) => (h / 900) * 4.5 * renderer.getPixelRatio() * DISTANCE;
        uniforms.uSize.value = sizeFor(height);

        const material = new THREE.ShaderMaterial({
          uniforms,
          vertexShader,
          fragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const group = new THREE.Group();
        group.add(new THREE.Points(geometry, material));
        scene.add(group);

        let loaded = false;
        const texture = new THREE.TextureLoader().load(src, () => {
          loaded = true;
          onReadyRef.current();
        });
        uniforms.uTex.value = texture;

        const pointer = trackPointer();
        pointer.target.set(9, 9);
        pointer.current.set(9, 9);
        let aspect = 1;

        return {
          scene,
          camera,
          resize(w, h) {
            aspect = w / Math.max(h, 1);
            uniforms.uSize.value = sizeFor(h);
          },
          frame(time, delta) {
            pointer.update(delta, 6);
            uniforms.uTime.value = time;
            if (loaded) uniforms.uIntro.value = Math.min(uniforms.uIntro.value + delta / 2.8, 1);
            uniforms.uScroll.value = THREE.MathUtils.clamp(window.scrollY / container.clientHeight, 0, 1);
            uniforms.uMouse.value.set(pointer.current.x * aspect, pointer.current.y);

            // Turn the relief toward the pointer so its depth reads, with a slow float.
            const px = THREE.MathUtils.clamp(pointer.current.x, -1, 1);
            const py = THREE.MathUtils.clamp(pointer.current.y, -1, 1);
            group.rotation.y = px * 0.4 + Math.sin(time * 0.35) * 0.06;
            group.rotation.x = -py * 0.22;
            group.position.y = Math.sin(time * 0.9) * 0.025;
          },
          dispose() {
            pointer.dispose();
            texture.dispose();
          },
        };
      });
    } catch {
      return; // No WebGL: keep the flat portrait.
    }
    return () => cleanup();
  }, [src]);

  return <div ref={ref} aria-hidden className="absolute inset-0" />;
}
