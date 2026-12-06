import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/app/ThemeToggle";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects · Razaq Khan",
  description: "Research and coursework projects by Razaq Khan, robotics engineer.",
};

const wrap = "max-w-[1000px] mx-auto px-4 sm:px-6";
const chip = "text-xs px-2 py-0.5 rounded-md border border-(--h-line2) text-(--h-muted)";

export default function ProjectsPage() {
  return (
    <main className="home min-h-screen font-sans">
      <nav aria-label="Main" className={`${wrap} py-5 flex items-center justify-between gap-3`}>
        <Link href="/" className="text-[15px] no-underline text-(--h-muted) hover:text-(--h-ink)">
          <span aria-hidden="true">←</span> Razaq Khan
        </Link>
        <div className="flex items-center gap-5 text-[15px]">
          <a href="/razaq-khan-resume.pdf" target="_blank" rel="noopener noreferrer" className="no-underline text-(--h-muted) hover:text-(--h-ink)">
            Resume
          </a>
          <ThemeToggle />
        </div>
      </nav>

      <section className={`${wrap} pt-6 pb-20`}>
        <p className="font-mono text-[13px] tracking-[0.08em] uppercase text-(--h-accent) mb-2">Projects</p>
        <h1 className="mt-0 mb-3 text-[34px] sm:text-[44px] leading-[1.05] tracking-[-0.03em] font-semibold">Research and coursework</h1>
        <p className="mt-0 mb-8 max-w-[640px] text-base sm:text-lg leading-relaxed text-(--h-muted)">
          Work outside of my jobs: research at Northeastern and course projects. My jobs are on the{" "}
          <Link href="/#work" className="text-(--h-ink)">home page</Link>.
        </p>

        <div className="flex flex-col gap-4">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="group block no-underline text-(--h-ink) bg-(--h-card) border border-(--h-line) rounded-[14px] p-4 sm:p-[22px] transition-colors hover:border-(--h-ink)"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="m-0 text-[20px] sm:text-[22px] tracking-[-0.01em] font-semibold">{p.title}</h2>
                <span className="font-mono text-[13px] text-(--h-muted)">{p.when}</span>
              </div>
              <p className="mt-1 mb-0 text-sm text-(--h-muted)">{p.where}</p>
              <p className="mt-3 mb-0 text-base leading-relaxed text-(--h-muted)">{p.oneLine}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className={chip}>{t}</span>
                ))}
              </div>
              <span className="mt-4 inline-block text-sm font-medium text-(--h-accent)">
                Read more <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
