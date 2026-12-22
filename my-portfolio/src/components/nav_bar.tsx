"use client";

/**
 * Global navigation, mounted once in `src/app/layout.tsx` so it appears on
 * every route. Two fixed pieces:
 *  - top-left  : the "TW" logo mark, which links home.
 *  - top-right : a round button that slides down a dark glass menu panel.
 *
 * The panel holds a mini terminal with a guide of commands
 * (components/terminal.tsx). Below 900px it also lists the pages, from
 * `src/lib/sections.ts`; from 900px up the header already shows them.
 *
 * Also renders the inline "redirecting header" — the section links laid
 * out horizontally, centred between the logo and the burger, on screens wide
 * enough to hold them (>=900px). Below that the panel is the only
 * navigation, since the inline links plus a logo will not fit a phone.
 * The current route is marked with aria-current and an accent underline.
 *
 * Client Component: it owns the open/closed state of the panel, and reads the
 * active pathname.
 * The panel closes on link click, on Escape, and when a command opens a page.
 */

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/sections";

const Terminal = dynamic(() => import("@/components/terminal"), {
  ssr: false,
  loading: () => <div className="term-loading" />,
});

export default function NavBar() {
  const [open, setOpen] = useState(false);
  /** The terminal is loaded on first open, then kept so its history survives. */
  const [everOpened, setEverOpened] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Escape closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {/* Solid strip behind the fixed header, so long pages scroll under it
          instead of through the links. Reads --page-bg, so it follows themes. */}
      <div className="header-bar" aria-hidden="true" />

      <div className="logo-wrapper">
        {/* ACCESSIBILITY — label-content-name-mismatch.
            The accessible name was "Temuulen Wang — home" while the visible
            text is "TW" on phones, because .logo-text is display:none below
            768px. A name that does not contain the visible label breaks voice
            control: a user looking at "TW" and saying "click TW" would not
            match anything. The name now contains BOTH strings, so it holds on
            either side of the breakpoint. */}
        <Link href="/" className="logo-link" aria-label="TW Temuulen Wang, home">
          <span className="logo-mark">TW</span>{" "}
          <span className="logo-text">Temuulen Wang</span>
        </Link>
      </div>

      {/* Inline redirecting header — desktop only. */}
      <nav className="header-nav" aria-label="Pages">
        {SECTIONS.map((section) => {
          const active =
            pathname === section.href || pathname.startsWith(`${section.href}/`);
          return (
            <Link
              key={section.href}
              href={section.href}
              className={`header-link${active ? " active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {section.title}
            </Link>
          );
        })}
      </nav>

      <div className="burger-wrapper">
        <button
          ref={buttonRef}
          type="button"
          className={`burger-btn${open ? " open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu and mini terminal"}
          aria-expanded={open}
          aria-controls="menu-panel"
          onClick={() => {
            setOpen((v) => !v);
            setEverOpened(true);
          }}
        >
          <span className="burger-prompt" aria-hidden="true">&gt;_</span>
          <span className="bar" />
          <span className="bar" />
        </button>
      </div>

      {/* inert: while closed it is only parked off-screen, so without this the
          Tab key would still walk through it. */}
      <div id="menu-panel" className={`menu-panel${open ? " open" : ""}`} inert={!open}>
        <nav aria-label="Main menu">
          {SECTIONS.map((section) => (
            <Link key={section.href} href={section.href} onClick={() => setOpen(false)}>
              {section.title}
            </Link>
          ))}
        </nav>

        <p className="term-title">Ask my site</p>
        {everOpened && <Terminal open={open} onClose={() => setOpen(false)} />}
      </div>
    </>
  );
}
