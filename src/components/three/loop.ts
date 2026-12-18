import * as THREE from "three";

export const ACCENT = new THREE.Color("#ff4f82");

/**
 * Shared WebGL plumbing for the page's scenes: a transparent renderer sized to
 * its container, a render loop that only runs while the container is on screen,
 * and full disposal on unmount.
 */
export function mountScene(
  container: HTMLElement,
  setup: (ctx: {
    renderer: THREE.WebGLRenderer;
    width: number;
    height: number;
  }) => {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    frame: (time: number, delta: number) => void;
    resize?: (width: number, height: number) => void;
    dispose?: () => void;
  },
): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  container.appendChild(renderer.domElement);

  let { clientWidth: width, clientHeight: height } = container;
  renderer.setSize(width, height, false);
  const { scene, camera, frame, resize, dispose } = setup({ renderer, width, height });

  const onResize = () => {
    width = container.clientWidth;
    height = container.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    resize?.(width, height);
  };
  onResize();
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);

  // Only spend GPU time while the scene is visible.
  let visible = false;
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    frame(now / 1000, delta);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !visible) {
      visible = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!entry.isIntersecting && visible) {
      visible = false;
      cancelAnimationFrame(raf);
    }
  });
  visibility.observe(container);

  return () => {
    cancelAnimationFrame(raf);
    visibility.disconnect();
    resizeObserver.disconnect();
    dispose?.();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(material) ? material : material ? [material] : []).forEach((m) => m.dispose());
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}

/** Pointer position in normalized device coords (-1..1), eased toward the real pointer. */
export function trackPointer() {
  const target = new THREE.Vector2();
  const current = new THREE.Vector2();
  const onMove = (e: PointerEvent) => {
    target.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return {
    current,
    target,
    update(delta: number, speed = 4) {
      current.lerp(target, 1 - Math.exp(-speed * delta));
    },
    dispose() {
      window.removeEventListener("pointermove", onMove);
    },
  };
}
