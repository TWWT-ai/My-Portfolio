"use client";

/**
 * Home page hero.
 *
 *  - A one-off splash intro (accent blocks splitting top/bottom). Plays once
 *    per visit; a click skips it.
 *  - Headline, a main button into the Lab, and the resume download.
 *  - The portrait: the penguin by default, with the real avatar revealed inside
 *    a soft circle that follows the cursor. On touch, a tap swaps the two.
 *  - A strip of section links from `src/lib/sections.ts`, the same array the
 *    menu uses.
 *
 * Why it is a Client Component: the spotlight needs live pointer coordinates.
 *
 * SPOTLIGHT COST. The mask is a CSS radial-gradient whose centre is two custom
 * properties, so each frame is two setProperty calls. An earlier version drew
 * the mask to a canvas and called toDataURL() every frame, which took 9.35ms a
 * time. The loop also PARKS once the circle has caught up with a still cursor.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RESUME_PATH } from "@/lib/resume_request";
import { SECTIONS } from "@/lib/sections";

/** The portrait's real width: half the page minus gaps, and never over 574px. */
const HERO_IMAGE_SIZES =
  "(min-width: 1280px) 574px, (min-width: 768px) calc(49vw - 50px), 340px";

/**
 * Above the default 75 because both images are PIXEL ART, and lossy codecs
 * throw away hard edges first. Must also be listed in `images.qualities` in
 * next.config.ts.
 */
const HERO_IMAGE_QUALITY = 92;

/** 0–1: how quickly the spotlight catches up to the cursor. Lower = smoother. */
const SPOTLIGHT_EASING = 0.1;

/**
 * The intro plays once per visit, remembered in sessionStorage. Home can be
 * reached two ways, and each needs its own check:
 *
 *  - Full page load: the script below runs while the HTML is parsed, before
 *    paint, and hides the splash the server sent.
 *  - Link from another page: React builds the hero in the browser, where script
 *    tags never run, so shouldPlayIntro() decides instead.
 */
const SKIP_INTRO_IF_SEEN =
  "try{if(sessionStorage.introSeen)document.currentScript.previousElementSibling.style.display='none';sessionStorage.introSeen=1}catch(e){}";

function shouldPlayIntro() {
  if (typeof window === "undefined") return true;
  // Hydrating a full page load: the script has already dealt with the splash,
  // and the first render has to match the server's HTML.
  if (document.querySelector(".splash")) return true;
  try {
    return !sessionStorage.introSeen;
  } catch {
    return false;
  }
}

export default function Hero() {
  const revealRef = useRef<HTMLDivElement>(null);
  const [intro, setIntro] = useState(shouldPlayIntro);

  useEffect(() => {
    try {
      sessionStorage.introSeen = 1;
    } catch {}
  }, []);

  useEffect(() => {
    const revealLayer = revealRef.current;
    if (!revealLayer) return;

    // Touch and reduced-motion visitors get the tap-to-swap version instead.
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reducedMotion) return;

    revealLayer.classList.add("spotlight-on");

    const box = { left: 0, top: 0 };
    let needsMeasure = true;
    const markStale = () => { needsMeasure = true; };
    window.addEventListener("resize", markStale);
    window.addEventListener("scroll", markStale, { passive: true });

    // Start off-screen so nothing is revealed until the cursor actually moves.
    const target = { x: -9999, y: -9999 };
    const eased = { x: -9999, y: -9999 };
    let pointer = { x: -9999, y: -9999 };

    let frameId = 0;
    let running = false;

    const start = () => {
      if (running) return;
      running = true;
      frameId = requestAnimationFrame(loop);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      start();
    };
    window.addEventListener("mousemove", onMouseMove);

    function loop() {
      // READ FIRST, WRITE AFTER. Layout reads are batched to the top of the
      // frame and only happen when something invalidated them; doing this
      // inside the scroll handler instead is what "Forced reflow" in a
      // Lighthouse trace means.
      if (needsMeasure) {
        const rect = revealLayer!.getBoundingClientRect();
        box.left = rect.left;
        box.top = rect.top;
        needsMeasure = false;
      }

      target.x = pointer.x - box.left;
      target.y = pointer.y - box.top;

      // First movement: appear at the cursor, not glide in from off-screen.
      if (eased.x === -9999 && pointer.x !== -9999) {
        eased.x = target.x;
        eased.y = target.y;
      }

      eased.x += (target.x - eased.x) * SPOTLIGHT_EASING;
      eased.y += (target.y - eased.y) * SPOTLIGHT_EASING;

      revealLayer!.style.setProperty("--spot-x", `${eased.x.toFixed(1)}px`);
      revealLayer!.style.setProperty("--spot-y", `${eased.y.toFixed(1)}px`);

      // PARK THE LOOP once the spotlight has caught up with a stationary
      // cursor. A rAF that never stops keeps the compositor and the CPU awake
      // for as long as the tab is open, which on a laptop is measurable
      // battery for zero visible change. Any mousemove restarts it.
      if (Math.abs(target.x - eased.x) < 0.3 && Math.abs(target.y - eased.y) < 0.3) {
        running = false;
        return;
      }
      frameId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frameId);
      running = false;
      window.removeEventListener("resize", markStale);
      window.removeEventListener("scroll", markStale);
      window.removeEventListener("mousemove", onMouseMove);
      revealLayer.classList.remove("spotlight-on");
    };
  }, []);

  return (
    <>
      {intro && (
        <>
          <div
            className="splash"
            aria-hidden="true"
            onClick={() => setIntro(false)}
            suppressHydrationWarning
          >
            {["top", "bottom"].map((side) => (
              <div key={side} className={`splash-row splash-row-${side}`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="splash-box" />
                ))}
              </div>
            ))}
          </div>
          {/* Inert in the browser, where React would warn that it cannot run. */}
          <script
            type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: SKIP_INTRO_IF_SEEN }}
          />
        </>
      )}

      <section className="hero">
        <div className="hero-main">
          <div className="hero-left">
            <h1 className="hero-headline">
              {"I build software that sees and moves".split(" ").map((word, i) => (
                <span
                  key={word}
                  className="word-reveal"
                  style={{ animationDelay: `${1 + i * 0.05}s`, marginRight: 0 }}
                >
                  {word}&nbsp;
                </span>
              ))}
            </h1>

            <p className="hero-sub">
              I&apos;m Temuulen Wang, a Computer Science student at Manchester
              working on computer vision, robotics and AI.
            </p>

            <div className="hero-actions cta-animate">
              <Link href="/lab" className="btn btn-main btn-lg hero-try">
                Try my gesture AI
              </Link>

              {/* A plain <a download>, so it works with middle-click and
                  without JavaScript. At rest it reads "Get my resume"; on hover
                  the white label closes and uncovers "Download". The sizer is
                  an invisible copy that keeps the button's width fixed while
                  the label shrinks. */}
              <a href={RESUME_PATH} download className="cta-btn cta-quiet">
                <span className="cta-sizer" aria-hidden="true">
                  Get my resume
                </span>
                <span className="cta-reveal" aria-hidden="true">
                  Download
                  <DownloadArrow />
                </span>
                <span className="cta-label">
                  <span className="cta-label-text">Get my resume</span>
                </span>
              </a>
            </div>
          </div>

          {/* next/image rather than CSS backgrounds: smaller files, and the
              browser finds them before the CSS has loaded. The penguin goes
              first, because it is what visitors see first. */}
          <div
            className="hero-media"
            onClick={() => {
              const layer = revealRef.current;
              if (!layer?.classList.contains("spotlight-on")) {
                layer?.classList.toggle("is-shown");
              }
            }}
          >
            <div className="hero-wave">
              <div className="hero-layer">
                <Image
                  src="/penguin-cut.png"
                  alt="Pixel art of a character in a penguin hat"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  quality={HERO_IMAGE_QUALITY}
                  sizes={HERO_IMAGE_SIZES}
                  className="hero-img"
                />
              </div>
              <div className="hero-layer hero-reveal-img" ref={revealRef}>
                <Image
                  src="/avatar-cut.png"
                  alt="Pixel-art portrait of Temuulen Wang"
                  fill
                  loading="eager"
                  fetchPriority="low"
                  quality={HERO_IMAGE_QUALITY}
                  sizes={HERO_IMAGE_SIZES}
                  className="hero-img"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="hero-strip">
          <nav aria-label="Site sections">
            {SECTIONS.map((section) => (
              <Link key={section.href} href={section.href} className="strip-link">
                <span className="strip-title">{section.title}</span>
                <span className="strip-desc">{section.description}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}

/**
 * The downward arrow revealed under the resume CTA on hover.
 *
 * The shaft is a touch longer than usual so it cannot be read as a chevron.
 */
function DownloadArrow() {
  return (
    <svg
      className="cta-arrow"
      width={18}
      height={18}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 3V13M9 13L4.5 8.5M9 13L13.5 8.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
