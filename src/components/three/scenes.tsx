"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";

// three.js is client-only and heavy: load each scene in its own chunk, after hydration.
const PortraitCloud = dynamic(() => import("./portrait-cloud"), { ssr: false });
const Orb = dynamic(() => import("./orb"), { ssr: false });

/**
 * Shows the flat portrait (children) until the WebGL point cloud has its texture,
 * then cross-fades to the cloud. Without WebGL or with reduced motion the photo stays.
 */
export function HeroPortrait({ src, children }: { src: string; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  return (
    <>
      <div
        className={`absolute inset-0 transition-opacity duration-[1.6s] ${ready ? "opacity-0" : ""}`}
      >
        {children}
      </div>
      <PortraitCloud src={src} onReady={() => setReady(true)} />
    </>
  );
}

export function ContactOrb() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <Orb />
    </div>
  );
}
