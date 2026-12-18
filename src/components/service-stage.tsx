"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const ServiceShapes = dynamic(() => import("./three/service-shapes"), { ssr: false });

/**
 * The 3D sculpture beside the services list. From lg up, where it sits in the
 * sticky column, it follows whichever service row crosses the middle of the
 * screen and dims the others. On smaller screens it sits above the list and
 * cycles through the services on its own.
 */
export function ServiceStage({ titles }: { titles: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = ref.current?.closest("section")?.querySelector<HTMLElement>("[data-service-list]");
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-service-row]"));
    const wide = window.matchMedia("(min-width: 64rem)");
    let stop = () => {};

    const select = (index: number) => {
      setActive(index);
      rows.forEach((row, i) => row.toggleAttribute("data-active", i === index));
    };

    const setup = () => {
      stop();
      if (wide.matches) {
        list.setAttribute("data-follow", "");
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) select(rows.indexOf(entry.target as HTMLElement));
            }
          },
          { rootMargin: "-48% 0px -48% 0px" },
        );
        rows.forEach((row) => observer.observe(row));
        stop = () => {
          observer.disconnect();
          list.removeAttribute("data-follow");
        };
      } else {
        const timer = window.setInterval(() => {
          setActive((current) => (current + 1) % titles.length);
        }, 3200);
        stop = () => window.clearInterval(timer);
      }
    };

    setup();
    wide.addEventListener("change", setup);
    return () => {
      wide.removeEventListener("change", setup);
      stop();
    };
  }, [titles.length]);

  return (
    <div ref={ref} className="mt-10 lg:mt-8">
      <div className="relative aspect-[4/3] w-full lg:aspect-square lg:max-w-[min(34rem,calc(100svh-25rem))]">
        <ServiceShapes active={active} />
      </div>
      <p className="eyebrow mt-4 flex items-center gap-4 text-muted" aria-hidden>
        <span className="whitespace-nowrap text-accent tabular-nums">
          {String(active + 1).padStart(2, "0")} / {String(titles.length).padStart(2, "0")}
        </span>
        <span className="h-px w-10 bg-line" />
        <span key={active} className="animate-fade text-foreground [animation-duration:600ms]">
          {titles[active]}
        </span>
      </p>
    </div>
  );
}
