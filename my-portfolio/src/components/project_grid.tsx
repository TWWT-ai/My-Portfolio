"use client";

/**
 * The filterable cards on /projects.
 *
 * Pointing at (or tabbing to) a card repaints the whole page in its theme. The
 * whole card is one click target: it opens the project's story if there is one,
 * and otherwise unfolds in place.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import PixelArt from "@/components/pixel_art";
import { paintPage } from "@/lib/page_theme";
import { CATEGORIES, type Category, type Project } from "@/lib/projects";

const FILTERS = ["All", ...CATEGORIES] as const;

export default function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  // Leaving mid-hover must not leave the next page wearing this theme.
  useEffect(() => () => paintPage(null), []);

  const matching = (f: "All" | Category) =>
    f === "All" ? projects : projects.filter((p) => p.category === f);

  return (
    <>
      <div className="chips" role="group" aria-label="Filter projects by topic">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className="chip"
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {f} {matching(f).length}
          </button>
        ))}
      </div>

      <ul className="pcards">
        {matching(filter).map((p) => {
          const open = openSlug === p.slug;
          return (
            <li
              key={p.slug}
              className="pcard"
              onPointerEnter={(e) => e.pointerType === "mouse" && paintPage(p.theme)}
              onPointerLeave={() => paintPage(null)}
              onFocus={(e) => e.target.matches(":focus-visible") && paintPage(p.theme)}
              onBlur={() => paintPage(null)}
            >
              <PixelArt name={p.art} />
              <div className="pcard-text">
                {(p.tryHref || p.team) && (
                  <div className="pcard-tags">
                    {p.tryHref && <span className="tag">Try it</span>}
                    {p.team && <span className="tag tag-soft">Team</span>}
                  </div>
                )}
                <h2>{p.title}</h2>
                <p>{p.tagline}</p>

                {open && (
                  <div id={`more-${p.slug}`}>
                    <p>{p.readmeExcerpt}</p>
                    <ul className="skills" aria-label="Skills used">
                      {p.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                    {(p.repoUrl || p.liveUrl) && (
                      <div className="pcard-links">
                        {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">Code</a>}
                        {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>}
                      </div>
                    )}
                  </div>
                )}

                {p.storyHref ? (
                  <Link href={p.storyHref} className="pcard-action" aria-label={`${p.title}: ${p.storyHref.startsWith("/lab") ? "open the playground" : "read the story"}`}>
                    {p.storyHref.startsWith("/lab") ? "Open the playground" : "Read the story"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="pcard-action"
                    aria-expanded={open}
                    aria-controls={open ? `more-${p.slug}` : undefined}
                    aria-label={`${open ? "Show less" : "Show more"} about ${p.title}`}
                    onClick={() => setOpenSlug(open ? null : p.slug)}
                  >
                    {open ? "Show less" : "Show more"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
