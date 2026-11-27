/** Compact icons for the patient home dashboard */

type IconProps = { className?: string; size?: number };

export function IconPill({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="3.5" y="9" width="17" height="6" rx="3" transform="rotate(-35 12 12)" fill="currentColor" opacity="0.18" />
      <rect x="3.5" y="9" width="17" height="6" rx="3" transform="rotate(-35 12 12)" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.2 8.4l3.6 5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconFlask({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M9 3h6M10 3v5.2L5.8 16.5A2.6 2.6 0 0 0 8.1 20h7.8a2.6 2.6 0 0 0 2.3-3.5L14 8.2V3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 14h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function IconCalendar({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="8.5" cy="14.5" r="1.1" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1.1" fill="currentColor" />
      <circle cx="15.5" cy="14.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function IconMic({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="9" y="3.5" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.12" />
      <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9 20.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconRecord({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.4" fill="currentColor" />
    </svg>
  );
}

export function IconShield({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M12 3.5 19 6.5v5.2c0 4.2-2.9 7.4-7 8.8-4.1-1.4-7-4.6-7-8.8V6.5L12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="currentColor" fillOpacity="0.12" />
      <path d="M9.2 12.1 11.1 14l3.8-4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconHeartPulse({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M12 20s-7.2-4.4-9.2-8.2C1.2 8.8 2.7 5.5 6 5.2c1.8-.2 3.3.7 4 1.9.7-1.2 2.2-2.1 4-1.9 3.3.3 4.8 3.6 3.2 6.6C19.2 15.6 12 20 12 20Z" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.12" />
      <path d="M7.5 12.2h2.2l1.2-2.4 1.8 4.6 1.3-2.2H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconUsers({ className, size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.5" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 19c.4-3 2.5-4.5 5-4.5s4.6 1.5 5 4.5M13.5 14.8c1.4-.5 3.2-.3 4.5 1.3.5.7.8 1.5.9 2.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconCheck({ className, size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 12.5 10 17.5 19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconArrow({ className, size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Circular progress for adherence / day completion */
export function ProgressRing({
  value,
  size = 88,
  stroke = 8,
  label,
  sub,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label: string;
  sub?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(13,159,143,0.15)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#veyaRing)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="veyaRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3dd6c6" />
            <stop offset="100%" stopColor="#0d9f8f" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-lg font-extrabold leading-none tracking-tight text-veya-ink">
            {Math.round(pct)}%
          </p>
          <p className="mt-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-veya-muted">
            {label}
          </p>
          {sub ? (
            <p className="text-[0.65rem] font-semibold text-veya-teal">{sub}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Mini bar chart for weekly adherence visual */
export function WeekBars({
  values,
}: {
  values: number[];
}) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div className="flex h-[72px] items-end justify-between gap-1.5" aria-hidden>
      {values.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div className="flex h-14 w-full items-end justify-center">
            <div
              className="w-full max-w-[14px] rounded-full bg-gradient-to-t from-veya-teal-deep to-veya-aqua"
              style={{ height: `${Math.max(12, v)}%` }}
            />
          </div>
          <span className="text-[0.6rem] font-bold text-veya-muted">{days[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** Soft illustrated care scene for hero (no external assets) */
export function CareHeroArt() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="heroSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d4f5ef" />
          <stop offset="55%" stopColor="#e8f1ff" />
          <stop offset="100%" stopColor="#ffe8e1" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="28" fill="url(#heroSky)" />
      <circle cx="250" cy="58" r="36" fill="#fff" opacity="0.55" />
      <circle cx="70" cy="150" r="48" fill="#0d9f8f" opacity="0.12" />
      {/* phone */}
      <rect x="118" y="36" width="84" height="128" rx="16" fill="#0c1f1b" />
      <rect x="124" y="44" width="72" height="112" rx="12" fill="#fff" />
      <rect x="132" y="54" width="40" height="8" rx="4" fill="#0d9f8f" />
      <rect x="132" y="70" width="56" height="6" rx="3" fill="#d4f5ef" />
      <rect x="132" y="84" width="48" height="6" rx="3" fill="#d4f5ef" />
      {/* waveform */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const h = [10, 22, 34, 18, 40, 16, 28][i];
        return (
          <rect
            key={i}
            x={138 + i * 8}
            y={120 - h / 2}
            width="5"
            height={h}
            rx="2.5"
            fill="#3dd6c6"
          />
        );
      })}
      {/* people */}
      <circle cx="54" cy="88" r="18" fill="#E3BDA0" />
      <path d="M30 140c2-24 12-34 24-34s22 10 24 34" fill="#172633" />
      <circle cx="268" cy="96" r="16" fill="#B7795A" />
      <path d="M246 144c2-20 10-28 22-28s20 8 22 28" fill="#0d9f8f" />
      {/* heart */}
      <path
        d="M160 168c-12-8-10-20-4-20 2 0 4 3 4 3s2-3 4-3c6 0 8 12-4 20z"
        fill="#ff7a59"
      />
    </svg>
  );
}
