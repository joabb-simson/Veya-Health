/** Onboarding slide illustrations adapted from the Veya design board. */

import type { ReactNode } from "react";

const N = "#172633";
const T = "#4C9A91";
const S = "#DCEBE5";
const SL = "#52616A";
const W = "#fff";

function Person({
  x,
  y,
  k,
  skin,
  hair,
  body,
  flip,
  coat,
}: {
  x: number;
  y: number;
  k: number;
  skin: string;
  hair: string;
  body: string;
  flip?: boolean;
  coat?: boolean;
}) {
  const f = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * f} ${k})`}>
      <path d="M-105 230Q-105 90 0 90Q105 90 105 230Z" fill={body} />
      {coat ? <path d="M-30 92L0 170L30 92Z" fill={W} /> : null}
      <rect x={-18} y={55} width={36} height={50} rx={14} fill={skin} />
      <circle cx={0} cy={0} r={62} fill={skin} />
      <path
        d="M-66 -6Q-70 -70 0 -70Q70 -70 66 -6Q40 -40 0 -36Q-40 -40 -66 -6Z"
        fill={hair}
      />
      <circle cx={-22} cy={6} r={4.5} fill={N} />
      <circle cx={22} cy={6} r={4.5} fill={N} />
      <path
        d="M-14 30Q0 40 14 30"
        stroke={N}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Heart({
  x,
  y,
  k,
  c,
}: {
  x: number;
  y: number;
  k: number;
  c: string;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M0 28C-40 -2 -34 -34 -14 -34C-4 -34 0 -26 0 -26C0 -26 4 -34 14 -34C34 -34 40 -2 0 28Z"
      fill={c}
    />
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 800 800" className="h-full w-full" aria-hidden>
      <circle cx={400} cy={400} r={380} fill={S} />
      {children}
    </svg>
  );
}

export function IllListen() {
  return (
    <Frame>
      <rect x={215} y={105} width={370} height={170} rx={46} fill={W} />
      <path d="M360 270L400 322L430 270Z" fill={W} />
      {[250, 200, 150].map((w, i) => (
        <rect
          key={w}
          x={265}
          y={150 + i * 36}
          width={w}
          height={14}
          rx={7}
          fill={i ? S : T}
        />
      ))}
      <Person x={235} y={470} k={1.3} skin="#E3BDA0" hair={N} body={N} coat />
      <Person
        x={565}
        y={500}
        k={1.3}
        skin="#B7795A"
        hair="#2B3A45"
        body={T}
        flip
      />
      <Heart x={400} y={640} k={1} c={T} />
    </Frame>
  );
}

export function IllCapture() {
  const bars = [20, 50, 90, 60, 120, 70, 40, 80, 24];
  return (
    <Frame>
      <rect x={250} y={95} width={300} height={560} rx={52} fill={N} />
      <rect x={266} y={111} width={268} height={528} rx={38} fill={W} />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={292 + i * 26}
          y={210 - h / 2}
          width={12}
          height={h}
          rx={6}
          fill={T}
        />
      ))}
      <path
        d="M400 268L400 300"
        stroke={S}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle
            cx={305}
            cy={350 + i * 90}
            r={22}
            fill={i < 2 ? T : S}
          />
          <path
            d={`M295 ${350 + i * 90}l8 9l14-17`}
            stroke={i < 2 ? W : SL}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x={343}
            y={338 + i * 90}
            width={[150, 170, 120][i]}
            height={14}
            rx={7}
            fill={N}
          />
          <rect
            x={343}
            y={360 + i * 90}
            width={[100, 90, 110][i]}
            height={10}
            rx={5}
            fill={S}
          />
        </g>
      ))}
      <Person x={120} y={560} k={0.95} skin="#E3BDA0" hair={N} body={N} coat />
    </Frame>
  );
}

export function IllLanguage() {
  return (
    <Frame>
      <rect x={80} y={130} width={270} height={150} rx={44} fill={W} />
      <path d="M130 275L100 320L170 278Z" fill={W} />
      <text
        x={215}
        y={232}
        textAnchor="middle"
        fontFamily="var(--font-manrope), Manrope, sans-serif"
        fontWeight={800}
        fontSize={84}
        fill={N}
      >
        Aa
      </text>
      <rect x={450} y={190} width={270} height={150} rx={44} fill={N} />
      <path d="M670 335L700 380L630 338Z" fill={N} />
      <text
        x={585}
        y={290}
        textAnchor="middle"
        fontFamily="var(--font-manrope), Manrope, sans-serif"
        fontWeight={800}
        fontSize={84}
        fill={W}
      >
        அ
      </text>
      <Person x={210} y={500} k={1.3} skin="#E3BDA0" hair={N} body={N} coat />
      <Person
        x={595}
        y={530}
        k={1.3}
        skin="#B7795A"
        hair="#2B3A45"
        body={T}
        flip
      />
      <circle cx={400} cy={640} r={34} fill={W} />
      <path
        d="M386 640h28M404 628l12 12l-12 12"
        stroke={T}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Frame>
  );
}

export function IllReminders() {
  const rows: [string, string, string, "pill" | "flask" | "cal"][] = [
    ["Metformin", "8:00 AM", T, "pill"],
    ["Blood test", "Tomorrow", N, "flask"],
    ["Dr. Rao", "Fri · 5:30 PM", SL, "cal"],
  ];
  return (
    <Frame>
      {rows.map((r, i) => (
        <g
          key={r[0]}
          transform={`translate(${i % 2 ? 170 : 110} ${150 + i * 170})`}
        >
          <rect width={520} height={136} rx={40} fill={W} />
          <circle cx={68} cy={68} r={38} fill={r[2]} />
          {r[3] === "pill" ? (
            <rect
              x={48}
              y={58}
              width={40}
              height={20}
              rx={10}
              fill={W}
              transform="rotate(-35 68 68)"
            />
          ) : r[3] === "flask" ? (
            <path
              d="M60 48h16v18l14 24h-44l14-24z"
              fill="none"
              stroke={W}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          ) : (
            <>
              <rect
                x={48}
                y={52}
                width={40}
                height={34}
                rx={8}
                fill="none"
                stroke={W}
                strokeWidth={5}
              />
              <path d="M48 66h40" stroke={W} strokeWidth={5} />
            </>
          )}
          <text
            x={130}
            y={62}
            fontFamily="var(--font-manrope), Manrope, sans-serif"
            fontWeight={800}
            fontSize={34}
            fill={N}
          >
            {r[0]}
          </text>
          <text
            x={130}
            y={100}
            fontFamily="var(--font-manrope), Manrope, sans-serif"
            fontWeight={500}
            fontSize={27}
            fill={SL}
          >
            {r[1]}
          </text>
          <circle
            cx={466}
            cy={68}
            r={22}
            fill="none"
            stroke={S}
            strokeWidth={5}
          />
          <path
            d="M457 68l7 7l12-14"
            stroke={T}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      <circle cx={640} cy={130} r={48} fill={T} />
      <path
        d="M640 106a20 20 0 0 1 20 20v14l8 12h-56l8-12v-14a20 20 0 0 1 20-20zM630 160a10 10 0 0 0 20 0z"
        fill={W}
      />
    </Frame>
  );
}

export function IllFamily() {
  return (
    <Frame>
      <path
        d="M400 95L545 150V270C545 345 485 400 400 430C315 400 255 345 255 270V150Z"
        fill={W}
      />
      <Heart x={400} y={252} k={2.2} c={T} />
      <Person x={190} y={560} k={1.15} skin="#B7795A" hair="#2B3A45" body={N} />
      <Person
        x={610}
        y={560}
        k={1.15}
        skin="#E3BDA0"
        hair={SL}
        body={T}
        flip
      />
      <Person x={400} y={610} k={0.85} skin="#E3BDA0" hair={N} body="#8FBFB7" />
    </Frame>
  );
}
