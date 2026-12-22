import type { CeremonyKind } from "@/lib/premium/content";

/** Small line icons for the ceremony cards. Drawn in currentColor. */
export function CeremonyIcon({ kind }: { kind: CeremonyKind }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "haldi":
      // turmeric bowl with a sprig
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path {...p} d="M8 24h32c0 9-7 15-16 15S8 33 8 24Z" />
          <path {...p} d="M14 24c2-3 6-4 10-4s8 1 10 4" />
          <path {...p} d="M24 20c0-6 3-10 8-12M30 10c2 0 4 1 5 3-2 1-4 0-5-3Z" />
          <path {...p} d="M18 39h12" />
        </svg>
      );
    case "mehendi":
      // hand with a henna flower
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path {...p} d="M17 42V22M17 22v-9a2 2 0 0 1 4 0v8M21 21V10a2 2 0 0 1 4 0v11M25 21v-9a2 2 0 0 1 4 0v10M29 22v-6a2 2 0 0 1 4 0v12c0 8-4 14-11 14h-1c-4 0-6-3-8-6l-4-7a2 2 0 0 1 3-2l4 4" />
          <circle {...p} cx="25" cy="31" r="2.2" />
          <path {...p} d="M25 26.5v1.6M25 33.9v1.6M20.5 31h1.6M27.9 31h1.6" />
        </svg>
      );
    case "sangeet":
      // dholak drum
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <ellipse {...p} cx="10" cy="24" rx="4" ry="10" />
          <ellipse {...p} cx="38" cy="24" rx="4" ry="10" />
          <path {...p} d="M10 14c9-3 19-3 28 0M10 34c9 3 19 3 28 0" />
          <path {...p} d="m12 15 6 18m0-18 6 18m0-18 6 18m0-18 6 18" />
        </svg>
      );
    case "wedding":
      // sacred fire (agni) in a havan kund
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path {...p} d="M24 8c4 6 9 9 9 16a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-9 2-13Z" />
          <path {...p} d="M24 22c2 2 3 4 3 6a3 3 0 0 1-6 0c0-2 1-4 3-6Z" />
          <path {...p} d="M8 36h32l-3 6H11l-3-6Z" />
        </svg>
      );
    case "other":
      // a lit diya
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path {...p} d="M6 28c4 3 11 4 18 4s14-1 18-4c-1 8-8 13-18 13S7 36 6 28Z" />
          <path {...p} d="M24 8c4 5 6 8 6 12a6 6 0 0 1-12 0c0-4 2-7 6-12Z" />
          <path {...p} d="M24 26v6" />
        </svg>
      );
    case "reception":
      // two glasses
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path {...p} d="M12 8h10l-1 10a4 4 0 0 1-8 0L12 8ZM17 22v14M13 36h8" />
          <path {...p} d="M27 8h10l-1 10a4 4 0 0 1-8 0L27 8ZM32 22v14M28 36h8" />
          <path {...p} d="M24 4v3M20 5l1.5 2.5M28 5l-1.5 2.5" />
        </svg>
      );
  }
}

/** Gold lotus divider between sections. */
export function Divider() {
  return (
    <svg className="pv-divider" viewBox="0 0 320 32" aria-hidden="true">
      <defs>
        <linearGradient id="pvDivGold" x1="0" x2="1">
          <stop offset="0" stopColor="#b8892e" stopOpacity="0" />
          <stop offset=".35" stopColor="#c9a24a" />
          <stop offset=".5" stopColor="#f3d99b" />
          <stop offset=".65" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#b8892e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 16h128M192 16h128" stroke="url(#pvDivGold)" strokeWidth="1.2" />
      <g fill="none" stroke="#c9a24a" strokeWidth="1.3">
        <path d="M160 4c5 5 7 9 7 13s-3 8-7 10c-4-2-7-6-7-10s2-8 7-13Z" />
        <path d="M152 12c-7-1-12 1-14 5 3 4 9 7 16 7" />
        <path d="M168 12c7-1 12 1 14 5-3 4-9 7-16 7" />
        <circle cx="134" cy="16" r="1.8" fill="#c9a24a" />
        <circle cx="186" cy="16" r="1.8" fill="#c9a24a" />
      </g>
    </svg>
  );
}

/** Wax seal with the couple's monogram. */
export function WaxSeal({ monogram, color }: { monogram: string; color: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="pvSealFill" cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".25" stopColor={color} />
          <stop offset="1" stopColor="#3a0508" />
        </radialGradient>
        <linearGradient id="pvSealGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa0" />
          <stop offset=".5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
      </defs>
      <path
        fill="url(#pvSealFill)"
        d="M50 3c6 0 8 4 13 5s9-1 12 3 2 8 5 12 7 5 8 10-2 8-1 13 4 9 2 14-7 5-9 9-1 9-5 12-9 0-13 2-7 6-12 6-8-4-13-5-9 1-12-3-2-8-5-12-7-5-8-10 2-8 1-13-4-9-2-14 7-5 9-9 1-9 5-12 9 0 13-2 7-6 12-6Z"
      />
      <circle cx="50" cy="50" r="31" fill="none" stroke="url(#pvSealGold)" strokeWidth="2" opacity=".9" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="url(#pvSealGold)" strokeWidth=".8" strokeDasharray="2 3" opacity=".8" />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontWeight="600"
        fontSize="25"
        letterSpacing="1"
        fill="#f6dfa0"
        stroke="#5a0d10"
        strokeWidth=".4"
      >
        {monogram.trim().split(/\s+/).join(" · ")}
      </text>
    </svg>
  );
}

/** Brass ring handle for the doors. */
export function DoorRing() {
  return (
    <svg viewBox="0 0 40 60" aria-hidden="true">
      <defs>
        <linearGradient id="pvBrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7ad" />
          <stop offset=".5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#6e4b14" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="12" r="9" fill="url(#pvBrass)" />
      <circle cx="20" cy="12" r="4" fill="#5a3a0e" />
      <circle cx="20" cy="36" r="15" fill="none" stroke="url(#pvBrass)" strokeWidth="4" />
    </svg>
  );
}
