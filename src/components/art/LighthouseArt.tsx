// Decorative lighthouse scene used on the landing page and the end screens.
// night = stormy start screen, dawn = you escaped, flood = the tide won.

import { wavePath } from "@/lib/svg";

export type LighthouseMode = "night" | "dawn" | "flood";

const SKY: Record<LighthouseMode, [string, string, string]> = {
  night: ["#040a14", "#0f2c44", "#1a4a63"],
  dawn: ["#24365e", "#c9683f", "#fbd38d"],
  flood: ["#03070c", "#0b1a26", "#17303f"],
};

const SEA: Record<LighthouseMode, [string, string]> = {
  night: ["#0d3347", "#05121a"],
  dawn: ["#2f7a96", "#163a52"],
  flood: ["#0e3b4c", "#04141c"],
};

// tower edges at height y (tapers from x 524..600 at y=330 to 540..584 at y=150)
const left = (y: number) => 540 - ((y - 150) * 16) / 180;
const right = (y: number) => 584 + ((y - 150) * 16) / 180;
const band = (y1: number, y2: number) =>
  `${left(y1)},${y1} ${right(y1)},${y1} ${right(y2)},${y2} ${left(y2)},${y2}`;

export default function LighthouseArt({
  mode,
  className,
}: {
  mode: LighthouseMode;
  className?: string;
}) {
  const stormy = mode !== "dawn";
  const lampOn = mode === "night";
  const seaTop = mode === "flood" ? 262 : 322;
  const [s0, s1, s2] = SKY[mode];
  const [w0, w1] = SEA[mode];

  return (
    <svg viewBox="0 0 800 450" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="0.65" stopColor={s1} />
          <stop offset="1" stopColor={s2} />
        </linearGradient>
        <linearGradient id="hSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={w0} />
          <stop offset="1" stopColor={w1} />
        </linearGradient>
        <linearGradient id="hBeamL" gradientUnits="userSpaceOnUse" x1="562" y1="0" x2="-80" y2="0">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hBeamR" gradientUnits="userSpaceOnUse" x1="562" y1="0" x2="900" y2="0">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hSun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6d2" stopOpacity="1" />
          <stop offset="0.35" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hLamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff1c2" stopOpacity="0.95" />
          <stop offset="1" stopColor="#f6c453" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sky */}
      <rect width="800" height="450" fill="url(#hSky)" />

      {mode === "night" &&
        Array.from({ length: 30 }).map((_, i) => (
          <circle
            key={i}
            className="star"
            cx={(i * 83 + 40) % 780}
            cy={(i * 47) % 200}
            r={0.8 + (i % 3) * 0.4}
            fill="#f0e8d6"
            style={{ animationDelay: `${-(i % 7) * 0.5}s` }}
          />
        ))}

      {/* moon / sun */}
      {mode === "night" && (
        <g>
          <circle cx="150" cy="92" r="60" fill="#f1e6c8" opacity="0.07" />
          <circle cx="150" cy="92" r="26" fill="#f1e6c8" opacity="0.92" />
          <circle cx="141" cy="86" r="5" fill="#d9cba3" opacity="0.6" />
          <circle cx="158" cy="100" r="3.5" fill="#d9cba3" opacity="0.5" />
        </g>
      )}
      {mode === "dawn" && (
        <g>
          <circle cx="200" cy="320" r="150" fill="url(#hSun)" />
          <circle cx="200" cy="322" r="34" fill="#fff1c2" />
        </g>
      )}

      {/* clouds */}
      <g opacity={mode === "dawn" ? 0.5 : 0.9}>
        <ellipse className="cloud" cx="240" cy="70" rx="120" ry="22" fill={mode === "dawn" ? "#f3b48a" : "#08121c"} />
        <ellipse className="cloud" cx="420" cy="42" rx="150" ry="24" fill={mode === "dawn" ? "#f7c79d" : "#0a1620"} />
        <ellipse className="cloud" cx="690" cy="76" rx="130" ry="22" fill={mode === "dawn" ? "#f3b48a" : "#08121c"} />
      </g>

      {/* sweeping beam */}
      {lampOn && (
        <g className="beam-sweep">
          <polygon points="562,126 -80,50 -80,210" fill="url(#hBeamL)" />
          <polygon points="562,126 900,56 900,196" fill="url(#hBeamR)" />
        </g>
      )}

      {/* tower */}
      <polygon points="524,330 600,330 584,150 540,150" fill={mode === "dawn" ? "#f4ead2" : "#e9e1cf"} />
      <polygon points={band(190, 232)} fill="#b8312c" />
      <polygon points={band(274, 316)} fill="#b8312c" />
      <polygon points="562,150 584,150 600,330 562,330" fill="#000" opacity="0.22" />
      <rect x="532" y="142" width="60" height="9" fill="#1d2a36" />
      {[536, 546, 556, 566, 576, 586].map((x) => (
        <line key={x} x1={x} y1="132" x2={x} y2="142" stroke="#1d2a36" strokeWidth="1.5" />
      ))}
      <rect x="548" y="112" width="28" height="30" fill={lampOn ? "#ffe9a8" : mode === "flood" ? "#3a3a32" : "#b8a98a"} />
      <line x1="562" y1="112" x2="562" y2="142" stroke="#1d2a36" strokeWidth="1.5" />
      <polygon points="543,112 581,112 562,88" fill="#7c2d12" />
      <circle cx="562" cy="86" r="3" fill="#1d2a36" />
      <rect x="553" y="268" width="18" height="22" fill="#1d2a36" opacity="0.5" rx="9" />
      {lampOn && <circle className="anim-flicker" cx="562" cy="126" r="46" fill="url(#hLamp)" />}
      {mode === "flood" && (
        <g opacity="0.4">
          <circle className="anim-flicker" cx="562" cy="126" r="22" fill="url(#hLamp)" />
        </g>
      )}

      {/* rocks */}
      <path d="M440 346 L486 326 L526 320 L604 318 L650 332 L710 350 L440 350 Z" fill="#0a131b" />

      {/* sea (two wave layers) */}
      <g transform={`translate(0 ${seaTop})`}>
        <path className="wave-b" d={wavePath(200, mode === "flood" ? 14 : 8, 10, 260)} fill="url(#hSea)" opacity="0.9" />
      </g>
      <g transform={`translate(0 ${seaTop + 14})`}>
        <path className="wave-a" d={wavePath(100, mode === "flood" ? 9 : 5, 18, 260)} fill="url(#hSea)" />
      </g>
      {mode === "dawn" && <rect x="170" y="330" width="60" height="110" fill="#ffd98a" opacity="0.28" />}

      {/* gulls */}
      {mode === "dawn" && (
        <g className="anim-float" fill="none" stroke="#2a2a3a" strokeWidth="2" strokeLinecap="round">
          <path d="M330 120 q10 -10 20 0 q10 -10 20 0" />
          <path d="M400 150 q8 -8 16 0 q8 -8 16 0" />
        </g>
      )}

      {/* rain + lightning */}
      {stormy && (
        <>
          <g className="rain-lg">
            {Array.from({ length: 46 }).map((_, i) => (
              <line
                key={i}
                x1={(i * 53) % 840}
                y1="-20"
                x2={(i * 53) % 840 - 6}
                y2="-4"
                stroke="#a8d0ea"
                strokeWidth="1"
                opacity="0.45"
                style={{ animationDelay: `${-((i * 0.137) % 1.1)}s` }}
              />
            ))}
          </g>
          <rect className="lightning" width="800" height="450" fill="#cfe6ff" style={{ mixBlendMode: "screen" }} />
        </>
      )}
    </svg>
  );
}
