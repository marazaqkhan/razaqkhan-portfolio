"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Job } from "@/lib/work";

export type RouteStop = { when: string; where: string; what: string; target: string; now?: boolean };

const wrap = "max-w-[1200px] mx-auto px-4 sm:px-6";
const eyebrow = "font-mono text-[13px] tracking-[0.08em] uppercase text-(--h-accent)";
const chip = "text-xs px-2 py-0.5 rounded-md border border-(--h-line2) text-(--h-muted)";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The route timeline and the job cards below it.
// A card shows its summary and a faded peek of its points. It opens fully while the mouse is over
// it (CSS :hover, on devices that can hover), while a keyboard user is inside it, or after a
// timeline stop or the "Show details" button opened it. An opened card closes again when the
// mouse leaves it or when it is scrolled mostly out of view, so nothing stays selected.
export default function WorkRoute({ route, jobs }: { route: RouteStop[]; jobs: Job[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [instantId, setInstantId] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeRef = useRef<(e: PointerEvent) => void>(() => {});

  const flash = useCallback((id: string) => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlashId(id);
    flashTimer.current = setTimeout(() => setFlashId(null), 1800);
  }, []);

  // Scroll an element so it sits in the middle of the screen (or at the top, if it is taller than
  // most of the screen), then flash it once.
  const goTo = useCallback(
    (target: string) => {
      const el = document.getElementById(target);
      if (!el) return;
      const isJob = target.startsWith("work-");
      const id = isJob ? target.slice(5) : null;
      const root = document.documentElement;
      // While the page glides to the card, the mouse stays where it was and ends up over some other
      // card. Hover opening is paused until the mouse really moves, so that card does not open and
      // push the target off centre. Opening and closing are instant while the position is measured.
      root.classList.add("route-jumping", "route-instant");
      const resume = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0)) {
          root.classList.remove("route-jumping");
          window.removeEventListener("pointermove", resume);
        }
      };
      window.removeEventListener("pointermove", resumeRef.current);
      resumeRef.current = resume;
      window.addEventListener("pointermove", resume);
      if (id) {
        setInstantId(id); // open at full height right away, so the centring uses the final size
        setOpenId(id);
      }
      // Wait for the opened card to be laid out before measuring.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const tall = rect.height > window.innerHeight * 0.85;
          const top = window.scrollY + rect.top - (tall ? 24 : (window.innerHeight - rect.height) / 2);
          window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? "auto" : "smooth" });
          history.replaceState(null, "", `#${target}`);
          root.classList.remove("route-instant");
          if (id) {
            flash(id);
            setInstantId(null);
          } else {
            el.classList.add("route-flash");
            setTimeout(() => el.classList.remove("route-flash"), 1800);
          }
        })
      );
    },
    [flash]
  );

  // A link to razaqkhan.com/#work-clarapath opens and centres that card on load.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && route.some((s) => s.target === hash)) {
      const t = setTimeout(() => goTo(hash), 150);
      return () => clearTimeout(t);
    }
  }, [goTo, route]);

  // Close an opened card once it has been scrolled mostly out of view.
  useEffect(() => {
    if (!openId) return;
    const el = document.getElementById(`work-${openId}`);
    if (!el) return;
    let seen = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.5) seen = true;
        else if (seen && entry.intersectionRatio < 0.2) setOpenId((cur) => (cur === openId ? null : cur));
      },
      { threshold: [0, 0.2, 0.5, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [openId]);

  useEffect(
    () => () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
      window.removeEventListener("pointermove", resumeRef.current);
      document.documentElement.classList.remove("route-jumping", "route-instant");
    },
    []
  );

  return (
    <>
      <section aria-labelledby="route-h" className={`${wrap} pt-10 pb-2`}>
        <p id="route-h" className={`${eyebrow} mb-4`}>Route so far</p>
        <ol className="list-none m-0 p-0 flex flex-wrap gap-x-3 gap-y-4">
          {route.map((s) => (
            <li key={s.where} className="grow basis-[150px] min-w-0">
              <a
                href={`#${s.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(s.target);
                }}
                className={`group block no-underline border-t-[3px] pt-3 transition-colors ${
                  s.now ? "border-(--h-accent)" : "border-(--h-line2) hover:border-(--h-ink)"
                }`}
              >
                <span className="block font-mono text-xs text-(--h-muted)">{s.when}</span>
                <span className="mt-1.5 mb-0.5 block text-base font-semibold text-(--h-ink) group-hover:underline underline-offset-4">
                  {s.where}
                </span>
                <span className="block text-sm leading-normal text-(--h-muted)">{s.what}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section id="work" aria-labelledby="work-h" className={`${wrap} pt-[52px] sm:pt-[72px] pb-2`}>
        <p className={`${eyebrow} mb-2`}>Work</p>
        <h2 id="work-h" className="mt-0 mb-7 text-[28px] sm:text-4xl tracking-[-0.02em] font-semibold">
          From the circuit board to the field
        </h2>
        <ol className="list-none m-0 p-0 flex flex-col gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              open={openId === job.id}
              flashing={flashId === job.id}
              instant={instantId === job.id}
              onToggle={() => setOpenId((cur) => (cur === job.id ? null : job.id))}
              onLeave={() => {
                if (document.documentElement.classList.contains("route-jumping")) return;
                setOpenId((cur) => (cur === job.id ? null : cur));
              }}
            />
          ))}
        </ol>
      </section>
    </>
  );
}

function JobCard({
  job,
  open,
  flashing,
  instant,
  onToggle,
  onLeave,
}: {
  job: Job;
  open: boolean;
  flashing: boolean;
  instant: boolean;
  onToggle: () => void;
  onLeave: () => void;
}) {
  const moreRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // The open height is the real height of the points and tags, kept current as the width changes.
  useEffect(() => {
    const more = moreRef.current;
    const inner = innerRef.current;
    if (!more || !inner) return;
    const set = () => more.style.setProperty("--full", `${inner.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  const panelId = `work-${job.id}-points`;

  return (
    <li
      id={`work-${job.id}`}
      data-open={open ? "true" : "false"}
      data-flash={flashing ? "true" : "false"}
      data-instant={instant ? "true" : "false"}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onLeave();
      }}
      className={`job bg-(--h-card) border border-(--h-line) rounded-[14px] p-4 sm:p-[22px] ${
        job.current ? "border-l-[3px] border-l-(--h-accent)" : ""
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="m-0 text-[20px] sm:text-[22px] tracking-[-0.01em] font-semibold">{job.title}</h3>
        <span className="font-mono text-[13px] text-(--h-muted)">{job.when}</span>
      </div>
      <p className="mt-1 mb-0 text-[15px] font-medium text-(--h-accent)">
        {job.company} <span className="text-(--h-muted) font-normal">· {job.place}</span>
      </p>
      <p className="mt-3 mb-0 text-base leading-relaxed text-(--h-ink)">{job.summary}</p>

      <div ref={moreRef} id={panelId} className="job-more mt-3">
        <div ref={innerRef}>
          <ul className="m-0 pl-5 flex flex-col gap-2 text-[15px] leading-relaxed text-(--h-muted) list-disc marker:text-(--h-line2)">
            {job.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="pt-4 flex flex-wrap gap-1.5">
            {job.tags.map((t) => (
              <span key={t} className={chip}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="job-toggle mt-2 inline-flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer font-mono text-xs text-(--h-muted) hover:text-(--h-ink)"
      >
        <span className="job-toggle-more">Show details</span>
        <span className="job-toggle-less">Hide details</span>
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" className="job-chevron" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </li>
  );
}
