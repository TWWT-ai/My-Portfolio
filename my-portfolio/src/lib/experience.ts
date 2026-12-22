/**
 * Work entries for /experience. REAL CONTENT — taken from the CV in
 * public/resume/, so the two say the same thing to the same recruiter. Keep
 * the numbers when you edit; they are the whole point.
 *
 * Sorted on `createdAt` (the START date), newest first. `period` is display
 * only. `storyHref` adds a "Read the story" link.
 */

export type ExperienceKind = "work" | "education";

export type Experience = {
  slug: string;
  kind: ExperienceKind;
  /** Role, or qualification for education entries. */
  title: string;
  /** Employer, or institution. */
  tagline: string;
  /** Display-only, e.g. "2024 — Present". Sorting uses createdAt. */
  period: string;
  summary: string;
  skills: string[];
  /** ISO 8601 START date. Sort key — newest first. */
  createdAt: string;
  storyHref?: string;
};

export const EXPERIENCE: Experience[] = [
  {
    slug: "UCL-Hawkes-Institute-Assistant",
    kind: "work",
    title: "UCL Hawkes Institute Assistant",
    tagline: "UCL",
    period: "Jun 2026 — Aug 2026",
    summary:
      "Engineered a multi-task PyTorch model that classifies, detects and segments 10 hand gestures in a single forward pass, reaching 82.4% classification accuracy on a held-out-subject test set of 5,450 annotated samples. The detection half was YOLOv1 reimplemented end-to-end from scratch and fused with a U-Net head on a shared Darknet backbone: 82% detection accuracy and 0.62 mean box IoU at roughly 20% lower parameter cost than running three separate models. Then I deployed the network in a real-time front-end demo doing live webcam detection, classification and segmentation — which is what actually validated the single-pass architecture beyond the training pipeline.",
    skills: [
      "PyTorch",
      "Python",
      "YOLOv1",
      "U-Net",
      "Multi-task learning",
      "Computer vision",
    ],
    createdAt: "2026-06-01T00:00:00Z",
    storyHref: "/projects/rgb-d-gesture-recognition",
  },
  {
    slug: "mongol-new-resource",
    kind: "work",
    title: "Operations Intern",
    tagline: "Mongol New Resource Technology LLC",
    period: "May 2025 — Aug 2025",
    summary:
      "Designed an internal data integration system consolidating raw-material flows and supplier-to-client transactions across 4 departments, centralising records that had been scattered over departmental spreadsheets into a single authoritative source. Built a structured data program on top of it that improved cross-department coordination and cut the time staff spent locating operational records by around 30%. Led the implementation, structuring 200+ data records, which made reporting faster and reduced retrieval delays between the factories and their suppliers.",
    skills: [
      "Data modelling",
      "Process design",
      "Excel",
      "Stakeholder coordination",
    ],
    createdAt: "2025-05-01T00:00:00Z",
  },
  // {
  //   slug: "esm-teaching-assistant",
  //   kind: "work",
  //   title: "Teaching Assistant — Mathematics and Physics",
  //   tagline: "The English School of Mongolia",
  //   period: "Oct 2023 — May 2025",
  //   summary:
  //     "Delivered hands-on lab experiments and applied mathematics workshops for IB Middle Years and Diploma students, translating complex physics and maths concepts into lessons that landed. Alongside that I tutored 15+ students individually across Grades 9–12, raising their average exam score from 3 to 5 on the IB 7-point scale — a 67% improvement — over a six-week support period. Explaining something to a person who is stuck is still the fastest way I know to find out whether I understand it myself.",
  //   skills: ["Teaching", "Physics", "Mathematics", "IB curriculum"],
  //   createdAt: "2023-10-01T00:00:00Z",
  // },
];

/** Newest first. */
export const experienceByNewest = (): Experience[] =>
  [...EXPERIENCE].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
