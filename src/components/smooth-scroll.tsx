"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

// Inertial scrolling for wheel and trackpad. Touch keeps native scrolling.
// Anchor links go through Lenis too, which honours each section's scroll-margin.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.085 });
    return () => lenis.destroy();
  }, []);
  return null;
}
