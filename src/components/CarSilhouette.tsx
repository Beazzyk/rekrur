export function CarSilhouette() {
  const wheels = [
    { cx: 80,  cy: 130, key: 'fl', dur: 8 },
    { cx: 320, cy: 130, key: 'fr', dur: 9 },
    { cx: 80,  cy: 555, key: 'rl', dur: 10 },
    { cx: 320, cy: 555, key: 'rr', dur: 11 },
  ]

  return (
    <svg viewBox="0 0 400 700" width="100%" height="100%"
      preserveAspectRatio="xMidYMid meet" style={{ opacity: 0.7 }}>
      <defs>
        <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0"   stopColor="rgba(59,130,246,0.10)" />
          <stop offset="0.5" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="1"   stopColor="rgba(245,158,11,0.10)" />
        </linearGradient>
        <linearGradient id="windowGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(96,165,250,0.18)" />
          <stop offset="1" stopColor="rgba(96,165,250,0.05)" />
        </linearGradient>
      </defs>

      {/* Body */}
      <path
        d="M 100 80 C 100 50, 130 30, 200 30 C 270 30, 300 50, 300 80
           L 305 240 C 308 260, 308 280, 305 300 L 305 480
           C 308 500, 308 540, 305 560 L 300 640
           C 300 670, 270 685, 200 685 C 130 685, 100 670, 100 640
           L 95 560 C 92 540, 92 500, 95 480 L 95 300
           C 92 280, 92 260, 95 240 Z"
        fill="url(#bodyGrad)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />

      {/* Windshield */}
      <path d="M 120 100 C 130 90, 270 90, 280 100 L 290 200 C 280 210, 120 210, 110 200 Z"
        fill="url(#windowGrad)" stroke="rgba(96,165,250,0.25)" strokeWidth="1" />
      {/* Rear window */}
      <path d="M 120 600 C 130 590, 270 590, 280 600 L 290 660 C 280 670, 120 670, 110 660 Z"
        fill="url(#windowGrad)" stroke="rgba(245,158,11,0.2)" strokeWidth="1" />

      {/* Roof lines */}
      <line x1="115" y1="220" x2="285" y2="220" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
      <line x1="115" y1="585" x2="285" y2="585" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

      {/* Wheels sticking out on both sides */}
      {wheels.map((w) => (
        <g key={w.key} transform={`translate(${w.cx} ${w.cy})`}>
          <rect x="-22" y="-44" width="44" height="88" rx="10"
            fill="#0a0a0f" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
            {[-36, -24, -12, 0, 12, 24, 36].map((y) => (
              <line key={y} x1="-18" y1={y} x2="18" y2={y} />
            ))}
          </g>
          <line x1="-22" y1="-2" x2="22" y2="-2" stroke="rgba(96,165,250,0.35)" strokeWidth="0.8" />
          <line x1="-22" y1="2"  x2="22" y2="2"  stroke="rgba(245,158,11,0.25)"  strokeWidth="0.8" />
          <g>
            <circle r="11" fill="#12131a" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
            <circle r="3"  fill="rgba(96,165,250,0.6)" />
            <g stroke="rgba(255,255,255,0.4)" strokeWidth="1.4" strokeLinecap="round">
              <line x1="0" y1="-9" x2="0" y2="-4" />
              <line x1="0" y1="9"  x2="0" y2="4" />
              <line x1="-9" y1="0" x2="-4" y2="0" />
              <line x1="9" y1="0"  x2="4"  y2="0" />
              <line x1="-6.4" y1="-6.4" x2="-2.8" y2="-2.8" />
              <line x1="6.4"  y1="6.4"  x2="2.8"  y2="2.8" />
              <line x1="-6.4" y1="6.4"  x2="-2.8" y2="2.8" />
              <line x1="6.4"  y1="-6.4" x2="2.8"  y2="-2.8" />
            </g>
            <animateTransform attributeName="transform" type="rotate"
              from="0 0 0" to="360 0 0" dur={`${w.dur}s`} repeatCount="indefinite" />
          </g>
        </g>
      ))}

      <text x="200" y="22" textAnchor="middle"
        fill="rgba(148,163,184,0.5)"
        fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="3">
        PRZÓD
      </text>
      <text x="200" y="700" textAnchor="middle"
        fill="rgba(148,163,184,0.4)"
        fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="3">
        TYŁ
      </text>
    </svg>
  )
}
