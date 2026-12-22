/** /projects/<slug>: the full story of one project. Content: src/lib/stories.ts. */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OwnerNote from "@/components/owner_note";
import PixelArt from "@/components/pixel_art";
import { PROJECTS } from "@/lib/projects";
import { STORIES } from "@/lib/stories";

// Every story is known at build time; anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => STORIES.map(({ slug }) => ({ slug }));

const find = (slug: string) => {
  const story = STORIES.find((s) => s.slug === slug);
  const project = PROJECTS.find((p) => p.slug === slug);
  return story && project ? { story, project } : null;
};

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const found = find((await params).slug);
  return found
    ? { title: `${found.project.title} — Temuulen Wang`, description: found.story.intro }
    : {};
}

export default async function StoryPage({ params }: PageProps<"/projects/[slug]">) {
  const found = find((await params).slug);
  if (!found) notFound();
  const { story, project } = found;

  return (
    <main className="page">
      <article className="story">
        <Link href="/projects" className="story-back">All projects</Link>
        <h1 className="page-title">{project.title}</h1>
        <p className="page-lede">{story.intro}</p>

        <div className="story-art">
          <PixelArt name={project.art} />
        </div>

        {(story.action || project.repoUrl) && (
          <div className="story-actions">
            {story.action && (
              <Link href={story.action.href} className="btn btn-main btn-lg">{story.action.label}</Link>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">See the code</a>
            )}
          </div>
        )}

        {story.parts.map(({ heading, text, todo }) =>
          text || process.env.NODE_ENV === "development" ? (
            <section key={heading} className="story-row">
              <h2>{heading}</h2>
              <div>
                {text && <p>{text}</p>}
                {todo && <OwnerNote>{todo}</OwnerNote>}
              </div>
            </section>
          ) : null,
        )}

        <section className="story-row">
          <h2>Built with</h2>
          <ul className="skills">
            {project.skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
        </section>
      </article>
    </main>
  );
}
