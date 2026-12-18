// Simple, high-contrast pill drawings that are easy to tell apart.
export default function PillIcon({ shape, size = 48 }) {
  const common = { width: size, height: size, viewBox: '0 0 60 60', 'aria-hidden': true };
  const ink = '#0F172A';

  if (shape === 'round-yellow') {
    return (
      <svg {...common}>
        <circle cx="30" cy="30" r="21" fill="#FACC15" stroke={ink} strokeWidth="3.5" />
        <line x1="14" y1="30" x2="46" y2="30" stroke={ink} strokeWidth="3.5" />
      </svg>
    );
  }
  if (shape === 'capsule-gold') {
    return (
      <svg {...common}>
        <g transform="rotate(-30 30 30)">
          <rect x="8" y="18" width="44" height="24" rx="12" fill="#F59E0B" stroke={ink} strokeWidth="3.5" />
          <line x1="30" y1="18" x2="30" y2="42" stroke={ink} strokeWidth="3.5" />
        </g>
      </svg>
    );
  }
  if (shape === 'round-green') {
    return (
      <svg {...common}>
        <circle cx="30" cy="30" r="21" fill="#34D399" stroke={ink} strokeWidth="3.5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="6" y="18" width="48" height="24" rx="12" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
      <line x1="30" y1="18" x2="30" y2="42" stroke={ink} strokeWidth="3.5" />
    </svg>
  );
}
