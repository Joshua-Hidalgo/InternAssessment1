// Pure SVG drawings for the room (viewBox 0 0 800 500). No logic here:
// each piece only receives booleans describing what it should look like.

export function Badge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <circle r="11" fill="#34d399" stroke="#052e1f" strokeWidth="2" />
      <path
        d="M-5 0 L-1.5 4 L5.5 -4"
        fill="none"
        stroke="#052e1f"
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
        <stop offset="0" stopColor="#0a1322" />
        <stop offset="1" stopColor="#14233e" />
      </linearGradient>
      <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d1626" />
        <stop offset="1" stopColor="#050a14" />
      </linearGradient>
      <linearGradient id="coneG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a5f3fc" stopOpacity="0.30" />
        <stop offset="1" stopColor="#a5f3fc" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="steelG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#334155" />
        <stop offset="0.5" stopColor="#475569" />
        <stop offset="1" stopColor="#2b3646" />
      </linearGradient>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0f172a" />
        <stop offset="1" stopColor="#1e3a5f" />
      </linearGradient>
      <linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a4330" />
        <stop offset="1" stopColor="#3a2a1d" />
      </linearGradient>
      <radialGradient id="vignetteG" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.72" />
      </radialGradient>
      <pattern id="hazard" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="14" height="14" fill="#fbbf24" />
        <rect width="7" height="14" fill="#111827" />
      </pattern>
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

/** Walls, floor, ceiling lamp and the (non-clickable) desk. */
export function Scene() {
  return (
    <g>
      {/* wall + panel seams */}
      <rect width="800" height="332" fill="url(#wallG)" />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={i * 100} y1="30" x2={i * 100} y2="322" stroke="#1b2d4a" strokeWidth="2" opacity="0.55" />
      ))}
      {/* ceiling + pipes */}
      <rect width="800" height="30" fill="#080f1c" />
      <rect y="9" width="800" height="7" fill="#15243d" />
      <rect y="30" width="800" height="2" fill="#22d3ee" opacity="0.3" />
      {/* floor */}
      <rect y="332" width="800" height="168" fill="url(#floorG)" />
      <rect y="322" width="800" height="10" fill="#080f1c" />
      {[-300, -150, 0, 150, 300, 450, 600, 750, 900, 1050].map((x) => (
        <line key={x} x1={x} y1="500" x2={400 + (x - 400) * 0.35} y2="332" stroke="#14243d" strokeWidth="1.5" />
      ))}
      {[355, 392, 440].map((y) => (
        <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#14243d" strokeWidth="1.5" />
      ))}
      {/* ceiling lamp + light cone */}
      <rect x="378" y="30" width="44" height="9" rx="3" fill="#1e293b" />
      <ellipse cx="400" cy="41" rx="20" ry="4" fill="#cffafe" opacity="0.9" />
      <polygon className="lamp-cone" points="384,42 416,42 620,332 180,332" fill="url(#coneG)" />

      {/* floor shadows */}
      <ellipse cx="290" cy="402" rx="140" ry="12" fill="#000" opacity="0.4" />
      <ellipse cx="488" cy="340" rx="60" ry="7" fill="#000" opacity="0.4" />
      <ellipse cx="612" cy="340" rx="76" ry="7" fill="#000" opacity="0.4" />

      {/* desk (scenery) */}
      <rect x="170" y="262" width="240" height="14" rx="2" fill="url(#woodG)" stroke="#6b5036" />
      <rect x="180" y="276" width="10" height="128" fill="#2e2118" />
      <rect x="392" y="276" width="10" height="128" fill="#2e2118" />
      {/* desk props: lamp + papers + mug */}
      <rect x="196" y="256" width="26" height="6" rx="2" fill="#1e293b" />
      <path d="M209 256 L222 228 L240 222" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
      <path d="M236 218 L252 226 L240 232 Z" fill="#fbbf24" />
      <polygon points="244,232 262,232 256,262 236,262" fill="#fde68a" opacity="0.12" />
      <rect x="262" y="252" width="40" height="10" fill="#e2e8f0" opacity="0.85" />
      <rect x="266" y="246" width="36" height="6" fill="#cbd5e1" opacity="0.85" />
      <rect x="336" y="246" width="12" height="16" rx="2" fill="#0e7490" />
    </g>
  );
}

export function Vignette() {
  return <rect width="800" height="500" fill="url(#vignetteG)" pointerEvents="none" />;
}

export function CalendarArt({ taken }: { taken: boolean }) {
  return (
    <g>
      <rect x="60" y="70" width="90" height="105" rx="3" fill="#e2e8f0" />
      <rect x="60" y="70" width="90" height="24" rx="3" fill="#b91c1c" />
      <text x="105" y="87" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" letterSpacing="2">
        DEC
      </text>
      {[0, 1, 2, 3, 4].map((r) =>
        [0, 1, 2, 3, 4, 5, 6].map((c) => (
          <rect key={`${r}-${c}`} x={66 + c * 11.5} y={102 + r * 11} width="8" height="6" rx="1" fill="#94a3b8" />
        ))
      )}
      {taken ? (
        <path
          d="M58 158 L70 166 L80 159 L92 168 L104 160 L116 169 L128 161 L140 168 L152 158 L152 178 L58 178 Z"
          fill="#0f1b30"
        />
      ) : (
        <>
          <text x="105" y="167" textAnchor="middle" fontSize="9" fill="#475569">
            1987
          </text>
          <ellipse cx="105" cy="164" rx="17" ry="8" fill="none" stroke="#dc2626" strokeWidth="1.5" />
        </>
      )}
    </g>
  );
}

export function PaintingArt({ revealed, uvReady }: { revealed: boolean; uvReady: boolean }) {
  return (
    <g>
      <rect x="240" y="60" width="180" height="110" fill="#5b4426" stroke="#8a6a3b" strokeWidth="3" />
      <rect x="250" y="70" width="160" height="90" fill="url(#skyG)" />
      <circle cx="380" cy="96" r="12" fill="#fde68a" opacity="0.9" />
      <polygon points="250,142 290,106 322,130 352,100 410,142 410,160 250,160" fill="#16253f" />
      <polygon points="250,150 300,126 340,146 380,122 410,150 410,160 250,160" fill="#0f1b30" />
      <rect x="250" y="146" width="160" height="14" fill="#0e7490" opacity="0.45" />
      {revealed && (
        <g filter="url(#glow)">
          <circle cx="300" cy="140" r="7" fill="#ef4444" />
          <circle cx="330" cy="140" r="7" fill="#3b82f6" />
          <circle cx="360" cy="140" r="7" fill="#22c55e" />
          {["1", "2", "3"].map((n, i) => (
            <text key={n} x={300 + i * 30} y="122" textAnchor="middle" fontSize="14" fontWeight="700" fill="#c4b5fd">
              {n}
            </text>
          ))}
        </g>
      )}
      {uvReady && !revealed && (
        <rect x="250" y="70" width="160" height="90" fill="#a78bfa" opacity="0.28" className="anim-flicker" />
      )}
    </g>
  );
}

const BOOK_COLORS = ["#7f1d1d", "#1e3a8a", "#14532d", "#78350f", "#4c1d95", "#0f766e", "#9a3412"];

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
      <rect x="555" y="60" width="115" height="275" fill="#1b1410" stroke="#3b2a1e" strokeWidth="3" />
      {rows.map((books, r) => {
        const shelfY = 60 + (r + 1) * 68;
        return (
          <g key={r}>
            {books.map((b, i) => (
              <rect key={i} x={b.x} y={shelfY - b.h} width={b.w} height={b.h} fill={b.c} opacity="0.9" />
            ))}
            <rect x="558" y={shelfY} width="109" height="5" fill="#3b2a1e" />
          </g>
        );
      })}
    </g>
  );
}

export function PanelArt({ solved }: { solved: boolean }) {
  const buttons = ["#ef4444", "#3b82f6", "#22c55e", "#eab308"];
  return (
    <g>
      <rect x="40" y="215" width="110" height="88" rx="6" fill="#0f1b2e" stroke={solved ? "#34d399" : "#22d3ee"} strokeOpacity="0.6" />
      <rect x="50" y="224" width="90" height="24" rx="3" fill="#020617" />
      <text
        x="95"
        y="240"
        textAnchor="middle"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="700"
        fill={solved ? "#34d399" : "#f87171"}
        className={solved ? undefined : "anim-blink"}
      >
        {solved ? "ONLINE" : "OFFLINE"}
      </text>
      {buttons.map((c, i) => (
        <circle
          key={c}
          cx={62 + i * 22}
          cy="267"
          r="8"
          fill={c}
          opacity={solved ? 1 : 0.8}
          filter={solved ? "url(#glow)" : undefined}
        />
      ))}
      <rect x="52" y="284" width="86" height="6" rx="2" fill="#020617" />
      {solved && <rect x="72" y="280" width="46" height="12" rx="2" fill="#67e8f9" />}
    </g>
  );
}

export function DrawerArt({ open }: { open: boolean }) {
  return (
    <g>
      <rect x="305" y="276" width="96" height="76" fill="#2e2118" stroke="#4a3727" />
      {open ? (
        <>
          <rect x="311" y="282" width="84" height="14" fill="#0b0f19" />
          <rect x="309" y="300" width="88" height="48" rx="2" fill="url(#woodG)" stroke="#6b5036" />
          <rect x="339" y="310" width="28" height="5" rx="2" fill="#a8a29e" />
        </>
      ) : (
        <rect x="311" y="284" width="84" height="60" rx="2" fill="url(#woodG)" stroke="#6b5036" />
      )}
      {/* keypad plate */}
      {!open && (
        <g>
          <rect x="324" y="296" width="30" height="38" rx="3" fill="#0f172a" stroke="#334155" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect key={`${r}${c}`} x={329 + c * 8} y={308 + r * 8} width="5" height="5" rx="1" fill="#64748b" />
            ))
          )}
          <circle cx="339" cy="302" r="2.5" fill="#f87171" className="anim-blink" />
        </g>
      )}
      <circle cx="373" cy={open ? 324 : 314} r="4" fill="#a8a29e" />
    </g>
  );
}

export function LockerArt({ open }: { open: boolean }) {
  return (
    <g>
      <rect x="440" y="140" width="96" height="195" rx="3" fill="url(#steelG)" stroke="#0b1220" strokeWidth="2" />
      {open ? (
        <>
          <rect x="448" y="148" width="80" height="179" fill="#060a12" />
          <polygon points="448,148 472,156 472,320 448,327" fill="#3b4a5f" />
          <rect x="478" y="300" width="36" height="22" fill="#111827" />
        </>
      ) : (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="456" y={156 + i * 8} width="64" height="3" rx="1.5" fill="#1e293b" />
          ))}
          <rect x="513" y="215" width="6" height="34" rx="3" fill="#94a3b8" />
          {/* padlock */}
          <path d="M479 232 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke="#fbbf24" strokeWidth="3" />
          <rect x="473" y="232" width="24" height="18" rx="3" fill="#fbbf24" />
          <circle cx="485" cy="241" r="2.5" fill="#78350f" />
        </>
      )}
    </g>
  );
}

export function DoorArt({ cardReady }: { cardReady: boolean }) {
  return (
    <g>
      {/* EXIT sign */}
      <rect x="706" y="62" width="56" height="20" rx="3" fill="#052e1f" stroke="#34d399" />
      <text x="734" y="77" textAnchor="middle" fontSize="13" fontWeight="800" fill="#34d399" letterSpacing="3" filter="url(#glow)">
        EXIT
      </text>
      {/* frame + door */}
      <rect x="686" y="90" width="96" height="252" fill="#080f1c" stroke="#1e3354" strokeWidth="2" />
      <rect x="693" y="97" width="82" height="245" fill="url(#steelG)" />
      <rect x="693" y="97" width="82" height="16" fill="url(#hazard)" />
      <rect x="722" y="128" width="26" height="14" rx="2" fill="#020617" stroke="#22d3ee" strokeOpacity="0.5" />
      <rect x="708" y="190" width="6" height="40" rx="3" fill="#94a3b8" />
      {/* card reader */}
      <rect x="774" y="192" width="22" height="46" rx="3" fill="#0f172a" stroke="#334155" />
      <rect x="779" y="212" width="12" height="18" rx="1" fill="#020617" />
      <circle
        cx="785"
        cy="202"
        r="4"
        fill={cardReady ? "#fbbf24" : "#ef4444"}
        className={cardReady ? "anim-blink" : undefined}
      />
    </g>
  );
}
