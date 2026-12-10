import { useId } from "react";
import type { EraStyle, IllustrationMotif } from "@/types/newspaper";

export interface ArchivalPlateProps {
  motif: IllustrationMotif;
  caption: string;
  eraStyle: EraStyle;
}

const PLATE_LABELS: Record<EraStyle, string> = {
  parchment: "TABULA I · WOODBLOCK FOLIO",
  victorian: "PLATE I · STEEL ENGRAVING",
  midcentury: "FIG. 1 · ARCHIVAL HALFTONE",
  latecentury: "WIREPHOTO · ARCHIVE PLATE",
  modern: "EDITION PLATE · VECTOR ETCHING",
};

const MOTIF_SUBLABELS: Record<IllustrationMotif, string> = {
  space: "ORBITAL SURVEY",
  treaty: "DIPLOMATIC ARCHIVE",
  empire: "IMPERIAL CHRONICLE",
  science: "NATURAL PHILOSOPHY",
  maritime: "ADMIRALTY TELEGRAPH",
  revolt: "DISPATCH FROM THE SQUARE",
  city: "METROPOLITAN PANORAMA",
  radio: "WIRELESS BROADCAST",
  globe: "WORLD CARTOGRAPHY",
};

export function ArchivalPlate({ motif, caption, eraStyle }: ArchivalPlateProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const skyHatchId = `sky-hatch-${uid}`;
  const diagHatchId = `diag-hatch-${uid}`;
  const halftoneId = `halftone-${uid}`;
  const crossHatchId = `cross-hatch-${uid}`;
  const frameClipId = `frame-clip-${uid}`;

  return (
    <figure className="mb-5">
      <div className="relative border border-[var(--rule-strong)] bg-[var(--paper-inset)] p-1.5 sm:p-2">
        {/* Engraved corner registration marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-[3px] -top-[3px] h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--rule-strong)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[3px] -top-[3px] h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--rule-strong)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--rule-strong)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--rule-strong)]"
        />

        {/* Inner hairline plate frame */}
        <div className="relative overflow-hidden border border-[var(--rule-strong)]/70 bg-[var(--paper-bg)]">
          {/* Top micro-folio header bar inside frame */}
          <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--paper-inset)]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            <span>{PLATE_LABELS[eraStyle]}</span>
            <span className="hidden sm:inline">{MOTIF_SUBLABELS[motif]}</span>
          </div>

          <svg
            viewBox="0 0 480 220"
            className="block h-auto w-full text-[var(--ink-primary)]"
            role="img"
            aria-label={caption}
          >
            <defs>
              {/* Horizontal copperplate sky engraving lines */}
              <pattern
                id={skyHatchId}
                width="8"
                height="4.5"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="2"
                  x2="8"
                  y2="2"
                  stroke="currentColor"
                  strokeWidth="0.65"
                  opacity="0.22"
                />
              </pattern>

              {/* Diagonal woodcut shadow hatching */}
              <pattern
                id={diagHatchId}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(42)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="1.05"
                  opacity="0.34"
                />
              </pattern>

              {/* Cross-hatch deep engraving */}
              <pattern
                id={crossHatchId}
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 0 L7 7 M7 0 L0 7"
                  stroke="currentColor"
                  strokeWidth="0.65"
                  opacity="0.26"
                />
              </pattern>

              {/* Newsprint halftone dot screen */}
              <pattern
                id={halftoneId}
                width="5"
                height="5"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1.6" cy="1.6" r="0.85" fill="currentColor" opacity="0.2" />
              </pattern>

              <clipPath id={frameClipId}>
                <rect x="6" y="6" width="468" height="208" />
              </clipPath>
            </defs>

            {/* Warm tinted newsprint background */}
            <rect x="0" y="0" width="480" height="220" fill="var(--paper-bg)" />

            <g clipPath={`url(#${frameClipId})`}>
              {motif === "space" && (
                <SpacePlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
              {motif === "science" && (
                <SciencePlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                  crossHatchId={crossHatchId}
                />
              )}
              {motif === "maritime" && (
                <MaritimePlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
              {motif === "treaty" && (
                <TreatyPlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
              {motif === "empire" && (
                <EmpirePlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                  crossHatchId={crossHatchId}
                />
              )}
              {motif === "revolt" && (
                <RevoltPlate
                  skyHatchId={skyHatchId}
                  halftoneId={halftoneId}
                  crossHatchId={crossHatchId}
                />
              )}
              {motif === "city" && (
                <CityPlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
              {motif === "radio" && (
                <RadioPlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
              {motif === "globe" && (
                <GlobePlate
                  skyHatchId={skyHatchId}
                  diagHatchId={diagHatchId}
                  halftoneId={halftoneId}
                />
              )}
            </g>

            {/* Inner engraved border rule */}
            <rect
              x="6"
              y="6"
              width="468"
              height="208"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.82"
            />
          </svg>
        </div>
      </div>

      {/* Archival serif caption */}
      <figcaption className="mt-2 flex items-start gap-2.5 border-l-2 border-[var(--accent)] pl-3 text-[13.5px] leading-snug italic text-[var(--ink-secondary)]">
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

interface PatternIds {
  skyHatchId: string;
  diagHatchId?: string;
  halftoneId: string;
  crossHatchId?: string;
}

/* ==========================================================================
   1. SPACE — Lunar Horizon, Lander, Crescent Earth, Orbital Ring & Steaming Samovar
   ========================================================================== */
function SpacePlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      {/* Deep engraved lunar cosmos */}
      <rect x="6" y="6" width="468" height="148" fill="currentColor" opacity="0.9" />
      <rect x="6" y="6" width="468" height="148" fill={`url(#${skyHatchId})`} opacity="0.3" />

      {/* Engraved starfield & celestial cross-stars */}
      {[
        [36, 26, 1.3], [74, 44, 0.9], [118, 22, 1.4], [164, 52, 0.9],
        [204, 28, 1.1], [244, 18, 1.5], [296, 34, 1.0], [342, 20, 1.3],
        [418, 30, 1.2], [446, 56, 1.0], [52, 78, 0.9], [142, 86, 1.0],
        [282, 70, 0.9], [434, 96, 1.2], [22, 108, 1.0], [224, 62, 1.1],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="var(--paper-bg)" opacity="0.86" />
      ))}
      {/* Engraved 4-point celestial sparkles */}
      <g stroke="var(--paper-bg)" strokeWidth="0.9" opacity="0.85">
        <path d="M118 16 V28 M112 22 H124" />
        <path d="M244 13 V23 M239 18 H249" />
        <path d="M418 25 V35 M413 30 H423" />
      </g>

      {/* Sweeping orbital ring & transit trajectory */}
      <ellipse
        cx="250"
        cy="158"
        rx="246"
        ry="98"
        fill="none"
        stroke="var(--plate-tint)"
        strokeWidth="1.4"
        strokeDasharray="6 4"
        opacity="0.85"
      />
      <ellipse
        cx="250"
        cy="162"
        rx="236"
        ry="88"
        fill="none"
        stroke="var(--paper-bg)"
        strokeWidth="0.7"
        opacity="0.4"
      />
      {/* Tiny orbital relay satellite on trajectory */}
      <g transform="translate(262, 61) rotate(-12)">
        <rect x="-11" y="-2" width="7" height="4" fill="var(--paper-bg)" />
        <rect x="4" y="-2" width="7" height="4" fill="var(--paper-bg)" />
        <circle cx="0" cy="0" r="3" fill="var(--plate-tint)" stroke="var(--paper-bg)" strokeWidth="0.9" />
      </g>

      {/* Crescent Earth rising above the Sea of Tranquility */}
      <g transform="translate(376, 62)">
        <circle cx="0" cy="0" r="26" fill="var(--paper-bg)" />
        {/* Engraved continents on lit crescent */}
        <path
          d="M-16 -12 Q-8 -16 -3 -9 Q-7 -2 -14 -4 Z M-20 4 Q-12 2 -9 10 Q-15 15 -21 10 Z"
          fill="currentColor"
          opacity="0.45"
        />
        {/* Shadow terminator creating crisp crescent */}
        <circle cx="9" cy="-4" r="24" fill="currentColor" opacity="0.92" />
        <circle cx="0" cy="0" r="26" fill="none" stroke="var(--paper-bg)" strokeWidth="1" opacity="0.85" />
        {/* Thin orbital halo around Earth */}
        <ellipse
          cx="0"
          cy="0"
          rx="36"
          ry="10"
          transform="rotate(-24)"
          fill="none"
          stroke="var(--plate-tint)"
          strokeWidth="1.1"
          opacity="0.9"
        />
      </g>

      {/* Distant lunar mountain ridge */}
      <path
        d="M6 154 L46 138 L86 146 L132 130 L176 142 L226 136 L278 148 L338 134 L394 144 L446 132 L474 144 L474 166 L6 166 Z"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M6 154 L46 138 L86 146 L132 130 L176 142 L226 136 L278 148 L338 134 L394 144 L446 132 L474 144 L474 166 L6 166 Z"
        fill={`url(#${diagHatchId})`}
        opacity="0.7"
      />

      {/* Foreground lunar plain */}
      <path
        d="M6 158 Q140 146 250 154 Q370 162 474 150 L474 214 L6 214 Z"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M6 158 Q140 146 250 154 Q370 162 474 150 L474 214 L6 214 Z"
        fill={`url(#${halftoneId})`}
      />

      {/* Stippled lunar craters */}
      <g fill="none" stroke="currentColor">
        <ellipse cx="72" cy="186" rx="34" ry="8" strokeWidth="1.2" fill="var(--paper-inset)" />
        <path d="M40 186 Q72 193 104 186" fill={`url(#${diagHatchId})`} strokeWidth="0.9" />
        <ellipse cx="402" cy="188" rx="44" ry="10" strokeWidth="1.2" fill="var(--paper-inset)" />
        <path d="M362 188 Q402 197 442 188" fill={`url(#${diagHatchId})`} strokeWidth="0.9" />
        <ellipse cx="182" cy="199" rx="18" ry="4.5" strokeWidth="1" />
        <ellipse cx="304" cy="202" rx="22" ry="5" strokeWidth="1" />
      </g>

      {/* Detailed Lunar Lander (left-center) */}
      <g transform="translate(112, 134)">
        {/* Long ground shadow */}
        <ellipse cx="0" cy="36" rx="46" ry="5" fill="currentColor" opacity="0.22" />
        {/* Landing legs & footpads */}
        <path
          d="M-16 14 L-38 35 M16 14 L38 35 M0 16 L0 36 M-28 24 L-12 20 M28 24 L12 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="-38" cy="36" rx="7" ry="2.2" fill="currentColor" />
        <ellipse cx="38" cy="36" rx="7" ry="2.2" fill="currentColor" />
        <ellipse cx="0" cy="36" rx="6" ry="2" fill="currentColor" />
        {/* Descent stage octagon */}
        <polygon
          points="-22,2 22,2 26,16 -26,16"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <polygon points="-22,2 22,2 26,16 -26,16" fill={`url(#${diagHatchId})`} />
        <line x1="-10" y1="2" x2="-10" y2="16" stroke="currentColor" strokeWidth="1.2" />
        <line x1="10" y1="2" x2="10" y2="16" stroke="currentColor" strokeWidth="1.2" />
        {/* Ascent cabin */}
        <polygon
          points="-16,-18 14,-18 20,-4 16,2 -18,2 -20,-6"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        {/* Triangular windows */}
        <polygon points="-10,-12 -2,-12 -6,-5" fill="currentColor" />
        <polygon points="2,-12 10,-12 6,-5" fill="currentColor" />
        {/* Parabolic dish & RCS thrusters */}
        <line x1="4" y1="-18" x2="9" y2="-28" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3 -29 Q11 -34 16 -25" fill="none" stroke="var(--paper-bg)" strokeWidth="2.4" />
        <path d="M3 -29 Q11 -34 16 -25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </g>

      {/* Centerpiece: Steaming Lunar Samovar / Tea Kettle & Twin Flags */}
      <g transform="translate(262, 162)">
        {/* Two planted flags flanking the tea table */}
        {/* Left flag */}
        <line x1="-42" y1="8" x2="-42" y2="-36" stroke="currentColor" strokeWidth="1.8" />
        <rect
          x="-42"
          y="-36"
          width="24"
          height="14"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <line x1="-42" y1="-31" x2="-18" y2="-31" stroke="currentColor" strokeWidth="1.1" />
        <line x1="-42" y1="-26" x2="-18" y2="-26" stroke="currentColor" strokeWidth="1.1" />
        <rect x="-42" y="-36" width="10" height="8" fill="currentColor" />

        {/* Right flag (era crimson accent) */}
        <line x1="42" y1="8" x2="42" y2="-36" stroke="currentColor" strokeWidth="1.8" />
        <rect
          x="18"
          y="-36"
          width="24"
          height="14"
          fill="var(--plate-tint)"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <circle cx="34" cy="-29" r="2.8" fill="none" stroke="var(--paper-bg)" strokeWidth="1.2" />

        {/* Thermal instrument crate / tea table */}
        <rect
          x="-16"
          y="0"
          width="32"
          height="14"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line x1="-16" y1="5" x2="16" y2="5" stroke="currentColor" strokeWidth="0.9" />
        <line x1="0" y1="0" x2="0" y2="14" stroke="currentColor" strokeWidth="0.9" />

        {/* Ornate Samovar / Kettle Silhouette */}
        <path
          d="M-6 0 L-9 -12 Q-10 -20 0 -22 Q10 -20 9 -12 L6 0 Z"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        {/* Samovar handles & crown */}
        <path d="M-9 -15 C-15 -15 -15 -7 -8 -7" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M9 -15 C15 -15 15 -7 8 -7" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <rect x="-4" y="-27" width="8" height="5" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.1" />
        {/* Rising engraved steam curls reaching into cosmos */}
        <path
          d="M-2 -30 C-7 -40 4 -48 -3 -58 M3 -31 C8 -42 -2 -51 5 -62"
          fill="none"
          stroke="var(--paper-bg)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M0 -30 C-4 -38 5 -45 0 -54"
          fill="none"
          stroke="var(--plate-tint)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Two silhouetted explorers raising cups */}
        {/* Left astronaut */}
        <g transform="translate(-26, 2)">
          <circle cx="0" cy="-16" r="5.5" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.6" />
          <path d="M-2 -17 H3" stroke="currentColor" strokeWidth="2.2" />
          <rect x="-5.5" y="-10" width="11" height="14" rx="2" fill="currentColor" />
          <rect x="-9" y="-9" width="3.5" height="10" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
          <line x1="-2.5" y1="4" x2="-4" y2="14" stroke="currentColor" strokeWidth="2.6" />
          <line x1="2.5" y1="4" x2="4" y2="14" stroke="currentColor" strokeWidth="2.6" />
          <line x1="5" y1="-6" x2="11" y2="-9" stroke="currentColor" strokeWidth="2" />
        </g>
        {/* Right cosmonaut */}
        <g transform="translate(26, 2)">
          <circle cx="0" cy="-16" r="5.5" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.6" />
          <path d="M-3 -17 H2" stroke="currentColor" strokeWidth="2.2" />
          <rect x="-5.5" y="-10" width="11" height="14" rx="2" fill="currentColor" />
          <rect x="5.5" y="-9" width="3.5" height="10" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
          <line x1="-2.5" y1="4" x2="-4" y2="14" stroke="currentColor" strokeWidth="2.6" />
          <line x1="2.5" y1="4" x2="4" y2="14" stroke="currentColor" strokeWidth="2.6" />
          <line x1="-5" y1="-6" x2="-11" y2="-9" stroke="currentColor" strokeWidth="2" />
        </g>
      </g>
    </g>
  );
}

/* ==========================================================================
   2. SCIENCE — Pharos of Alexandria Lighthouse, Great Library & Bronze Press Gears
   ========================================================================== */
function SciencePlate({ skyHatchId, diagHatchId, halftoneId, crossHatchId }: PatternIds) {
  return (
    <g>
      {/* Engraved Mediterranean sky */}
      <rect x="6" y="6" width="468" height="156" fill={`url(#${skyHatchId})`} />

      {/* Dramatic Pharos beacon rays radiating across the sky */}
      <g fill="var(--plate-tint)" opacity="0.16">
        <polygon points="348,46 6,6 6,54" />
        <polygon points="348,46 6,78 6,112" />
        <polygon points="348,46 130,6 205,6" />
        <polygon points="348,46 474,10 474,48" />
        <polygon points="348,46 474,76 474,108" />
      </g>
      <g stroke="var(--plate-tint)" strokeWidth="0.9" opacity="0.55">
        <line x1="348" y1="46" x2="18" y2="16" />
        <line x1="348" y1="46" x2="18" y2="86" />
        <line x1="348" y1="46" x2="185" y2="10" />
        <line x1="348" y1="46" x2="468" y2="22" />
        <line x1="348" y1="46" x2="468" y2="88" />
      </g>

      {/* Harbor sea & carved wave lines */}
      <rect x="6" y="156" width="468" height="58" fill={`url(#${halftoneId})`} />
      <g stroke="currentColor" strokeWidth="1" opacity="0.45" fill="none">
        <path d="M12 164 Q42 160 72 164 T132 164 T192 164 T252 164 T312 164 T372 164 T432 164 T472 164" />
        <path d="M22 174 Q58 170 94 174 T166 174 T238 174 T310 174 T382 174 T468 174" />
        <path d="M16 186 Q60 182 104 186 T192 186 T280 186 T368 186 T466 186" />
      </g>

      {/* Left: Classical Great Library Colonnade */}
      <g transform="translate(18, 86)">
        {/* Steps & plinth */}
        <rect x="0" y="64" width="166" height="10" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.4" />
        <rect x="6" y="58" width="154" height="6" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
        {/* Recessed shadow hall */}
        <rect x="14" y="18" width="138" height="40" fill={`url(#${crossHatchId})`} stroke="currentColor" strokeWidth="1.2" />
        {/* Classical columns */}
        {[20, 42, 64, 86, 108, 130, 146].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="18" width="6" height="40" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
            <rect x={x - 4.5} y="16" width="9" height="3" fill="currentColor" />
          </g>
        ))}
        {/* Pediment & entablature */}
        <rect x="6" y="11" width="154" height="6" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.4" />
        <polygon
          points="2,11 83,-18 164,11"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <polygon points="18,8 83,-12 148,8" fill={`url(#${diagHatchId})`} stroke="currentColor" strokeWidth="1" />
        {/* Scroll medallion inside pediment */}
        <circle cx="83" cy="1" r="4.5" fill="var(--plate-tint)" />
      </g>

      {/* Right-Center: Pharos Lighthouse of Alexandria */}
      <g transform="translate(348, 160)">
        {/* Harbor jetty */}
        <path d="M-46 6 L46 6 L54 -4 L-54 -4 Z" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.5" />
        <path d="M-46 6 L46 6 L54 -4 L-54 -4 Z" fill={`url(#${diagHatchId})`} />
        {/* Tier 1: Square monumental base */}
        <polygon points="-28,-4 28,-4 22,-56 -22,-56" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.8" />
        <polygon points="0,-4 28,-4 22,-56 0,-56" fill={`url(#${diagHatchId})`} />
        <line x1="-25" y1="-22" x2="25" y2="-22" stroke="currentColor" strokeWidth="1" />
        <line x1="-24" y1="-39" x2="24" y2="-39" stroke="currentColor" strokeWidth="1" />
        {/* Tier 2: Octagonal mid-tower */}
        <polygon points="-17,-56 17,-56 13,-94 -13,-94" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.6" />
        <polygon points="0,-56 17,-56 13,-94 0,-94" fill={`url(#${diagHatchId})`} />
        {/* Tier 3: Lantern rotunda */}
        <rect x="-11" y="-114" width="22" height="20" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.5" />
        <line x1="-6" y1="-114" x2="-6" y2="-94" stroke="currentColor" strokeWidth="1.3" />
        <line x1="6" y1="-114" x2="6" y2="-94" stroke="currentColor" strokeWidth="1.3" />
        {/* Blazing bronze mirror fire */}
        <circle cx="0" cy="-106" r="7" fill="var(--plate-tint)" />
        <circle cx="0" cy="-106" r="3.5" fill="var(--paper-bg)" />
        {/* Cupola dome */}
        <path d="M-12 -114 Q0 -132 12 -114 Z" fill="currentColor" />
        <line x1="0" y1="-124" x2="0" y2="-136" stroke="currentColor" strokeWidth="1.6" />
      </g>

      {/* Foreground Centerpiece: Interlocking Bronze Printing Press Gears & Unrolled Scroll */}
      <g transform="translate(226, 152)">
        {/* Protective light paper aura behind mechanism */}
        <circle cx="0" cy="0" r="46" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
        {/* Large Bronze Gear */}
        <g stroke="currentColor" fill="var(--paper-bg)">
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="-4"
              y="-43"
              width="8"
              height="10"
              transform={`rotate(${i * 30})`}
              fill="currentColor"
            />
          ))}
          <circle cx="0" cy="0" r="35" strokeWidth="2.4" fill="var(--paper-bg)" />
          <circle cx="0" cy="0" r="27" strokeWidth="1.4" fill={`url(#${diagHatchId})`} />
          <circle cx="0" cy="0" r="10" strokeWidth="2" fill="var(--plate-tint)" />
          {/* Gear spokes */}
          <line x1="-27" y1="0" x2="27" y2="0" strokeWidth="3.5" />
          <line x1="0" y1="-27" x2="0" y2="27" strokeWidth="3.5" />
          <circle cx="0" cy="0" r="4.5" fill="var(--paper-bg)" strokeWidth="1.5" />
        </g>

        {/* Secondary meshing gear */}
        <g transform="translate(46, 20)" stroke="currentColor">
          {Array.from({ length: 8 }).map((_, i) => (
            <rect
              key={i}
              x="-3"
              y="-24"
              width="6"
              height="7"
              transform={`rotate(${i * 45 + 15})`}
              fill="currentColor"
            />
          ))}
          <circle cx="0" cy="0" r="19" strokeWidth="2" fill="var(--paper-bg)" />
          <circle cx="0" cy="0" r="12" strokeWidth="1.2" fill={`url(#${halftoneId})`} />
          <circle cx="0" cy="0" r="4.5" fill="currentColor" />
        </g>

        {/* Unrolled printed codex sheet emerging from rollers */}
        <g transform="translate(-84, 16)">
          <path
            d="M0 0 Q24 -8 48 0 L54 34 Q28 26 2 34 Z"
            fill="var(--paper-bg)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <line x1="10" y1="8" x2="42" y2="8" stroke="var(--plate-tint)" strokeWidth="1.6" />
          <line x1="10" y1="14" x2="43" y2="14" stroke="currentColor" strokeWidth="1" />
          <line x1="11" y1="19" x2="44" y2="19" stroke="currentColor" strokeWidth="1" />
          <line x1="12" y1="24" x2="36" y2="24" stroke="currentColor" strokeWidth="1" />
        </g>
      </g>
    </g>
  );
}

/* ==========================================================================
   3. MARITIME — Ocean Liner, Pulsing Tesla Wireless Radar Waves & Iceberg Horizon
   ========================================================================== */
function MaritimePlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      {/* Night North Atlantic sky */}
      <rect x="6" y="6" width="468" height="142" fill="currentColor" opacity="0.88" />
      <rect x="6" y="6" width="468" height="142" fill={`url(#${skyHatchId})`} opacity="0.24" />

      {/* Crisp cold North Atlantic stars */}
      {[
        [34, 24], [88, 18], [134, 34], [248, 22], [308, 30], [362, 16], [428, 26], [456, 48], [62, 54],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 1.2 : 0.9} fill="var(--paper-bg)" opacity="0.85" />
      ))}

      {/* Upper-left nautical compass rose bearing mark */}
      <g transform="translate(42, 42)" stroke="var(--paper-bg)" opacity="0.72" fill="none">
        <circle cx="0" cy="0" r="18" strokeWidth="0.9" strokeDasharray="2 2" />
        <path d="M0 -22 L0 22 M-22 0 L22 0" strokeWidth="0.8" />
        <polygon points="0,-16 3.5,-3.5 0,0 -3.5,-3.5" fill="var(--plate-tint)" stroke="none" />
        <polygon points="0,16 3.5,3.5 0,0 -3.5,3.5" fill="var(--paper-bg)" stroke="none" />
      </g>

      {/* Pulsing Concentric Tesla Wireless Radar Arcs from Ship Mast toward Iceberg */}
      <g transform="translate(198, 72)" fill="none">
        {[24, 44, 66, 90, 116, 144, 174].map((r, idx) => (
          <path
            key={r}
            d={`M ${r * 0.45} ${-r * 0.65} A ${r} ${r} 0 0 1 ${r * 0.92} ${r * 0.34}`}
            stroke={idx % 2 === 0 ? "var(--plate-tint)" : "var(--paper-bg)"}
            strokeWidth={idx % 2 === 0 ? "2" : "1.15"}
            strokeDasharray={idx > 4 ? "5 4" : undefined}
            opacity={0.92 - idx * 0.08}
          />
        ))}
        {/* Reflected echo arcs bouncing back from iceberg */}
        <path
          d="M 162 -24 A 42 42 0 0 0 144 26"
          stroke="var(--plate-tint)"
          strokeWidth="1.8"
          strokeDasharray="3 3"
        />
        <path
          d="M 148 -30 A 56 56 0 0 0 128 34"
          stroke="var(--paper-bg)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.8"
        />
        {/* Tesla coil spark crown at masthead */}
        <circle cx="0" cy="0" r="4" fill="var(--plate-tint)" />
        <circle cx="0" cy="0" r="8" stroke="var(--paper-bg)" strokeWidth="1" opacity="0.8" />
      </g>

      {/* Monumental Jagged Iceberg on Starboard Horizon */}
      <g transform="translate(334, 148)">
        <polygon
          points="0,4 22,-42 44,-34 68,-82 96,-48 118,-56 136,4"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        {/* Faceted crystalline shadow planes */}
        <polygon points="68,-82 96,-48 76,4 48,4" fill={`url(#${diagHatchId})`} />
        <polygon points="22,-42 44,-34 38,4 16,4" fill={`url(#${diagHatchId})`} />
        <line x1="68" y1="-82" x2="64" y2="4" stroke="currentColor" strokeWidth="1.1" />
        <line x1="22" y1="-42" x2="26" y2="4" stroke="currentColor" strokeWidth="1" />
        {/* Radar detection reticle over iceberg peak */}
        <circle cx="68" cy="-58" r="14" fill="none" stroke="var(--plate-tint)" strokeWidth="1.3" strokeDasharray="3 3" />
      </g>

      {/* Four-Funnel Ocean Liner Silhouette */}
      <g transform="translate(152, 148)">
        {/* Wireless masts & rigging */}
        <line x1="-66" y1="-26" x2="-66" y2="-68" stroke="var(--paper-bg)" strokeWidth="1.4" />
        <line x1="46" y1="-26" x2="46" y2="-76" stroke="var(--paper-bg)" strokeWidth="1.6" />
        <path d="M-66 -64 Q-10 -58 46 -72" fill="none" stroke="var(--paper-bg)" strokeWidth="0.8" opacity="0.8" />

        {/* Engraved coal smoke ribbons */}
        <path
          d="M-38 -52 C-58 -62 -86 -60 -122 -54 M-16 -52 C-38 -64 -74 -64 -116 -58 M6 -52 C-18 -64 -52 -66 -98 -62"
          fill="none"
          stroke="var(--paper-bg)"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.32"
        />

        {/* 4 distinctive raked funnels */}
        {[-40, -18, 4, 26].map((fx) => (
          <g key={fx} transform={`translate(${fx}, -30) skewX(-6)`}>
            <rect x="-5" y="-22" width="10" height="22" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.3" />
            <rect x="-5" y="-22" width="10" height="6" fill="currentColor" />
            <rect x="-5" y="-16" width="10" height="3.5" fill="var(--plate-tint)" />
          </g>
        ))}

        {/* Illuminated superstructure decks */}
        <rect x="-64" y="-30" width="122" height="12" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.4" />
        {/* Porthole strip */}
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={-58 + i * 8} y="-26" width="4" height="3" fill="currentColor" opacity="0.7" />
        ))}

        {/* Commanding dark steel hull */}
        <path
          d="M-92 -18 L92 -18 L78 4 L-84 4 Z"
          fill="currentColor"
          stroke="var(--paper-bg)"
          strokeWidth="1.2"
        />
        {/* Illuminated lower portholes */}
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={-66 + i * 12} cy="-9" r="1.4" fill="var(--paper-bg)" />
        ))}
        {/* Bow wave foam */}
        <path d="M78 4 Q96 -3 112 4" fill="none" stroke="var(--paper-bg)" strokeWidth="2.2" />
      </g>

      {/* North Atlantic Ocean swells */}
      <rect x="6" y="148" width="468" height="66" fill="var(--paper-bg)" />
      <rect x="6" y="148" width="468" height="66" fill={`url(#${halftoneId})`} />
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M6 152 Q52 146 98 152 T190 152 T282 152 T374 152 T474 152" strokeWidth="1.6" />
        <path d="M6 164 Q64 158 122 164 T238 164 T354 164 T474 164" strokeWidth="1.2" opacity="0.75" />
        <path d="M18 178 Q82 171 146 178 T274 178 T402 178 T474 178" strokeWidth="1.1" opacity="0.6" />
        <path d="M6 194 Q74 188 142 194 T278 194 T414 194 T474 194" strokeWidth="1.3" opacity="0.5" />
      </g>
    </g>
  );
}

/* ==========================================================================
   4. TREATY — Illuminated Charter, Twin Wax Seals, Crossed Quills & Olive Laurel
   ========================================================================== */
function TreatyPlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="208" fill={`url(#${skyHatchId})`} />

      {/* Classical hall columns in background */}
      {[42, 92, 388, 438].map((x) => (
        <g key={x}>
          <rect x={x - 10} y="14" width="20" height="192" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.2" />
          <line x1={x - 4} y1="14" x2={x - 4} y2="206" stroke="currentColor" strokeWidth="0.7" opacity="0.45" />
          <line x1={x + 4} y1="14" x2={x + 4} y2="206" stroke="currentColor" strokeWidth="0.7" opacity="0.45" />
        </g>
      ))}

      {/* Grand summit desk surface */}
      <polygon points="6,154 474,154 474,214 6,214" fill="var(--paper-inset)" stroke="currentColor" strokeWidth="1.5" />
      <polygon points="6,154 474,154 474,214 6,214" fill={`url(#${halftoneId})`} />

      {/* Unfurled Diplomatic Charter */}
      <g transform="translate(240, 108)">
        {/* Paper shadow */}
        <rect x="-112" y="-68" width="228" height="142" fill="currentColor" opacity="0.14" transform="translate(5, 5)" />
        {/* Main parchment sheet */}
        <path
          d="M-114 -72 Q0 -78 114 -72 L120 68 Q0 76 -120 68 Z"
          fill="var(--paper-bg)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <rect x="-102" y="-60" width="204" height="118" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 2" />

        {/* Charter heading ornament & calligraphy bars */}
        <line x1="-64" y1="-44" x2="64" y2="-44" stroke="var(--plate-tint)" strokeWidth="2.8" />
        <line x1="-84" y1="-30" x2="84" y2="-30" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
        <line x1="-84" y1="-20" x2="78" y2="-20" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
        <line x1="-84" y1="-10" x2="82" y2="-10" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
        <line x1="-84" y1="0" x2="60" y2="0" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />

        {/* Twin Wax Seals with ribbon tails */}
        <g transform="translate(-44, 34)">
          <polygon points="-7,12 -14,34 -2,28 4,34 4,12" fill="var(--plate-tint)" opacity="0.85" />
          <circle cx="0" cy="0" r="15" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="10" fill="none" stroke="var(--paper-bg)" strokeWidth="1.1" />
          <polygon points="0,-6 2,-2 6,-2 3,1 4,5 0,3 -4,5 -3,1 -6,-2 -2,-2" fill="var(--paper-bg)" />
        </g>
        <g transform="translate(44, 34)">
          <polygon points="-4,12 -4,34 2,28 14,34 7,12" fill="currentColor" opacity="0.85" />
          <circle cx="0" cy="0" r="15" fill="currentColor" stroke="var(--paper-bg)" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="10" fill="none" stroke="var(--paper-bg)" strokeWidth="1.1" />
          <circle cx="0" cy="0" r="4" fill="var(--plate-tint)" />
        </g>

        {/* Crossed Feather Quills */}
        <g stroke="currentColor" strokeWidth="1.4" fill="var(--paper-bg)">
          <path d="M-128 54 C-112 22 -84 -16 -56 -36 C-72 -10 -94 24 -128 54 Z" fill={`url(#${diagHatchId})`} />
          <line x1="-132" y1="62" x2="-52" y2="-40" strokeWidth="1.8" />
          <path d="M128 54 C112 22 84 -16 56 -36 C72 -10 94 24 128 54 Z" fill={`url(#${diagHatchId})`} />
          <line x1="132" y1="62" x2="52" y2="-40" strokeWidth="1.8" />
        </g>
      </g>
    </g>
  );
}

/* ==========================================================================
   5. EMPIRE — Triumphal Arch, Classical Aqueduct, Laurel Standard & Sunburst
   ========================================================================== */
function EmpirePlate({ skyHatchId, diagHatchId, halftoneId, crossHatchId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="162" fill={`url(#${skyHatchId})`} />

      {/* Imperial sunburst behind triumphal arch */}
      <g transform="translate(240, 128)" stroke="var(--plate-tint)" opacity="0.34">
        {Array.from({ length: 13 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1="0"
            x2={Math.cos(((i - 6) * Math.PI) / 14 - Math.PI / 2) * 230}
            y2={Math.sin(((i - 6) * Math.PI) / 14 - Math.PI / 2) * 230}
            strokeWidth="1.4"
          />
        ))}
      </g>

      {/* Distant aqueduct across hills */}
      <g transform="translate(6, 134)" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.1">
        <path d="M0 34 Q80 6 168 24 T340 20 T468 30 L468 50 L0 50 Z" fill={`url(#${halftoneId})`} />
        <rect x="14" y="2" width="124" height="24" />
        {[26, 52, 78, 104].map((ax) => (
          <path key={ax} d={`M${ax} 26 V14 A8 8 0 0 1 ${ax + 16} 14 V26 Z`} fill="var(--paper-inset)" />
        ))}
        <rect x="336" y="4" width="122" height="22" />
        {[348, 374, 400, 426].map((ax) => (
          <path key={ax} d={`M${ax} 26 V15 A8 8 0 0 1 ${ax + 16} 15 V26 Z`} fill="var(--paper-inset)" />
        ))}
      </g>

      {/* Centerpiece Triumphal Arch */}
      <g transform="translate(240, 184)">
        {/* Attic frieze */}
        <rect x="-86" y="-142" width="172" height="28" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="2" />
        <rect x="-74" y="-134" width="148" height="12" fill="var(--paper-inset)" stroke="currentColor" strokeWidth="1" />
        {/* Laurel medallion on attic */}
        <circle cx="0" cy="-128" r="9" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="0" cy="-128" r="4" fill="var(--paper-bg)" />

        {/* Cornice */}
        <rect x="-94" y="-114" width="188" height="9" fill="currentColor" />

        {/* Main arch body */}
        <rect x="-82" y="-105" width="164" height="105" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="2" />
        {/* Engaged columns */}
        {[-70, -38, 38, 70].map((cx) => (
          <rect key={cx} x={cx - 5} y="-105" width="10" height="105" fill={`url(#${diagHatchId})`} stroke="currentColor" strokeWidth="1.2" />
        ))}
        {/* Central barrel vault opening */}
        <path d="M-28 0 V-56 A28 28 0 0 1 28 -56 V0 Z" fill={`url(#${crossHatchId})`} stroke="currentColor" strokeWidth="2" />
        {/* Side niches */}
        <path d="M-60 -28 V-58 A7 7 0 0 1 -46 -58 V-28 Z" fill="currentColor" opacity="0.24" stroke="currentColor" strokeWidth="1" />
        <path d="M46 -28 V-58 A7 7 0 0 1 60 -58 V-28 Z" fill="currentColor" opacity="0.24" stroke="currentColor" strokeWidth="1" />

        {/* Flanking Imperial Banners */}
        <line x1="-112" y1="0" x2="-112" y2="-118" stroke="currentColor" strokeWidth="2" />
        <polygon points="-112,-112 -140,-100 -112,-88" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.2" />
        <line x1="112" y1="0" x2="112" y2="-118" stroke="currentColor" strokeWidth="2" />
        <polygon points="112,-112 140,-100 112,-88" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.2" />
      </g>

      {/* Flagstone plaza foreground */}
      <rect x="6" y="184" width="468" height="30" fill="var(--paper-inset)" stroke="currentColor" strokeWidth="1.4" />
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.45">
        <line x1="240" y1="184" x2="240" y2="214" />
        <line x1="196" y1="184" x2="144" y2="214" />
        <line x1="284" y1="184" x2="336" y2="214" />
        <line x1="138" y1="184" x2="48" y2="214" />
        <line x1="342" y1="184" x2="432" y2="214" />
      </g>
    </g>
  );
}

/* ==========================================================================
   6. REVOLT — Breached Wall, Radiant Dawn Beams, Raised Broadsheets & Broken Chains
   ========================================================================== */
function RevoltPlate({ skyHatchId, halftoneId, crossHatchId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="208" fill={`url(#${skyHatchId})`} />

      {/* Dramatic starburst rays exploding through the breached wall */}
      <g transform="translate(240, 118)">
        {Array.from({ length: 15 }).map((_, i) => {
          const angle = -Math.PI + (i / 14) * Math.PI;
          return (
            <line
              key={i}
              x1="0"
              y1="0"
              x2={Math.cos(angle) * 260}
              y2={Math.sin(angle) * 240}
              stroke={i % 2 === 0 ? "var(--plate-tint)" : "currentColor"}
              strokeWidth={i % 2 === 0 ? "2" : "1"}
              opacity={i % 2 === 0 ? "0.45" : "0.22"}
            />
          );
        })}
        <circle cx="0" cy="0" r="34" fill="var(--paper-bg)" stroke="var(--plate-tint)" strokeWidth="2" />
      </g>

      {/* Left & Right Breached Monumental Wall */}
      <polygon
        points="6,66 154,66 172,92 146,118 164,148 136,178 6,178"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <polygon
        points="6,66 154,66 172,92 146,118 164,148 136,178 6,178"
        fill={`url(#${crossHatchId})`}
      />
      <polygon
        points="474,66 326,66 308,96 334,122 316,152 344,178 474,178"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <polygon
        points="474,66 326,66 308,96 334,122 316,152 344,178 474,178"
        fill={`url(#${crossHatchId})`}
      />

      {/* Flying rubble blocks */}
      <polygon points="178,74 192,68 196,82 182,86" fill="currentColor" />
      <polygon points="292,70 304,76 296,88 286,80" fill="currentColor" />
      <polygon points="204,54 214,50 218,60 208,62" fill="var(--plate-tint)" />

      {/* Crowd & Raised Broadsheet Banners in the Breach */}
      <g transform="translate(240, 178)">
        {/* Silhouetted figures */}
        {[-76, -54, -32, -10, 12, 34, 56, 78].map((x, idx) => (
          <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 0 : 4})`}>
            <circle cx="0" cy="-34" r="6" fill="currentColor" />
            <path d="M-9 -26 Q0 -30 9 -26 L11 8 L-11 8 Z" fill="currentColor" />
          </g>
        ))}
        {/* Raised broadsheet press flag */}
        <line x1="-10" y1="-26" x2="-18" y2="-92" stroke="currentColor" strokeWidth="2.4" />
        <polygon
          points="-18,-92 34,-82 26,-52 -16,-60"
          fill="var(--plate-tint)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line x1="-8" y1="-78" x2="22" y2="-72" stroke="var(--paper-bg)" strokeWidth="1.8" />
        <line x1="-8" y1="-70" x2="18" y2="-65" stroke="var(--paper-bg)" strokeWidth="1.4" />

        {/* Glowing torch / lantern raised on right */}
        <line x1="36" y1="-24" x2="46" y2="-68" stroke="currentColor" strokeWidth="2.2" />
        <path d="M46 -84 Q56 -72 46 -64 Q36 -72 46 -84 Z" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.1" />
      </g>

      {/* Cobblestone street & broken iron chain foreground */}
      <rect x="6" y="178" width="468" height="36" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6" y="178" width="468" height="36" fill={`url(#${halftoneId})`} />
      {/* Broken chain motif */}
      <g transform="translate(240, 198)" fill="none" stroke="currentColor" strokeWidth="2.4">
        <rect x="-74" y="-6" width="22" height="12" rx="6" />
        <rect x="-56" y="-6" width="22" height="12" rx="6" />
        <path d="M-36 -6 H-22 A6 6 0 0 1 -18 -2" />
        <path d="M18 2 A6 6 0 0 1 22 -6 H36" />
        <rect x="34" y="-6" width="22" height="12" rx="6" />
        <rect x="52" y="-6" width="22" height="12" rx="6" />
        {/* Spark at snap point */}
        <path d="M-6 -10 L0 -3 L6 -10 M-4 8 L0 3 L5 9" stroke="var(--plate-tint)" strokeWidth="1.6" />
      </g>
    </g>
  );
}

/* ==========================================================================
   7. CITY — Grand Metropolis, Suspension Bridge, Domed Terminal & Dirigible
   ========================================================================== */
function CityPlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="162" fill={`url(#${skyHatchId})`} />

      {/* Graceful dirigible airship cruising across sky */}
      <g transform="translate(342, 46)">
        <ellipse cx="0" cy="0" rx="52" ry="15" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.7" />
        <ellipse cx="0" cy="0" rx="52" ry="8" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <path d="M-44 -5 L44 -5" stroke="var(--plate-tint)" strokeWidth="2" />
        <polygon points="44,-4 60,-13 56,0 60,13 44,4" fill="currentColor" />
        <rect x="-14" y="14" width="28" height="6" rx="2" fill="currentColor" />
      </g>

      {/* Distant architectural silhouette layer */}
      <path
        d="M6 164 V116 H32 V94 H58 V124 H84 V78 L100 58 L116 78 V124 H146 V102 H188 V86 Q216 62 244 86 V120 H276 V64 L290 36 L304 64 V116 H342 V92 H382 V118 H420 V82 H454 V112 H474 V164 Z"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M6 164 V116 H32 V94 H58 V124 H84 V78 L100 58 L116 78 V124 H146 V102 H188 V86 Q216 62 244 86 V120 H276 V64 L290 36 L304 64 V116 H342 V92 H382 V118 H420 V82 H454 V112 H474 V164 Z"
        fill={`url(#${diagHatchId})`}
        opacity="0.6"
      />

      {/* Illuminated window grids on hero towers */}
      <g fill="var(--paper-bg)" stroke="currentColor" strokeWidth="0.6">
        {[82, 92, 102, 112].map((y) => (
          <g key={y}>
            <rect x="92" y={y} width="5" height="6" />
            <rect x="103" y={y} width="5" height="6" />
          </g>
        ))}
        {[72, 82, 92, 102, 112].map((y) => (
          <g key={y}>
            <rect x="282" y={y} width="5" height="6" />
            <rect x="293" y={y} width="5" height="6" />
          </g>
        ))}
      </g>

      {/* Grand Suspension Bridge spanning foreground harbor */}
      <g stroke="currentColor" fill="none">
        {/* Twin Gothic-steel bridge towers */}
        <rect x="128" y="88" width="16" height="86" fill="var(--paper-bg)" strokeWidth="1.8" />
        <rect x="336" y="88" width="16" height="86" fill="var(--paper-bg)" strokeWidth="1.8" />
        <path d="M132 132 V104 A4 4 0 0 1 140 104 V132" strokeWidth="1.2" />
        <path d="M340 132 V104 A4 4 0 0 1 348 104 V132" strokeWidth="1.2" />

        {/* Catenary main cables */}
        <path d="M6 144 Q74 128 136 92 Q240 162 344 92 Q408 128 474 144" stroke="var(--plate-tint)" strokeWidth="2.2" />
        {/* Vertical suspender cables */}
        {[46, 74, 102, 166, 194, 222, 250, 278, 306, 374, 402, 430].map((x) => (
          <line key={x} x1={x} y1="126" x2={x} y2="156" strokeWidth="0.8" opacity="0.65" />
        ))}
        {/* Bridge deck */}
        <rect x="6" y="156" width="468" height="8" fill="currentColor" />
      </g>

      {/* River reflections */}
      <rect x="6" y="164" width="468" height="50" fill="var(--paper-bg)" />
      <rect x="6" y="164" width="468" height="50" fill={`url(#${halftoneId})`} />
      <g stroke="currentColor" strokeWidth="1" opacity="0.45">
        <line x1="24" y1="174" x2="180" y2="174" />
        <line x1="230" y1="180" x2="446" y2="180" />
        <line x1="68" y1="190" x2="320" y2="190" />
        <line x1="150" y1="202" x2="412" y2="202" />
      </g>
    </g>
  );
}

/* ==========================================================================
   8. RADIO — Lattice Broadcast Tower, Concentric Signal Waves & Press Hall
   ========================================================================== */
function RadioPlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="170" fill={`url(#${skyHatchId})`} />

      {/* Concentric engraved radio waves radiating across sky */}
      <g transform="translate(240, 56)" fill="none">
        {[24, 48, 76, 108, 144, 184, 226].map((r, i) => (
          <circle
            key={r}
            cx="0"
            cy="0"
            r={r}
            stroke={i % 2 === 0 ? "var(--plate-tint)" : "currentColor"}
            strokeWidth={i % 2 === 0 ? "1.6" : "0.9"}
            strokeDasharray={i > 3 ? "7 5" : undefined}
            opacity={0.78 - i * 0.08}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="var(--plate-tint)" />
      </g>

      {/* Rolling distant broadcast hills */}
      <path
        d="M6 176 Q116 142 240 162 Q364 182 474 148 L474 214 L6 214 Z"
        fill="var(--paper-bg)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6 176 Q116 142 240 162 Q364 182 474 148 L474 214 L6 214 Z"
        fill={`url(#${halftoneId})`}
      />

      {/* Art-Deco Press Broadcast Hall */}
      <g transform="translate(240, 178)">
        <rect x="-78" y="-26" width="156" height="44" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.8" />
        <rect x="-50" y="-42" width="100" height="16" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.6" />
        <rect x="-78" y="-26" width="28" height="44" fill={`url(#${diagHatchId})`} />
        <rect x="50" y="-26" width="28" height="44" fill={`url(#${diagHatchId})`} />
        {/* Illuminated arched entrance */}
        <path d="M-14 18 V-10 A14 14 0 0 1 14 -10 V18 Z" fill="currentColor" />
      </g>

      {/* Tall Steel Lattice Broadcast Mast */}
      <g transform="translate(240, 136)" stroke="currentColor" fill="none">
        <polygon points="-24,0 24,0 4,-80 -4,-80" fill="var(--paper-bg)" strokeWidth="2" />
        {/* Cross-bracing lattice */}
        <path
          d="M-21 -12 L19 -24 M21 -12 L-19 -24 M-16 -24 L14 -40 M16 -24 L-14 -40 M-11 -40 L9 -58 M11 -40 L-9 -58 M-6 -58 L4 -74 M6 -58 L-4 -74"
          strokeWidth="1.2"
        />
        <line x1="0" y1="-80" x2="0" y2="-104" strokeWidth="2.4" />
      </g>

      {/* Left Inset: Engraved Telegraph Key */}
      <g transform="translate(64, 184)">
        <rect x="-34" y="-8" width="68" height="14" rx="2" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.4" />
        <line x1="-22" y1="-16" x2="18" y2="-12" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="-22" cy="-18" r="5" fill="var(--plate-tint)" stroke="currentColor" strokeWidth="1.2" />
      </g>

      {/* Right Inset: Vacuum Tube Valve Silhouette */}
      <g transform="translate(414, 174)">
        <rect x="-12" y="6" width="24" height="10" fill="currentColor" />
        <path d="M-12 6 V-14 A12 12 0 0 1 12 -14 V6 Z" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.5" />
        <path d="M-4 4 L-4 -10 L4 -10 L4 4" fill="none" stroke="var(--plate-tint)" strokeWidth="1.6" />
      </g>
    </g>
  );
}

/* ==========================================================================
   9. GLOBE — Engraved Terrestrial Armillary Globe, Meridian Cradle & Divergence Arcs
   ========================================================================== */
function GlobePlate({ skyHatchId, diagHatchId, halftoneId }: PatternIds) {
  return (
    <g>
      <rect x="6" y="6" width="468" height="208" fill={`url(#${skyHatchId})`} />

      {/* Background cartographic rhumb lines */}
      <g stroke="currentColor" strokeWidth="0.6" opacity="0.22">
        <line x1="6" y1="110" x2="474" y2="110" />
        <line x1="240" y1="6" x2="240" y2="214" />
        <line x1="6" y1="22" x2="474" y2="198" />
        <line x1="6" y1="198" x2="474" y2="22" />
      </g>

      {/* Left Cartographic Compass Rose */}
      <g transform="translate(88, 110)" stroke="currentColor" fill="none">
        <circle cx="0" cy="0" r="36" strokeWidth="1" strokeDasharray="3 3" opacity="0.65" />
        <circle cx="0" cy="0" r="28" strokeWidth="1.2" />
        <polygon points="0,-32 6,-6 32,0 6,6 0,32 -6,6 -32,0 -6,-6" fill="var(--paper-bg)" strokeWidth="1.2" />
        <polygon points="0,-32 6,-6 0,0" fill="var(--plate-tint)" stroke="none" />
        <polygon points="0,32 -6,6 0,0" fill="currentColor" stroke="none" />
        <polygon points="32,0 6,6 0,0" fill="currentColor" stroke="none" />
        <polygon points="-32,0 -6,-6 0,0" fill="var(--plate-tint)" stroke="none" />
      </g>

      {/* Right Latitude Scale & Chronometer Ring */}
      <g transform="translate(392, 110)" stroke="currentColor" fill="none">
        <circle cx="0" cy="0" r="34" fill="var(--paper-bg)" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="28" strokeWidth="0.9" strokeDasharray="2 4" />
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1="-28"
            x2="0"
            y2="-22"
            transform={`rotate(${i * 30})`}
            strokeWidth="1.2"
          />
        ))}
        <line x1="0" y1="0" x2="0" y2="-18" stroke="var(--plate-tint)" strokeWidth="2" />
        <line x1="0" y1="0" x2="14" y2="6" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="3" fill="currentColor" />
      </g>

      {/* Centerpiece Engraved Armillary Terrestrial Globe */}
      <g transform="translate(240, 102)">
        {/* Pedestal stand */}
        <path d="M-36 96 L36 96 L24 84 L-24 84 Z" fill="currentColor" />
        <rect x="-8" y="68" width="16" height="18" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="1.6" />

        {/* Calibrated brass meridian cradle */}
        <path
          d="M-6 -76 A76 76 0 1 1 -6 76"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
        />
        <path
          d="M-6 -76 A76 76 0 1 1 -6 76"
          fill="none"
          stroke="var(--paper-bg)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Globe sphere */}
        <circle cx="0" cy="0" r="64" fill="var(--paper-bg)" stroke="currentColor" strokeWidth="2" />
        <circle cx="0" cy="0" r="64" fill={`url(#${halftoneId})`} />

        {/* Graticule parallels & meridians */}
        <g fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.6">
          <ellipse cx="0" cy="0" rx="64" ry="20" />
          <ellipse cx="0" cy="-26" rx="56" ry="12" />
          <ellipse cx="0" cy="26" rx="56" ry="12" />
          <ellipse cx="0" cy="0" rx="26" ry="64" />
          <ellipse cx="0" cy="0" rx="48" ry="64" />
          <line x1="0" y1="-64" x2="0" y2="64" />
        </g>

        {/* Engraved stylized landmasses */}
        <path
          d="M-44 -28 Q-26 -42 -12 -24 Q-16 -6 -28 2 Q-22 18 -30 36 Q-46 24 -44 4 Z"
          fill={`url(#${diagHatchId})`}
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M4 -36 Q32 -44 48 -18 Q42 8 28 22 Q16 34 8 18 Q12 0 4 -12 Z"
          fill={`url(#${diagHatchId})`}
          stroke="currentColor"
          strokeWidth="1.2"
        />

        {/* Great-circle alternate divergence flight/cable arc */}
        <path
          d="M-32 -12 Q2 -48 34 -6"
          fill="none"
          stroke="var(--plate-tint)"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />
        <circle cx="-32" cy="-12" r="3.5" fill="var(--plate-tint)" />
        <circle cx="34" cy="-6" r="3.5" fill="var(--plate-tint)" />

        {/* Diagonal ecliptic armillary ring */}
        <ellipse
          cx="0"
          cy="0"
          rx="82"
          ry="18"
          transform="rotate(-18)"
          fill="none"
          stroke="var(--plate-tint)"
          strokeWidth="1.5"
        />
      </g>
    </g>
  );
}
