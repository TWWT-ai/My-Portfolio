/**
 * Single source of truth for the site's top-level sections.
 *
 * The home-page strip (components/hero.tsx), the header and burger menu
 * (components/nav_bar.tsx) and the page-transition order
 * (components/page_curtain.tsx) all map over this array, so they cannot drift
 * out of sync. Add or reorder a section here and it updates everywhere.
 */

export type Section = {
  /** Two-digit label rendered above the card title. */
  index: string;
  title: string;
  href: string;
  /** Short line under the title on the home page. Keep it to ~30 chars. */
  description: string;
};

export const SECTIONS: Section[] = [
  {
    index: "01",
    title: "About Me",
    href: "/about",
    description: "Who I am, on and off court",
  },
  {
    index: "02",
    title: "Projects",
    href: "/projects",
    description: "What I built and what broke",
  },
  {
    index: "03",
    title: "Lab",
    href: "/lab",
    description: "Demos you can use right here",
  },
  {
    index: "04",
    title: "Experience",
    href: "/experience",
    description: "Work and hackathons",
  },
  {
    index: "05",
    title: "Contact Me",
    href: "/contact",
    description: "Say hello",
  },
];
