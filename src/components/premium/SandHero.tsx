"use client";

import { useEffect, useRef } from "react";

/**
 * Coastal Vows finale. The opening film ends on wet sand; this screen starts on that exact frame,
 * so the guest never sees a cut. Then the couple's names are traced into the sand as if by a finger,
 * a heart is drawn under them, the date is pressed in below, and one last wave washes over and leaves
 * the letters glistening. Everything is live SVG, so each couple's own names appear.
 *
 * Shared coordinates: the still and every mark sit in one 400 x 711 (9:16) SVG drawn with "slice",
 * the same way the film is drawn with object-fit: cover, so the names stay on the same patch of sand
 * on every phone.
 */
export default function SandHero({
  still,
  first,
  second,
  dateIso,
  city,
  play,
  invocation = true,
}: {
  still: string;
  first: string;
  second: string;
  dateIso: string;
  city: string;
  play: boolean;
  invocation?: boolean;
}) {
  // the date as written on the invitation (its own calendar day, never shifted by the phone's clock)
  const [y, m, d] = dateIso.slice(0, 10).split("-");
  const date = `${d} · ${m} · ${y}`;
  // long names are squeezed to fit the patch of sand
  const fit = (name: string, max: number) => (name.length > 7 ? { textLength: Math.min(max, name.length * 34), lengthAdjust: "spacingAndGlyphs" as const } : {});
  const root = useRef<HTMLElement>(null);
  useSandWriting(root, play);

  return (
    <section ref={root} className={`pv-sand ${play ? "is-playing" : ""}`} aria-label="The couple's names, written in the sand">
      <h2 className="sr-only">
        {[`${first} and ${second}`, date, city].filter(Boolean).join(", ")}
      </h2>
      <svg className="pv-sand-svg" viewBox="0 0 400 711" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          {/* Letters pressed into wet sand: rough edges, a shadow inside the groove, a lit rim outside. */}
          <filter id="pvCarve" x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feFlood floodColor="#5a2412" floodOpacity="0.34" />
            <feComposite in2="rough" operator="in" result="floor" />
            <feGaussianBlur in="rough" stdDeviation="1.2" result="soft" />
            <feOffset in="soft" dx="1.5" dy="2" result="shifted" />
            <feComposite in="rough" in2="shifted" operator="out" result="edge" />
            <feFlood floodColor="#2e0f06" floodOpacity="0.62" />
            <feComposite in2="edge" operator="in" result="shadow" />
            <feOffset in="rough" dx="1.2" dy="1.6" result="down" />
            <feComposite in="down" in2="rough" operator="out" result="rimRaw" />
            <feGaussianBlur in="rimRaw" stdDeviation="0.55" result="rim" />
            <feFlood floodColor="#ffe6c8" floodOpacity="0.7" />
            <feComposite in2="rim" operator="in" result="light" />
            <feMerge>
              <feMergeNode in="floor" />
              <feMergeNode in="shadow" />
              <feMergeNode in="light" />
            </feMerge>
          </filter>

          {/* A soft-edged sweep that uncovers a line left to right, like a finger writing it. */}
          <linearGradient id="pvSweep" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.9" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          {[1, 2, 3, 4].map((n) => (
            <mask key={n} id={`pvWrite${n}`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="711">
              <rect className={`pv-sweep pv-sweep-${n}`} x="-440" y="0" width="440" height="711" fill="url(#pvSweep)" />
            </mask>
          ))}

          {/* The water of the last wave: the sand seen through a thin, rippling, slightly blue sheet. */}
          <filter id="pvRipple" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.010 0.055" numOctaves="2" seed="4" result="w">
              <animate attributeName="baseFrequency" dur="3s" values="0.010 0.055;0.013 0.07;0.010 0.055" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G" result="moved" />
            <feColorMatrix
              in="moved"
              type="matrix"
              values="0.86 0 0 0 0.06  0 0.92 0 0 0.07  0 0 1 0 0.09  0 0 0 1 0"
            />
          </filter>
          <clipPath id="pvWaterClip">
            <path className="pv-water-shape" d="M0 -20H400V-20H0Z" />
          </clipPath>
          <filter id="pvFoamBlur" x="-5%" y="-50%" width="110%" height="200%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>

          {/* Wet shine that slides across the letters after the last wave. */}
          <linearGradient id="pvWet" x1="0" x2="1" y1="0" y2="0.3">
            <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff6e8" stopOpacity="0.85" />
            <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
            <animateTransform attributeName="gradientTransform" type="translate" values="-1 0; 1 0" dur="4.5s" repeatCount="indefinite" />
          </linearGradient>
        </defs>

        <image href={still} x="0" y="0" width="400" height="711" preserveAspectRatio="xMidYMid slice" />

        {/* sunlight glinting on the wet sand */}
        <g className="pv-glints">
          {GLINTS.map(([x, gy, s, delay], i) => (
            <path key={i} d={star(x, gy, s)} style={{ animationDelay: `${delay}s` }} />
          ))}
        </g>

        {/* the writing */}
        <g className="pv-carve" filter="url(#pvCarve)">
          <text x="200" y="368" data-line="1" className="pv-sand-name" mask="url(#pvWrite1)" {...fit(first, 300)}>
            {first}
          </text>
          <text x="200" y="420" data-line="2" className="pv-sand-amp" mask="url(#pvWrite2)">
            &amp;
          </text>
          <text x="200" y="490" data-line="3" className="pv-sand-name" mask="url(#pvWrite3)" {...fit(second, 300)}>
            {second}
          </text>
          <path data-heart className="pv-sand-heart" d="M200 552c-6-9-21-7-21 4 0 9 12 15 21 22 9-7 21-13 21-22 0-11-15-13-21-4z" />
          <text x="200" y="628" data-line="4" className="pv-sand-date" mask="url(#pvWrite4)">
            {date}
          </text>
        </g>

        {/* the last wave: rippling water over the sand (the names show faintly through it) and its foam edge */}
        <g className="pv-water">
          <g clipPath="url(#pvWaterClip)">
            <image href={still} x="0" y="0" width="400" height="711" preserveAspectRatio="xMidYMid slice" filter="url(#pvRipple)" opacity="0.86" />
            <rect x="0" y="0" width="400" height="711" fill="#bfe0e6" opacity="0.1" />
          </g>
          <path className="pv-foam-soft" filter="url(#pvFoamBlur)" d="" />
          <path className="pv-foam-line" d="" />
          <path className="pv-foam-bubbles" d="" />
        </g>
        {/* where the water reached, the sand stays dark and wet for a while */}
        <path className="pv-wet-sand" d="" />

        {/* the shine on the letters once the wave has gone back */}
        <g className="pv-wet">
          <text x="200" y="368" className="pv-sand-name" fill="url(#pvWet)" {...fit(first, 300)}>
            {first}
          </text>
          <text x="200" y="490" className="pv-sand-name" fill="url(#pvWet)" {...fit(second, 300)}>
            {second}
          </text>
        </g>

        {/* the fingertip: a little glow and a puff of sand that travels along each line as it is written */}
        <g className="pv-tip">
          <circle r="5" />
          <circle className="pv-grain" r="1.4" cx="-6" cy="3" />
          <circle className="pv-grain" r="1.1" cx="-10" cy="-2" />
          <circle className="pv-grain" r="0.9" cx="-14" cy="4" />
        </g>
      </svg>

      {/* gulls crossing the sunset */}
      <div className="pv-gulls" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <svg key={i} className={`pv-gull pv-gull-${i}`} viewBox="0 0 40 16">
            <path d="M2 10 Q 10 2 20 10 Q 30 2 38 10" />
          </svg>
        ))}
      </div>

      <div className="pv-sand-top">
        {invocation && <p className="pv-deva">॥ श्री गणेशाय नमः ॥</p>}
        <p className="pv-sand-together">Together with their families</p>
      </div>
      <p className="pv-sand-city">{city}</p>
      <span className="pv-scroll" aria-hidden="true" />
    </section>
  );
}

/** [x, y, size, delay] of the glints, mostly along the column of reflected sunlight. */
const GLINTS: [number, number, number, number][] = [
  [205, 170, 5, 0.2], [190, 214, 3.5, 1.4], [222, 252, 4.5, 2.6], [198, 300, 3, 0.8], [236, 330, 3.5, 3.1],
  [168, 262, 3, 2.1], [212, 398, 2.8, 1.1], [120, 520, 2.6, 3.6], [300, 590, 3, 0.5], [262, 450, 2.6, 2.4],
  [86, 380, 2.4, 1.8], [330, 300, 2.6, 4.2],
];
const star = (x: number, y: number, s: number) =>
  `M${x} ${y - s}L${x + s * 0.22} ${y - s * 0.22}L${x + s} ${y}L${x + s * 0.22} ${y + s * 0.22}L${x} ${y + s}L${x - s * 0.22} ${y + s * 0.22}L${x - s} ${y}L${x - s * 0.22} ${y - s * 0.22}Z`;

/**
 * Plays the writing: each line is uncovered left to right at a pace set by its real width, with the
 * fingertip travelling along it; then the heart is drawn, the date pressed in, and the last wave comes.
 * Uses the Web Animations API so it runs on the browser's compositor and is easy to finish at once.
 */
function useSandWriting(root: React.RefObject<HTMLElement | null>, play: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !play) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tip = el.querySelector<SVGGElement>(".pv-tip");
    const heart = el.querySelector<SVGPathElement>("[data-heart]");
    const anims: Animation[] = [];
    let t = 1600; // ms after the screen appears: a moment of empty sand first, then the finger starts
    const easeWrite = "cubic-bezier(.45,.05,.55,.95)";

    for (const n of [1, 2, 3, 4]) {
      const text = el.querySelector<SVGTextElement>(`[data-line="${n}"]`);
      const sweep = el.querySelector<SVGRectElement>(`.pv-sweep-${n}`);
      if (!text || !sweep) continue;
      const b = text.getBBox();
      const from = b.x - 440, to = b.x + b.width + 48; // past the end, so the soft edge clears the last letter
      const dur = reduce ? 0 : Math.max(450, Math.min(1700, b.width * 7.5));
      anims.push(sweep.animate([{ transform: `translateX(${from + 440}px)` }, { transform: `translateX(${to}px)` }], {
        duration: dur, delay: reduce ? 0 : t, easing: easeWrite, fill: "both",
      }));
      if (tip && !reduce) {
        const yy = b.y + b.height * 0.62;
        anims.push(tip.animate(
          [
            { transform: `translate(${b.x}px, ${yy}px)`, opacity: 0 },
            { transform: `translate(${b.x + 4}px, ${yy}px)`, opacity: 1, offset: 0.06 },
            { transform: `translate(${b.x + b.width - 4}px, ${yy - 6}px)`, opacity: 1, offset: 0.94 },
            { transform: `translate(${b.x + b.width}px, ${yy - 6}px)`, opacity: 0 },
          ],
          { duration: dur, delay: t, easing: easeWrite, fill: "backwards" },
        ));
      }
      t += dur + (n === 3 ? 200 : 160);
      if (n === 3 && heart) {
        // a finger-drawn heart under the names
        const len = heart.getTotalLength();
        heart.style.strokeDasharray = `${len}`;
        anims.push(heart.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
          duration: reduce ? 0 : 900, delay: reduce ? 0 : t, easing: "ease-in-out", fill: "both",
        }));
        t += 1000;
      }
    }

    let raf = 0;
    const waveTimer = window.setTimeout(() => {
      if (reduce) return el.classList.add("is-wet");
      raf = runWave(el, () => el.classList.add("is-wet"));
    }, reduce ? 0 : t + 500);
    el.style.setProperty("--pv-sand-done", `${t}ms`);
    return () => {
      anims.forEach((a) => a.cancel());
      window.clearTimeout(waveTimer);
      cancelAnimationFrame(raf);
    };
  }, [root, play]);
}

/**
 * One wave washing up the sand and back. The water's front edge is a wobbly line (a few sines that
 * drift), drawn every frame: it runs down past the names, slows, pauses, and pulls back to the sea,
 * leaving a band of darker wet sand that dries slowly. Returns the animation frame id.
 */
function runWave(el: HTMLElement, onBack: () => void): number {
  const shape = el.querySelector<SVGPathElement>(".pv-water-shape");
  const foamSoft = el.querySelector<SVGPathElement>(".pv-foam-soft");
  const foamLine = el.querySelector<SVGPathElement>(".pv-foam-line");
  const bubbles = el.querySelector<SVGPathElement>(".pv-foam-bubbles");
  const wet = el.querySelector<SVGPathElement>(".pv-wet-sand");
  if (!shape || !foamSoft || !foamLine || !bubbles || !wet) return 0;

  const SHORE = 150, REACH = 545; // where the sea's edge sits in the frame, and how far the wave runs
  const IN = 1700, HOLD = 350, OUT = 2100;
  const total = IN + HOLD + OUT;
  const start = performance.now();
  let id = 0, peak = "";
  const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const edge = (y: number, ph: number, amp: number) => {
    const pts: [number, number][] = [];
    for (let x = -10; x <= 410; x += 10) {
      pts.push([x, y + amp * (10 * Math.sin(x * 0.034 + ph) + 5 * Math.sin(x * 0.09 - ph * 1.7) + 2.5 * Math.sin(x * 0.21 + ph * 2.3))]);
    }
    return pts;
  };
  const line = (pts: [number, number][], dy = 0) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${(y + dy).toFixed(1)}`).join("");

  const frame = (now: number) => {
    const e = now - start;
    const ph = e / 380;
    let y: number, foam: number;
    if (e < IN) {
      y = SHORE - 160 + (REACH - SHORE + 160) * easeOut(e / IN);
      foam = 1;
    } else if (e < IN + HOLD) {
      y = REACH + 4 * Math.sin(((e - IN) / HOLD) * Math.PI);
      foam = 1 - 0.3 * ((e - IN) / HOLD);
    } else {
      const k = Math.min(1, (e - IN - HOLD) / OUT);
      y = REACH - (REACH - SHORE + 30) * easeInOut(k);
      foam = 0.7 * (1 - k);
    }
    const pts = edge(y, ph, e < IN ? 1 : 0.7);
    const path = `M-10 -20L410 -20${line([...pts].reverse()).replace(/^M/, "L")}Z`;
    shape.setAttribute("d", path);
    foamSoft.setAttribute("d", line(pts, -2));
    foamLine.setAttribute("d", line(pts));
    bubbles.setAttribute("d", line(pts, -9));
    foamSoft.style.opacity = String(0.85 * foam);
    foamLine.style.opacity = String(foam);
    bubbles.style.opacity = String(0.8 * foam);
    if (e >= IN && !peak) {
      // the wet band: from the sea's edge down to where this wave reached
      peak = `M-10 ${SHORE + 20}L410 ${SHORE + 20}${line([...pts].reverse()).replace(/^M/, "L")}Z`;
      wet.setAttribute("d", peak);
      wet.classList.add("is-on");
    }
    if (e < total) id = requestAnimationFrame(frame);
    else {
      shape.setAttribute("d", "M0 -20H400V-20H0Z");
      onBack();
      window.setTimeout(() => wet.classList.remove("is-on"), 1200);
    }
  };
  id = requestAnimationFrame(frame);
  return id;
}
