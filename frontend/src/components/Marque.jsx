export default function Marque({ taille = 28, bleu = false }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cp-fond" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bleu ? '#1478c8' : '#2a201c'} />
          <stop offset="100%" stopColor={bleu ? '#073763' : '#120e0d'} />
        </linearGradient>
        <linearGradient id="cp-or" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={bleu ? '#38bdf8' : '#c68b45'} />
          <stop offset="100%" stopColor={bleu ? '#e0f2fe' : '#f4d6a4'} />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#cp-fond)" stroke={bleu ? 'rgba(125,211,252,0.55)' : 'rgba(215,165,95,0.35)'} strokeWidth="0.8" />
      <path d="M8 24.5v-5M15 24.5v-8.5M22 24.5v-11" stroke={bleu ? '#7dd3fc' : '#c68b45'} strokeWidth="3.4" strokeLinecap="round" opacity="0.7" />
      <path d="M7 13.5L22 7M16.5 6.5H22V12" fill="none" stroke="url(#cp-or)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
