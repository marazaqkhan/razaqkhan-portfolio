import Image from "next/image";
import Link from "next/link";
import { Amiri } from "next/font/google";
import ThemeToggle from "@/app/ThemeToggle";
import { HeroScene, SalaamSwarm } from "@/app/_home/Scenes";
import CopyEmail from "@/app/_home/CopyEmail";
import { work } from "@/lib/work";
import { projects } from "@/lib/projects";

const amiri = Amiri({ subsets: ["arabic"], weight: "400" });

const EMAIL = "mohammadabdul.r@northeastern.edu";
const RESUME = "/razaq-khan-resume.pdf";

// Icons are drawn inline: GitHub and LinkedIn as filled marks, the rest as outlines.
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICON = {
  mail: { ...stroke, children: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></> },
  resume: { ...stroke, children: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></> },
  github: { fill: "currentColor", children: <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /> },
  linkedin: { fill: "currentColor", children: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /> },
};

const RESULTS = [
  { big: "8 h → 30 min", small: "Jetson firmware deployment, made push-button for assemblers · Clarapath" },
  { big: "4 h → 10 min", small: "Per-machine validation of a multi-motor subsystem, 30+ checkpoints · Clarapath" },
  { big: "7 robots · 15 km/day", small: "Autonomous mowing fleet across a 2,500 acre solar farm · Directed Machines" },
  { big: "Published · 1st prize", small: "“ROS Based Autonomous Mobile Manipulator Robot”, Springer Nature · Dr. Abdul Kalam Innovation Challenge" },
];

// The route so far, oldest first. Each stop jumps to its card below.
const ROUTE = [
  { when: "2022", where: "Introbotics", what: "Indoor AMR, 5-DOF arm", href: "#work-introbotics" },
  { when: "2022 to 23", where: "Farm Sathi", what: "RTK-GPS field robot, RS485", href: "#work-farm-sathi" },
  { when: "2023 to 25", where: "Northeastern", what: "MS Robotics", href: "#education" },
  { when: "2024", where: "Clarapath", what: "Production tooling and safety", href: "#work-clarapath" },
  { when: "2026", where: "Directed Machines", what: "Mowing fleet, solar farm", href: "#work-directed-machines" },
  { when: "Now", where: "Simbe Robotics", what: "Retail robot deployment", href: "#work-simbe", now: true },
];

const eyebrow = "font-mono text-[13px] tracking-[0.08em] uppercase text-(--h-accent)";
const wrap = "max-w-[1200px] mx-auto px-4 sm:px-6";
const chip = "text-xs px-2 py-0.5 rounded-md border border-(--h-line2) text-(--h-muted)";

export default function HomePage() {
  return (
    <main className="home min-h-screen font-sans">
      <div className="border-b border-(--h-line) bg-(--h-band) px-4 sm:px-6 py-3.5 flex flex-col items-center gap-1 text-center">
        <p lang="ar" dir="rtl" className={`${amiri.className} m-0 text-lg sm:text-[22px] leading-[1.6]`}>
          لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ
        </p>
        <p className="m-0 text-sm italic text-(--h-muted)">
          &ldquo;The strong is the one who controls himself when angry.&rdquo; · Prophet Muhammad ﷺ
        </p>
      </div>

      <nav aria-label="Main" className={`${wrap} py-4 flex flex-wrap items-center justify-between gap-3`}>
        <a href="#top" className="inline-flex items-center gap-2.5 font-semibold text-[17px] tracking-[-0.01em] no-underline text-(--h-ink)">
          <Image src="/me.jpeg" alt="" width={34} height={34} className="w-[34px] h-[34px] rounded-full object-cover object-top" />
          Razaq Khan
        </a>
        <div className="flex flex-wrap items-center gap-3.5 sm:gap-[22px] text-[15px]">
          <a href="#work" className="no-underline text-(--h-muted) hover:text-(--h-ink)">Work</a>
          <a href="#projects" className="no-underline text-(--h-muted) hover:text-(--h-ink)">Projects</a>
          <a href={RESUME} target="_blank" rel="noopener noreferrer" className="no-underline text-(--h-muted) hover:text-(--h-ink)">Resume</a>
          <ThemeToggle />
        </div>
      </nav>

      {/* Hero on the left, introduction and links on the right; stacked on smaller screens. */}
      <header id="top" className={`${wrap} pt-2 lg:pt-4`}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:items-center">
          <div className="min-w-0">
            <HeroScene />
            <p className="mt-1 mx-0.5 mb-0 font-mono text-xs text-(--h-muted)">
              Tap the sun for the time · pull it back and let go · hit a cloud or the tree · tap the name
            </p>
          </div>

          <div className="min-w-0 px-0.5">
            <p className={`${eyebrow} mb-3`}>Robotics Engineer · MS Robotics, Northeastern</p>
            <h1 className="m-0 text-[34px] sm:text-[44px] lg:text-[46px] leading-[1.05] tracking-[-0.03em] font-semibold">
              I take robots from the circuit board to the field.
            </h1>
            <p className="mt-4 mb-0 max-w-[600px] text-base sm:text-lg leading-relaxed text-(--h-muted)">
              Right now I deploy autonomous inventory robots into retail stores at Simbe Robotics. Before that I ran a fleet of seven mowing robots on a 2,500 acre solar farm, built production tools at Clarapath, and started out on the electronics of farm robots. I like the whole stack, and I like it most when it works outside the lab.
            </p>
            {/* One row of actions: email and resume as pills, GitHub and LinkedIn as round icon buttons. */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 no-underline bg-(--h-ink) text-(--h-bg) pl-4 pr-5 h-12 rounded-full font-medium text-[15px] transition-transform hover:-translate-y-0.5">
                <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" {...ICON.mail} />
                Email me
              </a>
              <a href={RESUME} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 no-underline border-[1.5px] border-(--h-ink) text-(--h-ink) pl-4 pr-5 h-12 rounded-full font-medium text-[15px] transition-transform hover:-translate-y-0.5">
                <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" {...ICON.resume} />
                Resume
              </a>
              <a href="https://github.com/marazaqkhan" target="_blank" rel="noopener noreferrer" aria-label="GitHub: marazaqkhan" title="GitHub" className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-(--h-line2) text-(--h-ink) transition-[transform,border-color] hover:-translate-y-0.5 hover:border-(--h-ink)">
                <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" {...ICON.github} />
              </a>
              <a href="https://www.linkedin.com/in/razaqkhanma" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn: razaqkhanma" title="LinkedIn" className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-(--h-line2) text-(--h-ink) transition-[transform,border-color] hover:-translate-y-0.5 hover:border-(--h-ink)">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...ICON.linkedin} />
              </a>
            </div>
            {/* Under it, quietly: the address to copy, and the way to all projects. */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-(--h-muted)">
              <CopyEmail email={EMAIL} />
              <Link href="/projects" className="group inline-flex items-center gap-1.5 no-underline text-(--h-muted) hover:text-(--h-ink)">
                All projects
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section aria-label="Results" className={`${wrap} pt-8 pb-2`}>
        <div className="flex flex-wrap gap-px bg-(--h-line) border border-(--h-line) rounded-[14px] overflow-hidden">
          {RESULTS.map((r) => (
            <div key={r.big} className="@container grow basis-[220px] bg-(--h-card) px-[22px] pt-[22px] pb-5">
              {/* One line always: the type scales with the card's width (up to 30px) so the longest headline fits. */}
              <p className="m-0 text-[clamp(18px,9.4cqi,30px)] font-semibold tracking-[-0.02em] whitespace-nowrap">{r.big}</p>
              <p className="mt-1.5 mb-0 text-sm leading-normal text-(--h-muted)">{r.small}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="route-h" className={`${wrap} pt-10 pb-2`}>
        <p id="route-h" className={`${eyebrow} mb-4`}>Route so far</p>
        <ol className="list-none m-0 p-0 flex flex-wrap gap-x-3 gap-y-4">
          {ROUTE.map((s) => (
            <li key={s.where} className="grow basis-[150px] min-w-0">
              <a href={s.href} className={`group block no-underline border-t-[3px] pt-3 transition-colors ${s.now ? "border-(--h-accent)" : "border-(--h-line2) hover:border-(--h-ink)"}`}>
                <span className="block font-mono text-xs text-(--h-muted)">{s.when}</span>
                <span className="mt-1.5 mb-0.5 block text-base font-semibold text-(--h-ink) group-hover:underline underline-offset-4">{s.where}</span>
                <span className="block text-sm leading-normal text-(--h-muted)">{s.what}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section id="work" aria-labelledby="work-h" className={`${wrap} pt-[52px] sm:pt-[72px] pb-2`}>
        <p className={`${eyebrow} mb-2`}>Work</p>
        <h2 id="work-h" className="mt-0 mb-7 text-[28px] sm:text-4xl tracking-[-0.02em] font-semibold">From the circuit board to the field</h2>
        <ol className="list-none m-0 p-0 flex flex-col gap-4">
          {work.map((job) => (
            <li key={job.id} id={`work-${job.id}`} className={`scroll-mt-6 bg-(--h-card) border border-(--h-line) rounded-[14px] p-4 sm:p-[22px] transition-shadow target:ring-2 target:ring-(--h-accent) ${job.current ? "border-l-[3px] border-l-(--h-accent)" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="m-0 text-[20px] sm:text-[22px] tracking-[-0.01em] font-semibold">{job.title}</h3>
                <span className="font-mono text-[13px] text-(--h-muted)">{job.when}</span>
              </div>
              <p className="mt-1 mb-0 text-[15px] font-medium text-(--h-accent)">
                {job.company} <span className="text-(--h-muted) font-normal">· {job.place}</span>
              </p>
              <p className="mt-3 mb-0 text-base leading-relaxed text-(--h-ink)">{job.summary}</p>
              <ul className="mt-3 mb-0 pl-5 flex flex-col gap-2 text-[15px] leading-relaxed text-(--h-muted) list-disc marker:text-(--h-line2)">
                {job.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {job.tags.map((t) => (
                  <span key={t} className={chip}>{t}</span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="projects" aria-labelledby="projects-h" className={`${wrap} pt-[52px] sm:pt-[72px] pb-2`}>
        <p className={`${eyebrow} mb-2`}>Projects</p>
        <h2 id="projects-h" className="mt-0 mb-7 text-[28px] sm:text-4xl tracking-[-0.02em] font-semibold">Research and coursework</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="group flex flex-col no-underline text-(--h-ink) bg-(--h-card) border border-(--h-line) rounded-[14px] p-4 sm:p-[22px] transition-colors hover:border-(--h-ink)">
              <span className="font-mono text-xs text-(--h-muted)">{p.when}</span>
              <h3 className="mt-1.5 mb-0 text-[20px] tracking-[-0.01em] font-semibold">{p.title}</h3>
              <p className="mt-2 mb-0 text-[15px] leading-relaxed text-(--h-muted)">{p.oneLine}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.slice(0, 5).map((t) => (
                  <span key={t} className={chip}>{t}</span>
                ))}
              </div>
              <span className="mt-auto pt-4 text-sm font-medium text-(--h-accent)">
                Read more <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="education" aria-labelledby="education-h" className={`${wrap} scroll-mt-6 pt-[52px] sm:pt-[72px] pb-2`}>
        <p className={`${eyebrow} mb-2`}>Education</p>
        <h2 id="education-h" className="sr-only">Education</h2>
        <div className="flex flex-wrap gap-x-12 gap-y-4">
          <div>
            <p className="m-0 text-base font-semibold">MS Robotics, Northeastern University</p>
            <p className="mt-0.5 mb-0 text-sm text-(--h-muted)">Boston · 2023 to 2025</p>
          </div>
          <div>
            <p className="m-0 text-base font-semibold">BE Electronics and Communication, Osmania University</p>
            <p className="mt-0.5 mb-0 text-sm text-(--h-muted)">Hyderabad · 2018 to 2022</p>
          </div>
        </div>
      </section>

      <footer aria-label="Contact" className={`${wrap} pt-14 sm:pt-20 pb-10`}>
        <div className="rounded-2xl overflow-hidden border border-(--h-line) bg-(--h-card)">
          <SalaamSwarm />
        </div>
        <div className="flex flex-wrap justify-between items-center gap-4 pt-[22px] px-0.5">
          <a href={`mailto:${EMAIL}`} className="text-xl font-medium text-(--h-ink) break-all">{EMAIL}</a>
          <div className="flex flex-wrap gap-5 text-[15px]">
            <a href="https://github.com/marazaqkhan" target="_blank" rel="noopener noreferrer" className="text-(--h-muted) hover:text-(--h-ink)">GitHub</a>
            <a href="https://www.linkedin.com/in/razaqkhanma" target="_blank" rel="noopener noreferrer" className="text-(--h-muted) hover:text-(--h-ink)">LinkedIn</a>
            <Link href="/projects" className="text-(--h-muted) hover:text-(--h-ink)">All projects</Link>
          </div>
        </div>
        <p className="mt-7 mx-0.5 mb-0 font-mono text-xs leading-relaxed text-(--h-muted)">
          I reply to every email. Especially about field robots, navigation and getting hardware out of the lab.
        </p>
      </footer>
    </main>
  );
}
