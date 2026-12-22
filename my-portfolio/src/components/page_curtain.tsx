"use client";

/**
 * Page curtain — the site's page transition.
 *
 * A pixel-art penguin runs along the bottom of the screen pulling a rope, and
 * the next page is revealed behind her like a curtain. Forward in the nav
 * order (Home → About → Projects → Experience → Contact) she runs left to
 * right; going back, right to left. Styles are at the end of globals.css.
 *
 * How it works: one click listener on window, in the capture phase, so it
 * sees a click before <Link> does. For a plain left-click on a link between
 * two of the five main pages, it calls preventDefault() — <Link> then skips
 * its own navigation — and runs router.push() inside
 * document.startViewTransition() instead. The transition's update callback
 * resolves once usePathname() reports the new route, i.e. once React has
 * committed the new page, so the browser snapshots the right state.
 *
 * A click while she is still running ends the run at once and is passed on, so
 * the transition never makes anyone wait. The browser aims such a click at the
 * animation instead of the page, so it is repeated on whatever is under the
 * cursor once the animation is gone.
 *
 * Every other click is left alone: external links, new-tab clicks
 * (modifier keys, target=_blank), downloads, same-page links, browsers
 * without the View Transitions API, and visitors who prefer reduced motion
 * all get Next's normal navigation. Browser back/forward is never animated.
 */

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { SECTIONS } from "@/lib/sections";

const ORDER = ["/", ...SECTIONS.map((s) => s.href)];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const runRight = useRef<HTMLImageElement>(null);
  const runLeft = useRef<HTMLImageElement>(null);
  const rope = useRef<HTMLDivElement>(null);
  const arrived = useRef<(() => void) | null>(null);

  // The new page has been committed: let the view transition snapshot it.
  useLayoutEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  useEffect(() => {
    let running: Promise<void> | undefined;
    let current: ViewTransition | undefined;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (running) {
        current?.skipTransition();
        if (e.detail === 0) return; // from the keyboard: it has the right target
        e.preventDefault();
        e.stopPropagation();
        const { clientX, clientY } = e;
        running.then(() => {
          const under = document.elementFromPoint(clientX, clientY);
          under?.closest<HTMLElement>("a[href], button")?.click();
        });
        return;
      }
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;

      const url = new URL(link.href, location.href);
      const from = ORDER.indexOf(location.pathname);
      const to = ORDER.indexOf(url.pathname);
      if (url.origin !== location.origin || from < 0 || to < 0 || from === to) return;
      if (!document.startViewTransition) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      e.preventDefault();
      running = run(url.pathname + url.search + url.hash, to > from).finally(() => {
        running = undefined;
      });
    };

    async function run(href: string, forward: boolean) {
      const runner = forward ? runRight.current : runLeft.current;
      const line = rope.current;
      if (!runner || !line) return router.push(href);

      // The GIF must be decoded before the transition starts, or the first
      // frames of the run show an empty box.
      await Promise.race([runner.decode().catch(() => {}), wait(1500)]);

      const html = document.documentElement;
      html.dataset.curtain = forward ? "fwd" : "back";

      const transition = (current = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            arrived.current = resolve;
            setTimeout(resolve, 3500); // never hold the page frozen

            // Shown only in the new state, so the GIF animates while she runs.
            runner.style.display = line.style.display = "block";
            html.style.setProperty("--runner-y", `${runner.getBoundingClientRect().top}px`);
            runner.style.viewTransitionName = "curtain-runner";
            line.style.viewTransitionName = "curtain-rope";

            router.push(href);
          }),
      ));

      // If the browser skips or aborts the transition, the navigation still
      // happens; only the animation is lost. Don't report it as an error.
      transition.ready.catch(() => {});
      await transition.finished.catch(() => {});
      runner.style.display = line.style.display = "none";
      runner.style.viewTransitionName = line.style.viewTransitionName = "";
      delete html.dataset.curtain;
    }

    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <>
      {/* Plain <img>: these are tiny looping GIFs that next/image would turn
          into a still frame. Both load with the page so a run never waits. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={runRight} className="curtain-runner" src="/transition/run-right-40x56.gif" width={80} height={112} alt="" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={runLeft} className="curtain-runner" src="/transition/run-left-40x56.gif" width={80} height={112} alt="" aria-hidden="true" />
      <div ref={rope} className="curtain-rope" aria-hidden="true" />
    </>
  );
}
