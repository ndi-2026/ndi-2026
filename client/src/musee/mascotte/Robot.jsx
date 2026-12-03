// Unit-46 dessiné en SVG (placeholder du futur modèle 3D / sprite).
// `alerte` (0 → 1) : plus on avance vers 2046, plus ses yeux virent au rouge.
// `croupier` : visière verte et nœud papillon, pour la roue.
import { cn } from '@/lib/utils';

export default function Robot({ alerte = 0, parle = false, anime = true, croupier = false, className }) {
  const oeil = alerte > 0.5 ? 'var(--signal)' : '#e9f2ff';
  return (
    <svg viewBox="0 0 64 72" className={cn('h-auto w-14', className)} aria-hidden>
      {/* antenne */}
      <line x1="32" y1="4" x2="32" y2="14" stroke="currentColor" strokeWidth="2" />
      <circle
        cx="32"
        cy="4"
        r="3"
        fill="var(--signal)"
        style={anime ? { animation: 'pulse-signal 2.4s ease-in-out infinite' } : undefined}
      />
      {/* tête */}
      <rect x="8" y="14" width="48" height="36" rx="6" fill="#1c1b19" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="19" width="38" height="24" rx="3" fill="#0c0c0b" />
      {/* yeux */}
      <g style={anime ? { animation: 'clignote 4s steps(1) infinite', animationDelay: '1.7s' } : undefined}>
        <rect x="19" y="26" width="8" height={parle ? 4 : 8} rx="1" fill={oeil} />
        <rect x="37" y="26" width="8" height={parle ? 4 : 8} rx="1" fill={oeil} />
      </g>
      {/* bouche (barre de chargement) */}
      <rect x="22" y="37" width="20" height="2" fill={oeil} opacity={parle ? 1 : 0.35} />
      {/* oreilles */}
      <rect x="3" y="26" width="5" height="12" rx="1" fill="currentColor" />
      <rect x="56" y="26" width="5" height="12" rx="1" fill="currentColor" />
      {/* corps */}
      <rect x="18" y="52" width="28" height="16" rx="3" fill="#1c1b19" stroke="currentColor" strokeWidth="2" />
      <text x="32" y="63.5" textAnchor="middle" fontSize="7" fontFamily="IBM Plex Mono, monospace" fill="#e9f2ff">
        46
      </text>
      {croupier && (
        <>
          {/* visière de croupier */}
          <path d="M6 18 Q32 4 58 18 L54 22 Q32 12 10 22 Z" fill="#1f6b4a" opacity="0.9" />
          <path d="M6 18 Q32 4 58 18" fill="none" stroke="#0f3a28" strokeWidth="1.2" />
          {/* nœud papillon */}
          <path d="M32 54 L23 49.5 L23 58.5 Z M32 54 L41 49.5 L41 58.5 Z" fill="var(--signal)" />
          <rect x="30" y="52" width="4" height="4" rx="1" fill="#7a0d1c" />
        </>
      )}
    </svg>
  );
}
