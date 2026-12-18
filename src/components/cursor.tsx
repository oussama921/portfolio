"use client";

import { useEffect, useRef } from "react";

// A ring that trails the pointer and swells over links and buttons. Mouse only.
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;

    let x = -100, y = -100, cx = x, cy = y, scale = 1, targetScale = 1;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const interactive = (e.target as Element | null)?.closest("a, button, summary");
      targetScale = interactive ? 2.6 : 1;
      el.style.opacity = "1";
    };
    const onLeave = () => (el.style.opacity = "0");
    const tick = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      scale += (targetScale - scale) * 0.15;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-50 size-8 rounded-full border border-white opacity-0 mix-blend-difference transition-opacity duration-300"
    />
  );
}
