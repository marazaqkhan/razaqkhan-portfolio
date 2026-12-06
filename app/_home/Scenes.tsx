"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { startSwarm } from "./canvas-scenes";
import { startHero } from "./hero-scene";
import { loadSky, type Sky } from "./sky";

function useMedia(query: string, serverValue: boolean) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}
// Phones get a taller canvas with bigger type; beside the introduction (large
// screens) the hero is 960×600; in between it is the wide 1280×560 one.
const useSmall = () => useMedia("(max-width: 640px)", false);
const useSide = () => useMedia("(min-width: 1024px)", true);

type Fonts = { sans: string; mono: string };

// The canvases draw text, so they use the page's Geist fonts (next/font gives
// them generated family names, read here from the CSS variables).
function readFonts(): Fonts {
  const s = getComputedStyle(document.documentElement);
  return {
    sans: s.getPropertyValue("--font-geist-sans").trim() || "sans-serif",
    mono: s.getPropertyValue("--font-geist-mono").trim() || "monospace",
  };
}

const REFRESH_MS = 20 * 60 * 1000;

// Localhost only (ignored on the live site): preview the starlings at any time of day or year.
//   ?birds=dawn | day | gather | peak | roost | night   (?sunset is the same as ?birds=peak)
//   ?season=winter | autumn | summer                    (Dec–Jan big, Oct–Nov medium, Apr–Sep small)
const PREVIEW_TIMES: Record<string, (h: number) => [number, number]> = {
  dawn: (h) => [h + 0.05, h + 11],   // a few minutes before sunrise
  day: (h) => [h - 3, h + 5],
  gather: (h) => [h - 10, h + 0.7],  // 42 minutes before sunset
  peak: (h) => [h - 10, h + 0.1],    // 6 minutes before sunset
  roost: (h) => [h - 10, h - 0.1],   // 6 minutes after sunset
  night: (h) => [h - 14, h - 2],
};
const PREVIEW_MONTHS: Record<string, number> = { winter: 11, autumn: 10, summer: 6 };
function previewSunset(k: Sky): Sky {
  if (process.env.NODE_ENV !== "development") return k;
  const q = new URLSearchParams(window.location.search);
  const when = q.has("sunset") ? "peak" : q.get("birds") || "";
  const month = PREVIEW_MONTHS[q.get("season") || ""];
  if (!PREVIEW_TIMES[when] && month === undefined) return k;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  const out = { ...k };
  if (PREVIEW_TIMES[when]) { const [rise, set] = PREVIEW_TIMES[when](h); Object.assign(out, { rise, set, riseText: "(preview)", setText: `(preview: ${when})` }); }
  if (month !== undefined) out.month = month;
  return out;
}

export function HeroScene() {
  const small = useSmall();
  const side = useSide();
  const size = small ? [720, 820] : side ? [960, 600] : [1280, 560];
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof startHero> | null>(null);
  const skyRef = useRef<Sky | null>(null);
  const [sky, setSky] = useState<Sky | null>(null);
  const [locating, setLocating] = useState<"idle" | "busy" | "denied">("idle");

  const apply = useCallback((k0: Sky | null) => {
    if (!k0) return;
    const k = previewSunset(k0);
    skyRef.current = k;
    setSky(k);
    scene.current?.setSky(k);
  }, []);

  // The scene itself; restarted when the canvas changes shape.
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled || !ref.current) return;
      const f = readFonts();
      scene.current = startHero(ref.current, f.sans, f.mono);
      if (skyRef.current) scene.current.setSky(skyRef.current);
    });
    return () => {
      cancelled = true;
      scene.current?.();
      scene.current = null;
    };
  }, [small, side]);

  // The visitor's weather, refreshed every 20 minutes (exact location once chosen).
  useEffect(() => {
    let live = true;
    const refresh = () => {
      const exact = skyRef.current?.exact ? exactCoords.current : undefined;
      loadSky(exact ?? undefined).then((k) => live && apply(k));
    };
    refresh();
    const t = setInterval(refresh, REFRESH_MS);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [apply]);

  const exactCoords = useRef<{ lat: number; lon: number } | null>(null);
  const locateExactly = () => {
    if (!navigator.geolocation) return;
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        exactCoords.current = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        loadSky(exactCoords.current).then((k) => {
          apply(k);
          setLocating("idle");
        });
      },
      () => setLocating("denied"),
      { maximumAge: 30 * 60 * 1000, timeout: 10000 }
    );
  };

  return (
    <>
      <div className="rounded-2xl overflow-hidden border border-(--h-line)">
        <canvas
          key={size.join("x")}
          ref={ref}
          width={size[0]}
          height={size[1]}
          role="img"
          aria-label={`Interactive scene: the name Razaq Khan rests on a row of small robots on a strip of grass and soil, beside a small tree, under ${sky ? `the sky over ${sky.place} right now (${sky.desc})` : "a sky that follows your local time"}. Tap the sun to hear the time, pull it back and let go to throw it; clouds it hits burst into mist and drift back later, and the tree sways and stops it. Tap the name to knock it down; the robots carry the letters back.`}
          className="block w-full h-auto touch-none cursor-grab"
        />
      </div>
      <p className="mt-2.5 mx-0.5 mb-0 font-mono text-xs leading-relaxed text-(--h-muted) min-h-[1.25rem]">
        {sky && (
          <>
            Sky over {sky.place}: {sky.desc}, {sky.temp}
            {sky.unit} · sunrise {sky.riseText} · sunset {sky.setText}
            {!sky.exact && locating !== "denied" && (
              <>
                {" · "}
                <button
                  type="button"
                  onClick={locateExactly}
                  disabled={locating === "busy"}
                  className="underline underline-offset-2 decoration-(--h-line2) hover:text-(--h-ink) hover:decoration-(--h-ink) cursor-pointer bg-transparent border-0 p-0 font-mono text-xs text-(--h-muted)"
                >
                  {locating === "busy" ? "finding you…" : "use my exact location"}
                </button>
              </>
            )}
          </>
        )}
      </p>
    </>
  );
}

export function SalaamSwarm() {
  const small = useSmall();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled || !ref.current) return;
      stop = startSwarm(ref.current, readFonts().sans, () => document.documentElement.classList.contains("dark"));
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [small]);
  return (
    <canvas
      key={small ? "small" : "wide"}
      ref={ref}
      width={small ? 720 : 1280}
      height={small ? 460 : 320}
      role="img"
      aria-label="Small robots that turn to watch your pointer, forming the words Say salaam. Touch the words and they scatter, then regroup."
      className="block w-full h-auto touch-none"
    />
  );
}
