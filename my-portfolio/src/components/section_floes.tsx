"use client";

/**
 * The section links along the bottom of the home page, as pieces of ice
 * floating on water. A pixel penguin hops to the one you point at, tab to or
 * tap, and it dips under her.
 *
 * Every floe has its own penguin and only the active one shows, so she always
 * floats and dips with the ice she is standing on. A hop is that penguin
 * animated in from wherever the last one was, even in mid-air. The floating is
 * CSS (globals.css, "Section floes"), so no script runs between hops.
 */

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/sections";

const HOP_HEIGHT = 62;
const HOP_FRAMES = 20;

type Point = { x: number; y: number };

function centre(el: Element): Point {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** An arc from `from` (relative to where she will stand) to standing still. */
function hopFrames(from: Point, tilt: number): Keyframe[] {
  return Array.from({ length: HOP_FRAMES + 1 }, (_, i) => {
    const t = i / HOP_FRAMES;
    const left = 1 - t * t * (3 - 2 * t);
    const lift = HOP_HEIGHT * 4 * t * (1 - t);
    return {
      translate: `${from.x * left}px ${from.y * (1 - t) - lift}px`,
      rotate: `${tilt * Math.sin(t * Math.PI * 2)}deg`,
    };
  });
}

export default function SectionFloes() {
  const [stand, setStand] = useState({ on: 0, facing: 1, hopMs: 0 });
  const navRef = useRef<HTMLElement>(null);
  const takeOff = useRef<Point | null>(null);

  const penguin = () => navRef.current?.querySelector("[data-on] .floe-penguin");

  function hopTo(index: number) {
    const current = penguin();
    if (index === stand.on || !current) return;
    takeOff.current = centre(current);
    setStand({
      on: index,
      facing: index > stand.on ? 1 : -1,
      hopMs: 420 + 70 * Math.abs(index - stand.on),
    });
  }

  useLayoutEffect(() => {
    const from = takeOff.current;
    const next = penguin();
    takeOff.current = null;
    if (!from || !next || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = centre(next);
    const hop = next.animate(
      hopFrames({ x: from.x - to.x, y: from.y - to.y }, 10 * stand.facing),
      { duration: stand.hopMs },
    );
    return () => hop.cancel();
  }, [stand]);

  return (
    <nav
      ref={navRef}
      className="floes"
      aria-label="Site sections"
      style={{ "--hop": `${stand.hopMs}ms`, "--facing": stand.facing } as React.CSSProperties}
    >
      {SECTIONS.map((section, i) => (
        <Link
          key={section.href}
          href={section.href}
          className="strip-link"
          data-on={stand.on === i || undefined}
          onPointerEnter={() => hopTo(i)}
          onFocus={() => hopTo(i)}
        >
          <span className="floe">
            <span className="floe-penguin" aria-hidden="true" />
            <span className="strip-title">{section.title}</span>
            <span className="strip-desc">{section.description}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
