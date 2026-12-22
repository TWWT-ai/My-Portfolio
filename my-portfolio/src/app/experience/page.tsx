/** /experience: work first, then hackathons. Server Component, no database. */

import Link from "next/link";
import PixelArt from "@/components/pixel_art";
import { FloatingSprites } from "@/components/pixel_sprites";
import { experienceByNewest } from "@/lib/experience";
import { HACKATHONS } from "@/lib/hackathons";

export const metadata = {
  title: "Experience — Temuulen Wang",
  description: "Where I've worked, and the hackathons I've built things at.",
};

export default function ExperiencePage() {
  return (
    <main className="page">
      <FloatingSprites set="experience" />

      <div className="page-head">
        <span className="page-eyebrow">04 — Experience</span>
        <h1 className="page-title">Experience</h1>
        <p className="page-lede">Where I&apos;ve worked, most recent first.</p>
      </div>

      <div className="jobs">
        {experienceByNewest().map((job) => (
          <article key={job.slug} className="job">
            <div>
              <h2>{job.title}</h2>
              <p>{job.tagline}</p>
              <p>{job.period}</p>
            </div>
            <div className="job-body">
              <p>
                {job.summary}
                {job.storyHref && <>{" "}<Link href={job.storyHref}>Read the story</Link></>}
              </p>
              <ul className="skills" aria-label="Skills used">
                {job.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <h2 className="section-title">Hackathons</h2>
      <ul className="pcards">
        {HACKATHONS.map((h) => {
          const external = h.href.startsWith("http");
          return (
            <li key={h.title} className="pcard">
              <PixelArt name={h.art} />
              <div className="pcard-text">
                <div className="pcard-tags"><span className="tag tag-soft">Team</span></div>
                <h3>{h.title}</h3>
                <p>{h.event}, {h.date}</p>
                <p>{h.summary}</p>
                <p>My part: {h.myPart}</p>
                <Link
                  href={h.href}
                  className="pcard-action"
                  aria-label={`${h.title}: ${external ? "see the code" : "read the story"}`}
                  {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {external ? "See the code" : "Read the story"}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
