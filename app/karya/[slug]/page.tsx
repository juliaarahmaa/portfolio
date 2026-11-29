import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Chip } from "@/components/Chip";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ProjectRow } from "@/components/ProjectCard";
import { ProjectCover } from "@/components/ProjectCover";
import { ScrollToTop } from "@/components/ScrollToTop";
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
    description: project.summary,
    openGraph: {
      type: "article",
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
    <>
      <ScrollToTop />
      <Navbar />
      <main id="main">
        <article className="hero-in mx-auto w-full max-w-[1320px] border-x border-rule px-6 py-10 sm:px-10 sm:py-14">
          <Link
            href="/#karya"
            className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
          >
            ← Kembali ke karya
          </Link>

          <header className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <div className="flex flex-wrap gap-2">
                {project.category.map((category) => (
                  <Chip key={category}>{category}</Chip>
                ))}
              </div>
              <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,5rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-ink">
                {project.title}
              </h1>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                {project.organization} / {project.role}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                {project.period}
              </p>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft">
                {project.summary}
              </p>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <div className="shadow-hard">
                <ProjectCover project={project} large />
              </div>
            </div>
          </header>

          <div className="mt-12 grid gap-10 md:grid-cols-12">
            <div className="space-y-10 md:col-span-7">
              <section>
                <h2 className="meta-label border-t-2 border-ink pt-3">Peran</h2>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-soft">
                  {project.responsibilities.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" className="text-purple-600">
                        +
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {project.process && project.process.length > 0 ? (
                <section>
                  <h2 className="meta-label border-t-2 border-ink pt-3">Proses</h2>
                  <ol className="mt-4 flex flex-wrap gap-2">
                    {project.process.map((step, index) => (
                      <li
                        key={step}
                        className="border-2 border-ink px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink"
                      >
                        <span className="mr-1 text-purple-600">{index + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {project.results.length > 0 ? (
                <section>
                  <h2 className="meta-label border-t-2 border-ink pt-3">Hasil</h2>
                  <ul className="mt-4 space-y-2">
                    {project.results.map((result) => (
                      <li
                        key={result}
                        className="border-2 border-ink bg-pink-200/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink"
                      >
                        {result}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section>
                <h2 className="meta-label border-t-2 border-ink pt-3">Galeri</h2>
                <ul className="mt-4 grid grid-cols-2 gap-3">
                  {[0, 1, 2, 3].map((slot) => (
                    <li
                      key={slot}
                      className="flex aspect-square items-center justify-center border-2 border-ink bg-lavender-300/20 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft"
                    >
                      [ISI] / Visual
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="md:col-span-4 md:col-start-9">
              <div className="border-2 border-ink bg-surface p-5 shadow-hard">
                <p className="meta-label border-b border-ink pb-2">Info karya</p>
                <dl className="mt-4 space-y-4">
                  <div>
                    <dt className="meta-label">Organisasi</dt>
                    <dd className="mt-1 font-display text-sm font-extrabold uppercase leading-tight text-ink">
                      {project.organization}
                    </dd>
                  </div>
                  <div>
                    <dt className="meta-label">Peran</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-ink-soft">{project.role}</dd>
                  </div>
                  <div>
                    <dt className="meta-label">Periode</dt>
                    <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                      {project.period}
                    </dd>
                  </div>
                  <div>
                    <dt className="meta-label">Tools</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">
                      {project.tools.map((tool) => (
                        <Chip key={tool}>{tool}</Chip>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

          {related.length > 0 ? (
            <section className="mt-16">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink">
                Karya lain
              </h2>
              <ol className="mt-6 border-t-2 border-ink">
                {related.map((item) => (
                  <li key={item.slug}>
                    <ProjectRow project={item} index={item.order} />
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>
      </main>
      <Footer />
    </>
  );
}
