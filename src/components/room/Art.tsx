// Pure SVG drawings of the keeper's room (viewBox 0 0 800 500). No logic here:
// each piece only receives booleans describing what it should look like.

import { wavePath } from "@/lib/svg";

export function Badge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <circle r="11" fill="#8be28b" stroke="#0a2a12" strokeWidth="2" />
      <path
        d="M-5 0 L-1.5 4 L5.5 -4"
        fill="none"
        stroke="#0a2a12"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Shared gradients + filters. Rendered once at the top of the <svg>. */
export function Defs() {
  return (
    <defs>
      <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1e17" />
        <stop offset="1" stopColor="#3b2a1e" />
      </linearGradient>
      <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1b12" />
        <stop offset="1" stopColor="#120a06" />
      </linearGradient>
      <linearGradient id="coneG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.34" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="brassG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2d58a" />
        <stop offset="0.5" stopColor="#b98a35" />
        <stop offset="1" stopColor="#7a5818" />
      </linearGradient>
      <linearGradient id="oakG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6b4a30" />
        <stop offset="1" stopColor="#402a1a" />
      </linearGradient>
      <linearGradient id="nightG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#07101c" />
        <stop offset="1" stopColor="#17405a" />
      </linearGradient>
      <linearGradient id="paintG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2a38" />
        <stop offset="1" stopColor="#2d4d60" />
      </linearGradient>
      <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4cc9b0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#0f4c5c" stopOpacity="0.78" />
      </linearGradient>
      <radialGradient id="vignetteG" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.72" />
      </radialGradient>
      <clipPath id="portholeClip">
        <circle cx="488" cy="84" r="34" />
      </clipPath>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** Walls, floor, hanging lamp, rug, and the storm seen through the porthole. */
export function Scene() {
  return (
    <g>
      {/* wooden wall */}
      <rect width="800" height="332" fill="url(#wallG)" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={i} x1="0" y1={40 + i * 29} x2="800" y2={40 + i * 29} stroke="#1a110b" strokeWidth="2" opacity="0.6" />
      ))}
      {/* ceiling + beams */}
      <rect width="800" height="30" fill="#140c07" />
      <rect x="150" width="16" height="34" fill="#0f0905" />
      <rect x="640" width="16" height="34" fill="#0f0905" />
      <rect y="30" width="800" height="3" fill="#f6c453" opacity="0.18" />
      {/* floor */}
      <rect y="332" width="800" height="168" fill="url(#floorG)" />
      <rect y="322" width="800" height="10" fill="#120a06" />
      {[-300, -150, 0, 150, 300, 450, 600, 750, 900, 1050].map((x) => (
        <line key={x} x1={x} y1="500" x2={400 + (x - 400) * 0.35} y2="332" stroke="#1d120b" strokeWidth="1.5" />
      ))}
      {[352, 388, 436].map((y) => (
        <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#1d120b" strokeWidth="1.5" />
      ))}

      {/* rug */}
      <ellipse cx="352" cy="408" rx="150" ry="24" fill="#5b2230" opacity="0.85" />
      <ellipse cx="352" cy="408" rx="126" ry="18" fill="none" stroke="#f6c453" strokeOpacity="0.4" strokeWidth="2" />

      {/* hanging oil lamp */}
      <line x1="352" y1="0" x2="352" y2="32" stroke="#6b5a3a" strokeWidth="2" />
      <path d="M338 32 h28 l-4 16 h-20 Z" fill="url(#brassG)" />
      <ellipse cx="352" cy="50" rx="11" ry="5" fill="#fff1c2" filter="url(#glow)" />
      <polygon className="lamp-cone" points="340,52 364,52 560,332 150,332" fill="url(#coneG)" />

      {/* floor shadows */}
      <ellipse cx="352" cy="396" rx="70" ry="8" fill="#000" opacity="0.45" />
      <ellipse cx="488" cy="340" rx="62" ry="7" fill="#000" opacity="0.4" />
      <ellipse cx="612" cy="340" rx="76" ry="7" fill="#000" opacity="0.4" />

      {/* porthole window onto the storm */}
      <circle cx="488" cy="84" r="43" fill="#120a06" />
      <g clipPath="url(#portholeClip)">
        <rect x="450" y="46" width="76" height="76" fill="url(#nightG)" />
        <circle cx="508" cy="64" r="8" fill="#f1e6c8" opacity="0.8" />
        <ellipse className="cloud" cx="480" cy="62" rx="26" ry="9" fill="#0b1824" opacity="0.9" />
        <ellipse className="cloud" cx="510" cy="58" rx="20" ry="7" fill="#0b1824" opacity="0.85" />
        <g className="rain">
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={i}
              x1={450 + i * 5.6}
              y1="46"
              x2={446 + i * 5.6}
              y2="58"
              stroke="#a8d0ea"
              strokeWidth="1"
              opacity="0.55"
              style={{ animationDelay: `${-((i * 0.17) % 0.75)}s` }}
            />
          ))}
        </g>
        <g transform="translate(450 104)">
          <path className="wave-a" d={wavePath(50, 5, 6, 40)} fill="#0e3a4e" />
        </g>
        <rect className="lightning" x="450" y="46" width="76" height="76" fill="#dcefff" />
      </g>
      <circle cx="488" cy="84" r="38" fill="none" stroke="url(#brassG)" strokeWidth="6" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle
          key={deg}
          cx={488 + 38 * Math.cos((deg * Math.PI) / 180)}
          cy={84 + 38 * Math.sin((deg * Math.PI) / 180)}
          r="2.2"
          fill="#3a2a10"
        />
      ))}
    </g>
  );
}

/** Very light full-scene flash in sync with the porthole lightning. */
export function Lightning() {
  return <rect className="lightning" width="800" height="500" fill="#cfe6ff" pointerEvents="none" style={{ mixBlendMode: "screen" }} />;
}

export function Vignette() {
  return <rect width="800" height="500" fill="url(#vignetteG)" pointerEvents="none" />;
}

export function ChartArt({ taken }: { taken: boolean }) {
  return (
    <g>
      <rect x="62" y="68" width="86" height="6" rx="3" fill="#5a3d22" />
      <rect x="64" y="74" width="82" height="102" fill="#e8d9b5" stroke="#a68b5b" />
      <rect x="62" y="176" width="86" height="6" rx="3" fill="#5a3d22" />
      <circle cx="105" cy="70" r="3.5" fill="url(#brassG)" />
      <text x="105" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b4f2a" letterSpacing="2">
        TIDES
      </text>
      {[100, 116, 132, 148].map((y) => (
        <path key={y} d={`M70 ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t8 0`} fill="none" stroke="#8a6d3b" strokeWidth="1.3" />
      ))}
      <circle cx="84" cy="164" r="6" fill="none" stroke="#8a6d3b" strokeWidth="1.2" />
      <path d="M84 158 v12 M78 164 h12" stroke="#8a6d3b" strokeWidth="1" />
      {taken ? (
        <path
          d="M62 160 L72 168 L82 160 L94 170 L106 161 L118 171 L130 162 L142 170 L150 160 L150 186 L62 186 Z"
          fill="#33251b"
        />
      ) : (
        <ellipse cx="128" cy="148" rx="12" ry="7" fill="none" stroke="#b3261e" strokeWidth="1.8" />
      )}
      {taken && <line x1="62" y1="185" x2="150" y2="185" stroke="#1a110b" strokeWidth="2" opacity="0.6" />}
    </g>
  );
}

export function PortraitArt({ revealed, lanternReady }: { revealed: boolean; lanternReady: boolean }) {
  return (
    <g>
      <rect x="240" y="60" width="180" height="110" fill="#3b2a1a" stroke="#b8893a" strokeWidth="4" />
      <rect x="250" y="70" width="160" height="90" fill="url(#paintG)" />
      {/* storm clouds */}
      <ellipse cx="290" cy="84" rx="40" ry="10" fill="#0e1a24" opacity="0.8" />
      <ellipse cx="370" cy="80" rx="34" ry="9" fill="#0e1a24" opacity="0.8" />
      <path d="M345 70 l-8 18 h8 l-6 16" fill="none" stroke="#f6e7a8" strokeWidth="1.6" opacity="0.8" />
      {/* ship in a storm */}
      <path d="M296 134 h46 l-8 12 h-30 Z" fill="#1b1410" />
      <line x1="318" y1="134" x2="318" y2="98" stroke="#1b1410" strokeWidth="2" />
      <path d="M318 100 l20 30 h-20 Z" fill="#d8cfb4" opacity="0.85" />
      <path d="M316 104 l-16 24 h16 Z" fill="#c9bf9e" opacity="0.8" />
      <path d="M250 148 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t16 0 V160 H250 Z" fill="#12303f" />
      <path d="M250 152 q16 -8 32 0 t32 0 t32 0 t32 0 t32 0 V160 H250 Z" fill="#0c2330" />
      {revealed && (
        <g filter="url(#glow)">
          <circle cx="300" cy="124" r="7" fill="#ef4444" />
          <circle cx="330" cy="124" r="7" fill="#3b82f6" />
          <circle cx="360" cy="124" r="7" fill="#22c55e" />
          {["1", "2", "3"].map((n, i) => (
            <text key={n} x={300 + i * 30} y="108" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fde68a">
              {n}
            </text>
          ))}
        </g>
      )}
      {lanternReady && !revealed && (
        <rect x="250" y="70" width="160" height="90" fill="#ffd98a" className="anim-shimmer" pointerEvents="none" />
      )}
    </g>
  );
}

const BOOK_COLORS = ["#7c2d12", "#1e3a5f", "#14532d", "#713f12", "#581c87", "#134e4a", "#9a3412"];

export function ShelfArt() {
  const rows = [0, 1, 2, 3].map((r) => {
    const books: { x: number; w: number; h: number; c: string }[] = [];
    let x = 562;
    for (let i = 0; x < 658; i++) {
      const w = 8 + ((i * 5 + r * 3) % 7);
      const h = 38 + ((i * 7 + r * 5) % 20);
      books.push({ x, w, h, c: BOOK_COLORS[(i + r * 2) % BOOK_COLORS.length] });
      x += w + 1;
    }
    return books;
  });

  return (
    <g>
      {/* ship in a bottle on top */}
      <rect x="590" y="40" width="40" height="18" rx="9" fill="#9cd4e8" opacity="0.35" stroke="#9cd4e8" strokeOpacity="0.5" />
      <path d="M598 54 h24 l-3 -4 h-18 Z" fill="#3a2a1a" />
      <line x1="610" y1="50" x2="610" y2="42" stroke="#3a2a1a" strokeWidth="1.5" />
      <path d="M610 42 l7 7 h-7 Z" fill="#f0e8d6" />
      <rect x="555" y="60" width="115" height="275" fill="#1d130c" stroke="#4a3220" strokeWidth="3" />
      {rows.map((books, r) => {
        const shelfY = 60 + (r + 1) * 68;
        return (
          <g key={r}>
            {books.map((b, i) => (
              <rect key={i} x={b.x} y={shelfY - b.h} width={b.w} height={b.h} fill={b.c} opacity="0.92" />
            ))}
            <rect x="558" y={shelfY} width="109" height="5" fill="#4a3220" />
          </g>
        );
      })}
    </g>
  );
}

export function ConsoleArt({ solved }: { solved: boolean }) {
  const lenses = ["#ef4444", "#3b82f6", "#22c55e", "#eab308"];
  return (
    <g>
      <rect x="40" y="215" width="110" height="88" rx="8" fill="#2a2118" stroke="url(#brassG)" strokeWidth="3" />
      <text x="95" y="230" textAnchor="middle" fontSize="8" fontWeight="700" fill="#d9b25c" letterSpacing="3">
        BEACON
      </text>
      <circle cx="95" cy="248" r="12" fill="#0e0a06" stroke="url(#brassG)" strokeWidth="2" />
      <line x1="95" y1="248" x2={solved ? 103 : 88} y2={solved ? 241 : 243} stroke={solved ? "#f6c453" : "#9b8b6a"} strokeWidth="2" strokeLinecap="round" />
      <circle cx="136" cy="226" r="4" fill={solved ? "#f6c453" : "#3a2a10"} filter={solved ? "url(#glow)" : undefined} />
      {lenses.map((c, i) => (
        <g key={c}>
          <circle cx={62 + i * 22} cy="270" r="10" fill="none" stroke="url(#brassG)" strokeWidth="2" />
          <circle cx={62 + i * 22} cy="270" r="7" fill={c} opacity={solved ? 1 : 0.78} filter={solved ? "url(#glow)" : undefined} />
        </g>
      ))}
      <rect x="52" y="288" width="86" height="8" rx="2" fill="#0e0a06" />
      {solved && (
        <g>
          <rect x="82" y="284" width="26" height="5" rx="2" fill="url(#brassG)" />
          <circle cx="112" cy="286" r="4.5" fill="none" stroke="#d9b25c" strokeWidth="2" />
        </g>
      )}
    </g>
  );
}

export function ChestArt({ open }: { open: boolean }) {
  return (
    <g>
      {/* body */}
      <rect x="300" y="346" width="104" height="46" rx="3" fill="url(#oakG)" stroke="#2a1a0e" strokeWidth="2" />
      {open ? (
        <>
          <rect x="304" y="346" width="96" height="9" fill="#0a0603" />
          {/* raised lid */}
          <path d="M298 346 L308 304 q44 -14 88 0 L406 346 Z" fill="#4d3420" stroke="#2a1a0e" strokeWidth="2" />
          <path d="M316 340 L322 312 q30 -8 60 0 L388 340 Z" fill="#2c1c10" />
        </>
      ) : (
        <>
          <path d="M300 346 V334 a52 15 0 0 1 104 0 V346 Z" fill="url(#oakG)" stroke="#2a1a0e" strokeWidth="2" />
          {/* combination lock plate */}
          <rect x="338" y="336" width="28" height="22" rx="3" fill="url(#brassG)" stroke="#5a3f10" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={342 + i * 6} y="342" width="4.5" height="9" rx="1" fill="#2a1a0a" />
          ))}
        </>
      )}
      {/* iron bands + rivets */}
      <rect x="314" y={open ? 346 : 322} width="9" height={open ? 46 : 70} fill="#1b1b1f" opacity="0.9" />
      <rect x="381" y={open ? 346 : 322} width="9" height={open ? 46 : 70} fill="#1b1b1f" opacity="0.9" />
      {[352, 384].map((y) => (
        <g key={y}>
          <circle cx="318.5" cy={y} r="1.6" fill="#6b6b75" />
          <circle cx="385.5" cy={y} r="1.6" fill="#6b6b75" />
        </g>
      ))}
    </g>
  );
}

export function CabinetArt({ open }: { open: boolean }) {
  return (
    <g>
      <rect x="440" y="146" width="96" height="189" rx="3" fill="url(#oakG)" stroke="#1d120a" strokeWidth="2" />
      <rect x="440" y="146" width="96" height="10" fill="#2a1a0e" />
      {open ? (
        <>
          <rect x="448" y="162" width="80" height="165" fill="#0a0603" />
          <rect x="448" y="236" width="80" height="4" fill="#4a3220" />
          <rect x="448" y="290" width="80" height="4" fill="#4a3220" />
          <polygon points="448,162 468,170 468,320 448,327" fill="#5a3d26" stroke="#2a1a0e" />
        </>
      ) : (
        <>
          <rect x="448" y="164" width="38" height="164" rx="2" fill="none" stroke="#2a1a0e" strokeWidth="2" />
          <rect x="490" y="164" width="38" height="164" rx="2" fill="none" stroke="#2a1a0e" strokeWidth="2" />
          <rect x="454" y="170" width="26" height="60" fill="#2a1a0e" opacity="0.35" />
          <rect x="496" y="170" width="26" height="60" fill="#2a1a0e" opacity="0.35" />
          {/* brass lock plate + keyhole */}
          <rect x="478" y="236" width="20" height="30" rx="4" fill="url(#brassG)" stroke="#5a3f10" />
          <circle cx="488" cy="247" r="3.5" fill="#1a0f05" />
          <path d="M486 248 h4 l1.5 9 h-7 Z" fill="#1a0f05" />
          {/* hinges */}
          {[182, 300].map((y) => (
            <g key={y}>
              <rect x="441" y={y} width="9" height="14" fill="url(#brassG)" />
              <rect x="526" y={y} width="9" height="14" fill="url(#brassG)" />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

export function DoorArt({ keyReady }: { keyReady: boolean }) {
  return (
    <g>
      {/* hanging sign */}
      <line x1="712" y1="62" x2="712" y2="74" stroke="#6b5a3a" />
      <line x1="758" y1="62" x2="758" y2="74" stroke="#6b5a3a" />
      <rect x="704" y="72" width="62" height="16" rx="2" fill="#2a1a0e" stroke="#b8893a" />
      <text x="735" y="84" textAnchor="middle" fontSize="9" fontWeight="800" fill="#f6c453" letterSpacing="2">
        HARBOUR
      </text>
      {/* frame + door */}
      <rect x="686" y="92" width="96" height="250" fill="#120a06" stroke="#3a2a1a" strokeWidth="2" />
      <rect x="693" y="99" width="82" height="243" fill="url(#oakG)" />
      {[711, 729, 747, 765].map((x) => (
        <line key={x} x1={x} y1="99" x2={x} y2="342" stroke="#1d120a" strokeWidth="1.5" />
      ))}
      {[130, 220, 305].map((y) => (
        <g key={y}>
          <rect x="693" y={y} width="82" height="10" fill="#1b1b1f" />
          {[701, 721, 741, 761].map((x) => (
            <circle key={x} cx={x} cy={y + 5} r="1.8" fill="#6b6b75" />
          ))}
        </g>
      ))}
      {/* heavy lock + keyhole */}
      <rect x="704" y="176" width="26" height="40" rx="4" fill="#1b1b1f" stroke="#4a4a55" strokeWidth="2" />
      <circle cx="717" cy="192" r="4" fill={keyReady ? "#f6c453" : "#060606"} className={keyReady ? "anim-blink" : undefined} filter={keyReady ? "url(#glow)" : undefined} />
      <path d="M715 193 h4 l1.5 11 h-7 Z" fill={keyReady ? "#f6c453" : "#060606"} className={keyReady ? "anim-blink" : undefined} />
      <rect x="741" y="196" width="8" height="30" rx="4" fill="url(#brassG)" />
      {/* moonlight under the door */}
      <rect x="693" y="339" width="82" height="3" fill="#9cc7e6" opacity="0.5" />
    </g>
  );
}
