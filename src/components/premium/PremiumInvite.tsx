"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { PremiumTheme } from "@/lib/premium/themes";
import { ceremonyColors, type Ceremony, type InvitationContent } from "@/lib/premium/content";
import { CeremonyIcon, Divider, DoorRing, WaxSeal } from "./icons";
import PetalCanvas from "./PetalCanvas";
import SandHero from "./SandHero";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/tiro-devanagari-hindi/400.css";
import "./premium.css";

type Stage = "sealed" | "unsealing" | "doors" | "opening" | "film" | "ganesh" | "main";

interface Props {
  theme: PremiumTheme;
  content: InvitationContent;
  guest: string;
  /** Demo pages show the "make yours" bar and the try-your-names sheet. */
  demo?: { ctaHref: string };
  /** Shown inside another page (the home page's phone frame): links open in the whole window. */
  embedded?: boolean;
}

/*
 * Dates are written by hand, not with Intl: the server (Node) and phones format "am/AM" and
 * spacing differently, which makes React's hydration fail. Times are shown in India time.
 */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST_MS = 330 * 60_000;
function ist(d: Date) {
  const x = new Date(d.getTime() + IST_MS);
  return { day: x.getUTCDay(), date: x.getUTCDate(), month: x.getUTCMonth(), h: x.getUTCHours(), m: x.getUTCMinutes() };
}
const fmtWeekday = (d: Date) => DAYS[ist(d).day];
const fmtDate = (d: Date) => String(ist(d).date);
const fmtMonth = (d: Date) => MONTHS[ist(d).month];
const fmtDay = (d: Date) => `${fmtWeekday(d)}, ${fmtDate(d)} ${fmtMonth(d)}`;
function fmtTime(d: Date) {
  const { h, m } = ist(d);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** The whole premium invitation: envelope → doors → Ganesh → the invitation pages. */
export default function PremiumInvite({ theme: baseTheme, content, guest, demo, embedded = false }: Props) {
  // Without the invocation the theme simply has no Ganesh screen.
  const blessed = content.invocation !== false;
  const theme = useMemo(() => (blessed ? baseTheme : { ...baseTheme, art: { ...baseTheme.art, ganesh: null } }), [baseTheme, blessed]);
  const [stage, setStage] = useState<Stage>("sealed");
  const [burst, setBurst] = useState(0);
  const [introMounted, setIntroMounted] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const first = content.firstName === "groom" ? content.groom : content.bride;
  const second = content.firstName === "groom" ? content.bride : content.groom;

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  // Phone tilt and mouse move nudge the hero layers (parallax).
  useTilt(rootRef);

  // No scrolling while the opening plays.
  useEffect(() => {
    const lock = stage !== "main";
    document.documentElement.classList.toggle("pv-lock", lock);
    return () => document.documentElement.classList.remove("pv-lock");
  }, [stage]);

  const open = useCallback(() => {
    if (stage !== "sealed") return;
    askTiltPermission();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage("main");
      setIntroMounted(false);
      return;
    }
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    if (theme.opening.kind === "video") {
      // the clip plays; finishFilm() moves on when it ends (or after its length, if a phone stalls it)
      setStage("film");
      at(theme.opening.seconds * 1000 + 2500, finishFilm);
      return;
    }
    setStage("unsealing");
    at(1500, () => setStage("doors"));
    at(2300, () => {
      setStage("opening");
      setBurst((b) => b + 1);
    });
    if (theme.art.ganesh) {
      at(4200, () => setStage("ganesh"));
      at(6600, () => setStage("main"));
      at(7600, () => setIntroMounted(false));
    } else {
      at(4300, () => setStage("main"));
      at(5300, () => setIntroMounted(false));
    }
  }, [stage, theme]); // eslint-disable-line react-hooks/exhaustive-deps

  const filmDone = useRef(false);
  /** After a video opening: Ganesh (if the theme has one), then the invitation. */
  const finishFilm = useCallback(() => {
    if (filmDone.current) return;
    filmDone.current = true;
    clearTimers();
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    if (theme.art.ganesh) {
      setStage("ganesh");
      at(2600, () => {
        setStage("main");
        setBurst((b) => b + 1);
      });
      at(3600, () => setIntroMounted(false));
    } else {
      setStage("main");
      setBurst((b) => b + 1);
      at(1000, () => setIntroMounted(false));
    }
  }, [theme]);

  const skip = () => {
    filmDone.current = true; // a clip ending after Skip must not bring the Ganesh screen back
    clearTimers();
    setStage("main");
    timers.current.push(window.setTimeout(() => setIntroMounted(false), 900));
  };

  const vars = {
    "--pv-deep": theme.colors.deep,
    "--pv-deep2": theme.colors.deep2,
    "--pv-seal": theme.colors.seal,
    "--pv-paper": theme.colors.paper,
    "--pv-ink": theme.colors.ink,
    "--pv-focus": theme.focus ?? 0.56,
  } as CSSProperties;

  return (
    <div ref={rootRef} className="pv-root" style={vars} data-stage={stage}>
      {/* soft, blurred art fills the sides on wide screens */}
      <div className="pv-backdrop" style={{ backgroundImage: `url(${theme.art.hero})` }} aria-hidden="true" />

      <div className="pv-frame">
        {introMounted && (
          <Intro
            stage={stage}
            theme={theme}
            content={content}
            guest={guest}
            onOpen={open}
            onSkip={skip}
            onFilmEnd={finishFilm}
          />
        )}

        <main className="pv-main" aria-hidden={stage !== "main"}>
          {theme.finale?.kind === "sand" ? (
            <SandHero still={theme.finale.still} first={first} second={second} dateIso={content.mainDate} city={content.city} play={stage === "main"} invocation={blessed} />
          ) : (
            <Hero theme={theme} content={content} first={first} second={second} play={stage === "main"} burst={burst} />
          )}
          <Countdown dateIso={content.countdownTo ?? content.mainDate} />
          <InvitationText content={content} guest={guest} first={first} second={second} />
          {content.ceremonies.length > 0 && <Ceremonies list={content.ceremonies} />}
          {content.venue.name && <Venue theme={theme} content={content} />}
          {(content.blessing.from || content.blessing.text) && <Blessing content={content} />}
          <Closing theme={theme} content={content} embedded={embedded} />
          {demo && <div className="pv-demo-space" />}
        </main>

        {demo && stage === "main" && <DemoBar theme={theme} ctaHref={demo.ctaHref} content={content} guest={guest} />}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- intro */

function Intro({
  stage,
  theme,
  content,
  guest,
  onOpen,
  onSkip,
  onFilmEnd,
}: {
  stage: Stage;
  theme: PremiumTheme;
  content: InvitationContent;
  guest: string;
  onOpen: () => void;
  onSkip: () => void;
  onFilmEnd: () => void;
}) {
  if (theme.opening.kind === "video") {
    return <FilmIntro stage={stage} theme={theme} opening={theme.opening} content={content} guest={guest} onOpen={onOpen} onSkip={onSkip} onEnd={onFilmEnd} />;
  }
  const showEnvelope = stage === "sealed" || stage === "unsealing";
  const showDoors = stage === "doors" || stage === "opening" || stage === "ganesh" || stage === "main";
  return (
    <div className={`pv-intro ${stage === "main" ? "is-leaving" : ""}`} role="dialog" aria-label="Wedding invitation">
      {/* Ganesh waits behind the doors */}
      {theme.art.ganesh && (
        <div className={`pv-ganesh ${stage === "opening" || stage === "ganesh" || stage === "main" ? "is-on" : ""}`}>
          <div className="pv-ganesh-ring">
            <div className="pv-ganesh-halo" style={{ backgroundImage: "url(/images/mandala.webp)" }} />
            <div className="pv-ganesh-img">
              <Image src={theme.art.ganesh} alt="Lord Ganesh" fill sizes="220px" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <p className="pv-deva pv-ganesh-line">॥ श्री गणेशाय नमः ॥</p>
          <p className="pv-ganesh-sub">With the blessings of Lord Ganesh</p>
        </div>
      )}

      {showDoors && (
        <div className={`pv-doors ${stage === "doors" ? "" : "is-open"}`}>
          <div className="pv-light" />
          <div className="pv-door pv-door-l" style={{ backgroundImage: `url(${theme.art.doors})` }}>
            <span className="pv-door-ring">
              <DoorRing />
            </span>
          </div>
          <div className="pv-door pv-door-r" style={{ backgroundImage: `url(${theme.art.doors})` }}>
            <span className="pv-door-ring">
              <DoorRing />
            </span>
          </div>
        </div>
      )}

      {showEnvelope && (
        <div className={`pv-env-stage ${stage === "unsealing" ? "is-opening" : ""}`}>
          <p className="pv-kicker">A special invitation for</p>
          <h1 className="pv-guest">{guest}</h1>
          <div className="pv-env">
            <div className="pv-env-back" />
            <div className="pv-env-card" style={{ backgroundImage: `url(${theme.art.doors})` }} />
            <div className="pv-env-front">
              <span className="pv-env-to">
                {content.groom} &amp; {content.bride}
              </span>
            </div>
            <div className="pv-env-flap" />
            <button type="button" className="pv-seal" onClick={onOpen} aria-label="Break the seal to open the invitation">
              <WaxSeal monogram={content.monogram} color={theme.colors.seal} />
            </button>
          </div>
          <p className="pv-hint">Tap the seal to open</p>
        </div>
      )}

      {stage !== "sealed" && stage !== "main" && (
        <button type="button" className="pv-skip" onClick={onSkip}>
          Skip
        </button>
      )}
    </div>
  );
}

/** A Veo opening: the first frame with the family's name, then the clip plays full screen. */
function FilmIntro({
  stage,
  theme,
  opening,
  content,
  guest,
  onOpen,
  onSkip,
  onEnd,
}: {
  stage: Stage;
  theme: PremiumTheme;
  opening: Extract<PremiumTheme["opening"], { kind: "video" }>;
  content: InvitationContent;
  guest: string;
  onOpen: () => void;
  onSkip: () => void;
  onEnd: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const broken = useRef(false);
  useEffect(() => {
    if (stage !== "film") return;
    const v = video.current;
    if (!v || broken.current) return onEnd();
    v.currentTime = 0;
    v.play().catch(() => onEnd());
  }, [stage, onEnd]);
  const playing = stage !== "sealed";
  return (
    <div
      className={`pv-intro pv-film-intro ${stage === "main" ? "is-leaving" : ""}`}
      role="dialog"
      aria-label="Wedding invitation"
      style={{ backgroundImage: `url(${theme.art.hero})` }}
    >
      <video
        ref={video}
        className={`pv-film ${playing ? "is-on" : ""}`}
        src={opening.src}
        poster={opening.poster}
        muted
        playsInline
        preload="auto"
        onEnded={onEnd}
        onError={() => {
          // a clip that can't load must not leave the guest on a blank screen
          broken.current = true;
          if (stage === "film") onEnd();
        }}
        aria-hidden="true"
      />
      {!playing && (
        <div className="pv-film-cover">
          <p className="pv-kicker">A special invitation for</p>
          <h1 className="pv-guest">{guest}</h1>
          <p className="pv-film-couple">
            {content.groom} &amp; {content.bride}
          </p>
          <button type="button" className="pv-film-open" onClick={onOpen}>
            <span>Tap to open</span>
          </button>
          <p className="pv-hint">{opening.label}</p>
        </div>
      )}
      {theme.art.ganesh && (
        <div className={`pv-ganesh pv-ganesh-solid ${stage === "ganesh" || stage === "main" ? "is-on" : ""}`}>
          <div className="pv-ganesh-ring">
            <div className="pv-ganesh-halo" style={{ backgroundImage: "url(/images/mandala.webp)" }} />
            <div className="pv-ganesh-img">
              <Image src={theme.art.ganesh} alt="Lord Ganesh" fill sizes="220px" style={{ objectFit: "cover" }} />
            </div>
          </div>
          <p className="pv-deva pv-ganesh-line">॥ श्री गणेशाय नमः ॥</p>
          <p className="pv-ganesh-sub">With the blessings of Lord Ganesh</p>
        </div>
      )}
      {stage !== "sealed" && stage !== "main" && (
        <button type="button" className="pv-skip" onClick={onSkip}>
          Skip
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- hero */

function Hero({
  theme,
  content,
  first,
  second,
  play,
  burst,
}: {
  theme: PremiumTheme;
  content: InvitationContent;
  first: string;
  second: string;
  play: boolean;
  burst: number;
}) {
  return (
    <section className={`pv-hero ${play ? "is-playing" : ""}`}>
      <div className="pv-sky-fill" style={{ backgroundImage: `url(${theme.art.hero})` }} />
      <div className="pv-sky" style={{ backgroundImage: `url(${theme.art.hero})` }} />
      <div className="pv-layer pv-rays" />
      <Toran />
      <div className="pv-scrim" />
      <PetalCanvas burst={burst} />
      <div className="pv-hero-text">
        {content.invocation !== false && <p className="pv-deva pv-shubh">॥ शुभ विवाह ॥</p>}
        <p className="pv-together">Together with their families</p>
        <Names first={first} second={second} />
        <p className="pv-date">{content.mainDateLabel}</p>
        <p className="pv-city">{content.city}</p>
        <span className="pv-scroll" aria-hidden="true" />
      </div>
    </section>
  );
}

/** Names written in gold: the stroke draws first, then the fill shimmers in. */
function Names({ first, second }: { first: string; second: string }) {
  const fit = (name: string) => (name.length * 40 > 380 ? { textLength: 380, lengthAdjust: "spacingAndGlyphs" as const } : {});
  return (
    <h2 className="pv-names">
      <span className="sr-only">
        {first} and {second}
      </span>
      <svg viewBox="0 0 400 270" aria-hidden="true">
        <defs>
          <linearGradient id="pvGold" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#b8862b" />
            <stop offset=".35" stopColor="#f6dc95" />
            <stop offset=".5" stopColor="#fff4d1" />
            <stop offset=".65" stopColor="#e7c46e" />
            <stop offset="1" stopColor="#a8761f" />
            <animateTransform attributeName="gradientTransform" type="translate" values="-1 0; 1 0" dur="5s" repeatCount="indefinite" />
          </linearGradient>
        </defs>
        <text x="200" y="98" className="pv-name" {...fit(first)}>
          {first}
        </text>
        <text x="200" y="158" className="pv-amp">
          &amp;
        </text>
        <text x="200" y="240" className="pv-name pv-name-2" {...fit(second)}>
          {second}
        </text>
      </svg>
    </h2>
  );
}

/** Marigold strings hanging from the top edge. */
function Toran() {
  const strands = [5, 3, 4, 2, 4, 3, 5];
  return (
    <div className="pv-toran" aria-hidden="true">
      <div className="pv-toran-rope" />
      {strands.map((n, i) => (
        <div key={i} className="pv-strand" style={{ left: `${(i + 0.5) * (100 / strands.length)}%`, animationDelay: `${-i * 0.7}s` }}>
          {Array.from({ length: n }, (_, j) => (
            <span key={j} className="pv-flower" style={{ width: 26 - j * 2, height: 26 - j * 2 }} />
          ))}
          <span className="pv-leaf" />
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- countdown */

function Countdown({ dateIso }: { dateIso: string }) {
  const [left, setLeft] = useState<number[] | null>(null);
  useEffect(() => {
    const target = new Date(dateIso).getTime();
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setLeft([Math.floor(ms / 86_400_000), Math.floor(ms / 3_600_000) % 24, Math.floor(ms / 60_000) % 60, Math.floor(ms / 1000) % 60]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [dateIso]);
  const labels = ["Days", "Hours", "Minutes", "Seconds"];
  return (
    <section className="pv-count reveal" aria-label="Countdown to the wedding">
      <p className="pv-eyebrow">Counting down to forever</p>
      <div className="pv-count-row" role="timer">
        {labels.map((l, i) => (
          <div key={l} className="pv-count-cell">
            <span className="pv-count-num">{left ? String(left[i]).padStart(i ? 2 : 1, "0") : "–"}</span>
            <span className="pv-count-lab">{l}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- invitation */

function InvitationText({ content, guest, first, second }: { content: InvitationContent; guest: string; first: string; second: string }) {
  const firstFam = content.firstName === "groom" ? content.groomFamily : content.brideFamily;
  const secondFam = content.firstName === "groom" ? content.brideFamily : content.groomFamily;
  return (
    <section className="pv-paper pv-invite">
      <Reveal>
        {content.invocation !== false && <p className="pv-deva pv-invocation">॥ श्री गणेशाय नमः ॥</p>}
        <Divider />
        <p className="pv-dear">Dear {guest},</p>
        <p className="pv-body">
          With the blessings of our elders, we joyfully invite you and your family to celebrate the wedding of
        </p>
      </Reveal>
      <Reveal className="pv-pair">
        <div>
          <p className="pv-pair-name">{first}</p>
          <p className="pv-pair-fam">
            {firstFam.parents}
            <br />
            {firstFam.place}
          </p>
        </div>
        <span className="pv-pair-amp">&amp;</span>
        <div>
          <p className="pv-pair-name">{second}</p>
          <p className="pv-pair-fam">
            {secondFam.parents}
            <br />
            {secondFam.place}
          </p>
        </div>
      </Reveal>
      <Reveal>
        <p className="pv-body">
          on <strong>{content.mainDateLabel}</strong>{content.city && ` in ${content.city}`}. Your presence is the blessing we wish for most.
        </p>
        <Divider />
      </Reveal>
    </section>
  );
}

function Ceremonies({ list }: { list: Ceremony[] }) {
  return (
    <section className="pv-paper pv-cer">
      <Reveal>
        <p className="pv-eyebrow pv-eyebrow-ink">The celebrations</p>
        <h3 className="pv-h3 shimmer">Join us for every moment</h3>
      </Reveal>
      <div className="pv-cards">
        {list.map((c, i) => (
          <CeremonyCard key={`${i}-${c.kind}`} c={c} index={i} />
        ))}
      </div>
    </section>
  );
}

function CeremonyCard({ c, index }: { c: Ceremony; index: number }) {
  const col = ceremonyColors[c.kind];
  const start = new Date(c.start);
  const style = { "--band": col.band, "--soft": col.soft, "--cink": col.ink } as CSSProperties;
  return (
    <Reveal as="article" className="pv-card" style={{ ...style, transitionDelay: `${(index % 2) * 80}ms` }}>
      <div className="pv-card-band">
        <span className="pv-card-icon">
          <CeremonyIcon kind={c.kind} />
        </span>
        <div>
          <h4 className="pv-card-title">{c.title}</h4>
          <span className="pv-deva pv-card-deva">{c.titleDeva}</span>
        </div>
        <span className="pv-card-day">
          <b>{fmtDate(start)}</b>
          {fmtMonth(start)}
        </span>
      </div>
      <div className="pv-card-body">
        <p className="pv-card-when">
          {fmtDay(start)}{c.timeKnown === false ? "" : ` · ${fmtTime(start)}`}
        </p>
        {c.venue && <p className="pv-card-where">{c.venue}</p>}
        {c.note && <p className="pv-card-note">{c.note}</p>}
        {(c.dressCode.label || c.dressCode.colors.length > 0) && <div className="pv-dress">
          <span className="pv-dress-lab">Dress code</span>
          <span className="pv-swatches">
            {c.dressCode.colors.map((k) => (
              <i key={k} style={{ background: k }} />
            ))}
          </span>
          <span className="pv-dress-name">{c.dressCode.label}</span>
        </div>}
        <div className="pv-card-actions">
          <a href={icsHref(c)} download={`${c.kind}.ics`}>
            Add to calendar
          </a>
          {c.mapUrl && (
            <a href={c.mapUrl} target="_blank" rel="noopener noreferrer">
              Map
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function Venue({ theme, content }: { theme: PremiumTheme; content: InvitationContent }) {
  const map = content.venue.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.venue.mapQuery)}`;
  return (
    <section className="pv-venue">
      <div className="pv-venue-art" style={{ backgroundImage: `url(${theme.art.wide})` }} />
      <Reveal className="pv-venue-card">
        <p className="pv-eyebrow">The venue</p>
        <h3 className="pv-venue-name">{content.venue.name}</h3>
        <p className="pv-venue-addr">{content.venue.address}</p>
        <a className="pv-btn" href={map} target="_blank" rel="noopener noreferrer">
          Open in Google Maps
        </a>
      </Reveal>
    </section>
  );
}

function Blessing({ content }: { content: InvitationContent }) {
  return (
    <section className="pv-paper pv-bless">
      <Reveal>
        <div className="pv-diya">
          <Image src="/images/diya.webp" alt="" width={96} height={96} />
        </div>
        {content.blessing.from && <p className="pv-eyebrow pv-eyebrow-ink">With blessings from</p>}
        {content.blessing.from && <p className="pv-bless-from">{content.blessing.from}</p>}
        {content.blessing.text && <blockquote className="pv-bless-text">“{content.blessing.text}”</blockquote>}
      </Reveal>
    </section>
  );
}

function Closing({ theme, content, embedded }: { theme: PremiumTheme; content: InvitationContent; embedded: boolean }) {
  return (
    <section className="pv-close">
      <Reveal>
        {content.invocation !== false && (
          <p className="pv-deva pv-shloka">
            वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।<br />
            निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥
          </p>
        )}
        <Divider />
        <p className="pv-close-with">With love,</p>
        <p className="pv-close-sign">{content.signedBy}</p>
        <div className="pv-close-seal">
          <WaxSeal monogram={content.monogram} color={theme.colors.seal} />
        </div>
        <p className="pv-made">
          Invitation by{" "}
          <Link href="/" target={embedded ? "_top" : undefined}>
            PlanMyMarriage
          </Link>
        </p>
      </Reveal>
    </section>
  );
}

/* ---------------------------------------------------------------- demo bar */

function DemoBar({ theme, ctaHref, content, guest }: { theme: PremiumTheme; ctaHref: string; content: InvitationContent; guest: string }) {
  const [open, setOpen] = useState(false);
  // Appears once the guest scrolls past the names, so it never covers the opening screen.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const on = () => setShown(window.scrollY > window.innerHeight * 0.55);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <div className={`pv-demobar ${shown ? "is-shown" : ""}`}>
        <div>
          <b>{theme.name}</b>
          <span>Sample invitation</span>
        </div>
        <button type="button" onClick={() => setOpen(true)}>
          Try your names
        </button>
        <a href={ctaHref}>Get this</a>
      </div>
      {open && (
        <div className="pv-sheet" role="dialog" aria-label="Try your names" onClick={() => setOpen(false)}>
          <form method="get" className="pv-sheet-card" onClick={(e) => e.stopPropagation()}>
            <h3>See it with your names</h3>
            <label>
              Groom
              <input name="g" defaultValue={content.groom} maxLength={20} autoComplete="off" />
            </label>
            <label>
              Bride
              <input name="b" defaultValue={content.bride} maxLength={20} autoComplete="off" />
            </label>
            <label>
              Guest family on the envelope
              <input name="to" defaultValue={guest} maxLength={40} autoComplete="off" />
            </label>
            <div className="pv-sheet-actions">
              <button type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit">Show me</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- helpers */

/** Fades children up when they scroll into view. */
function Reveal({
  as: Tag = "div",
  className = "",
  style,
  children,
}: {
  as?: "div" | "article";
  className?: string;
  style?: CSSProperties;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={style}>
      {children}
    </Tag>
  );
}

function useTilt(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const set = (x: number, y: number) => {
      tx = Math.max(-1, Math.min(1, x));
      ty = Math.max(-1, Math.min(1, y));
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--tx", tx.toFixed(3));
        el.style.setProperty("--ty", ty.toFixed(3));
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      set(e.gamma / 25, (e.beta - 45) / 25);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/** iPhones only send tilt after the guest agrees; the seal tap is the moment to ask. */
function askTiltPermission() {
  const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
  if (D && typeof D.requestPermission === "function") D.requestPermission().catch(() => {});
}

function icsHref(c: Ceremony): string {
  const start = new Date(c.startsAtUtc ?? c.start);
  const end = new Date(start.getTime() + c.hours * 3_600_000);
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PlanMyMarriage//Invitation//EN",
    "BEGIN:VEVENT",
    `UID:${c.kind}-${z(start)}@planmymarriage`,
    `DTSTAMP:${z(start)}`,
    // no time yet: an all-day entry
    ...(c.timeKnown === false ? [`DTSTART;VALUE=DATE:${c.start.slice(0, 10).replace(/-/g, "")}`] : [`DTSTART:${z(start)}`, `DTEND:${z(end)}`]),
    `SUMMARY:${esc(c.title)}`,
    `LOCATION:${esc(c.venue)}`,
    `DESCRIPTION:${esc([c.note, c.dressCode.label && `Dress code: ${c.dressCode.label}`].filter(Boolean).join(" "))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}
