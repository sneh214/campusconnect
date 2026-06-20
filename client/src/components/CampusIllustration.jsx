export default function CampusIllustration() {
  return (
    <svg viewBox="0 0 480 360" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="480" height="360" rx="24" fill="url(#bgGlow)" />

      {/* Connection lines between nodes */}
      <g stroke="#334155" strokeWidth="1.5" opacity="0.6">
        <line x1="120" y1="120" x2="240" y2="180" />
        <line x1="240" y1="180" x2="360" y2="110" />
        <line x1="240" y1="180" x2="180" y2="270" />
        <line x1="240" y1="180" x2="320" y2="260" />
        <line x1="120" y1="120" x2="180" y2="270" />
      </g>

      {/* Center node — the app */}
      <circle cx="240" cy="180" r="38" fill="#2563eb" />
      <g transform="translate(222,162)">
        <path d="M18 4 L32 11 L18 18 L4 11 Z" fill="white" />
        <path d="M10 14 V22 C10 25 26 25 26 22 V14" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      {/* Student node 1 - top left */}
      <circle cx="120" cy="120" r="26" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
      <circle cx="120" cy="112" r="7" fill="#60a5fa" />
      <path d="M106 132 C106 122 134 122 134 132" fill="#60a5fa" />

      {/* Student node 2 - top right */}
      <circle cx="360" cy="110" r="26" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
      <circle cx="360" cy="102" r="7" fill="#fbbf24" />
      <path d="M346 122 C346 112 374 112 374 122" fill="#fbbf24" />

      {/* Student node 3 - bottom left */}
      <circle cx="180" cy="270" r="26" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
      <circle cx="180" cy="262" r="7" fill="#34d399" />
      <path d="M166 282 C166 272 194 272 194 282" fill="#34d399" />

      {/* Student node 4 - bottom right */}
      <circle cx="320" cy="260" r="26" fill="#1e293b" stroke="#ec4899" strokeWidth="2" />
      <circle cx="320" cy="252" r="7" fill="#f472b6" />
      <path d="M306 272 C306 262 334 262 334 272" fill="#f472b6" />

      {/* Floating notification dot */}
      <circle cx="380" cy="180" r="6" fill="#ef4444">
        <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Small chat bubble accent */}
      <g transform="translate(60, 200)">
        <rect x="0" y="0" width="50" height="32" rx="10" fill="#1e293b" stroke="#334155" />
        <circle cx="14" cy="16" r="3" fill="#64748b" />
        <circle cx="25" cy="16" r="3" fill="#64748b" />
        <circle cx="36" cy="16" r="3" fill="#64748b" />
      </g>
    </svg>
  );
}