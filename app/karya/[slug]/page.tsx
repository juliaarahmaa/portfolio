import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectCover } from "@/components/ProjectCover";
import { getProject, getProjects, getRelatedProjects } from "@/lib/content";

export const instant = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return { title: "Karya tidak ditemukan" };
  }

  return {
    title: project.title,
    alternates: { canonical: `/karya/${slug}` },
    description: project.summary,
    openGraph: {
      type: "article",
      url: `/karya/${slug}`,
      images: project.gallery[0]
        ? [{ url: project.gallery[0].src, alt: project.gallery[0].alt }]
        : ["/opengraph-image"],
      title: project.title,
      description: project.summary,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  const related = getRelatedProjects(project, 3);
  return (
    <main id="main" className="container story">
      <nav>
        <Link prefetch={false} href="/#karya">
          ← Semua karya
        </Link>
        <Link prefetch={false} href="/#kontak">
          Kontak Julia ↗
        </Link>
      </nav>
      <article>
        <header>
          <div>
            <small>
              {project.organization} · {project.period}
            </small>
            <h1>{project.title}</h1>
            <p>{project.summary}</p>
            <p>
              {project.role} · {project.tools.join(", ")}
            </p>
          </div>
          <ProjectCover project={project} large />
        </header>
        {project.gallery.length > 0 && (
          <section>
            <h2>Galeri</h2>
            <Gallery items={project.gallery} />
          </section>
        )}
        {(
          [
            ["Tanggung jawab", project.responsibilities],
            ["Proses", project.process],
            ["Hasil", project.results],
          ] as const
        ).map(([title, entries]) =>
          entries?.length ? (
            <section className="notes" key={title}>
              <h2>{title}</h2>
              <ul>
                {entries.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </article>
      {related.length > 0 && (
        <section>
          <h2>Karya lain</h2>
          <div className="prints">
            {related.map((item) => (
              <ProjectCard key={item.slug} project={item} />
            ))}
          </div>
        </section>
      )}
      <nav>
        <Link prefetch={false} href="/">
          Kamar Julia
        </Link>
        <Link prefetch={false} href="/#cv">
          CV Julia ↗
        </Link>
      </nav>
    </main>
  );
}
