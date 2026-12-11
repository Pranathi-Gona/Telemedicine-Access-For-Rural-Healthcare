function HeroIllustration({ label }) {
  return (
    <svg
      viewBox="0 0 520 400"
      role="img"
      aria-label={label}
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <defs>
        <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#ccfbf1" />
        </linearGradient>
        <radialGradient id="hSun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0.25" />
        </radialGradient>
        <linearGradient id="hField" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="hGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ee7b7" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
        <clipPath id="hScreen">
          <rect x="162" y="108" width="196" height="120" rx="12" />
        </clipPath>
      </defs>

      <rect width="520" height="400" rx="28" fill="url(#hSky)" />
      <circle cx="420" cy="86" r="58" fill="url(#hSun)" />

      <g fill="#5eead4" opacity="0.95">
        <rect x="36" y="228" width="44" height="32" />
        <polygon points="30,228 58,203 86,228" />
        <rect x="96" y="238" width="34" height="24" />
        <polygon points="90,238 113,218 136,238" />
        <rect x="372" y="232" width="42" height="30" />
        <polygon points="366,232 393,208 420,232" />
      </g>

      <path
        d="M0 262 C120 238 220 280 340 258 C420 244 480 252 520 246 V400 H0 Z"
        fill="url(#hField)"
      />
      <path
        d="M0 318 C140 296 260 340 380 316 C450 302 490 308 520 304 V400 H0 Z"
        fill="url(#hGrass)"
      />

      <g
        stroke="#b45309"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="#fbbf24"
      >
        {[20, 36, 52, 468, 484, 500].map((x, i) => (
          <g key={x}>
            <line x1={x} y1="392" x2={x} y2={334 - (i % 3) * 8} />
            <ellipse
              cx={x}
              cy={326 - (i % 3) * 8}
              rx="4"
              ry="10"
              stroke="none"
            />
          </g>
        ))}
      </g>

      <rect
        x="150"
        y="96"
        width="220"
        height="168"
        rx="18"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <g clipPath="url(#hScreen)">
        <rect x="162" y="108" width="196" height="120" fill="#ecfeff" />
        <ellipse
          cx="260"
          cy="236"
          rx="62"
          ry="52"
          fill="#ffffff"
          stroke="#99f6e4"
          strokeWidth="2"
        />
        <circle cx="260" cy="156" r="24" fill="#fcd9b6" />
        <path
          d="M236 152 q4-26 24-26 q20 0 24 26 q-8-12-24-12 q-16 0-24 12z"
          fill="#1e293b"
        />
        <path
          d="M238 196 q0 24 22 24 q22 0 22-24"
          fill="none"
          stroke="#2563eb"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="260" cy="222" r="6" fill="#2563eb" />
        <rect
          x="294"
          y="164"
          width="56"
          height="56"
          rx="10"
          fill="#ede9fe"
          stroke="#ffffff"
          strokeWidth="3"
        />
        <circle cx="322" cy="184" r="10" fill="#fcd9b6" />
        <path d="M302 218 q0-18 20-18 q20 0 20 18z" fill="#8b5cf6" />
      </g>
      <circle cx="176" cy="120" r="5" fill="#22c55e" />
      <circle cx="232" cy="246" r="9" fill="#e2e8f0" />
      <circle cx="260" cy="246" r="9" fill="#e2e8f0" />
      <circle cx="288" cy="246" r="9" fill="#fb7185" />

      <circle
        cx="150"
        cy="110"
        r="22"
        fill="#ffffff"
        stroke="#99f6e4"
        strokeWidth="2"
      />
      <path d="M146 98h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#14b8a6" />
    </svg>
  );
}

export default HeroIllustration;
