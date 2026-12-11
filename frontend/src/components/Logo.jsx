function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#logoGrad)" />
      <path d="M22 11h4v11h11v4H26v11h-4V26H11v-4h11z" fill="#fff" />
      <path d="M8 38c4-4 8-4 12 0s8 4 12 0 6-3 8-2" stroke="#fde68a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default Logo;