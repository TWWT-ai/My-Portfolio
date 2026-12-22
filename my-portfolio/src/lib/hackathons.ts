/** The Hackathons row on /experience, newest first. */

import type { ArtName } from "@/components/pixel_art";

export type Hackathon = {
  title: string;
  event: string;
  date: string;
  summary: string;
  art: ArtName;
  /** A story page here, or the public repo. */
  href: string;
  /** What YOU did. Shown after "My part:". */
  myPart: string;
};

export const HACKATHONS: Hackathon[] = [
  {
    title: "NIGHTSHIFT",
    event: "SpyHack",
    date: "Dec 2026",
    summary: "Plans security updates for fictional hospital gateways without cutting off care.",
    myPart: "our side challenge, an application that improves the intelligence process.",
    art: "network",
    href: "/projects/nightshift",
  },
  {
    title: "Viva",
    event: "GreatUniHack",
    date: "Nov 2026",
    summary: "Turns a lab manual and your own code into a 10 question quiz.",
    myPart: "designing the website and turning our ideas into something people could use.",
    art: "quiz",
    href: "https://github.com/Ibitayo-S/GUH-2026",
  },
  {
    title: "PQConnect",
    event: "IBM Datathon",
    date: "Oct 2026",
    summary: "Shows how much delay post-quantum security adds to a connection.",
    myPart: "front-end design.",
    art: "http",
    href: "https://github.com/Ibitayo-S/IBM-Datathon",
  },
];
