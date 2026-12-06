import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ThemeToggle from "@/app/ThemeToggle";
import { projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return { title: `${project.title} · Razaq Khan`, description: project.oneLine };
}

const wrap = "max-w-[760px] mx-auto px-4 sm:px-6";
const chip = "text-xs px-2 py-0.5 rounded-md border border-(--h-line2) text-(--h-muted)";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <main className="home min-h-screen font-sans">
      <nav aria-label="Main" className={`${wrap} py-5 flex items-center justify-between gap-3`}>
        <Link href="/projects" className="text-[15px] no-underline text-(--h-muted) hover:text-(--h-ink)">
          <span aria-hidden="true">←</span> All projects
        </Link>
        <div className="flex items-center gap-5 text-[15px]">
          <Link href="/" className="no-underline text-(--h-muted) hover:text-(--h-ink)">Razaq Khan</Link>
          <ThemeToggle />
        </div>
      </nav>

      <article className={`${wrap} pt-6 pb-20`}>
        <header className="mb-10">
          <p className="m-0 font-mono text-[13px] text-(--h-muted)">{project.when}</p>
          <h1 className="mt-2 mb-0 text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] font-semibold">{project.title}</h1>
          <p className="mt-2 mb-0 text-[15px] text-(--h-accent)">{project.where}</p>
          <p className="mt-5 mb-0 text-lg leading-relaxed text-(--h-muted)">{project.oneLine}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <span key={t} className={chip}>{t}</span>
            ))}
          </div>
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-medium text-(--h-accent)">
              Code on GitHub <span aria-hidden="true">→</span>
            </a>
          )}
        </header>

        <div className="flex flex-col gap-8">
          {project.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="mt-0 mb-3 text-[22px] tracking-[-0.01em] font-semibold">{s.heading}</h2>
              {s.body.map((para) => (
                <p key={para} className="mt-0 mb-3 text-base sm:text-[17px] leading-relaxed text-(--h-ink)">
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-(--h-line)">
          <Link href="/projects" className="text-[15px] no-underline text-(--h-muted) hover:text-(--h-ink)">
            <span aria-hidden="true">←</span> All projects
          </Link>
        </div>
      </article>
    </main>
  );
}
