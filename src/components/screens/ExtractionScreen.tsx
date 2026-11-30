"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { stopDemoVisitAudio } from "@/lib/demoVisitAudio";
import { useVeyaStore } from "@/lib/store";
import { Logo } from "../Logo";

const EXTRACT_MS = 10_500;

type StageId = "scan" | "extract" | "assemble" | "ready";

const STAGES: Array<{
  id: StageId;
  at: number;
  label: string;
  title: string;
  detail: string;
}> = [
  {
    id: "scan",
    at: 0,
    label: "01 · Listen",
    title: "Reading the visit",
    detail: "Walking back through every spoken line from the consultation.",
  },
  {
    id: "extract",
    at: 0.22,
    label: "02 · Extract",
    title: "Finding what matters",
    detail: "Medicines, doses, tests, and follow-ups — only what was clearly said.",
  },
  {
    id: "assemble",
    at: 0.55,
    label: "03 · Organise",
    title: "Drafting the care plan",
    detail: "Structuring a draft the doctor can still edit before anything goes live.",
  },
  {
    id: "ready",
    at: 0.82,
    label: "04 · Gate",
    title: "Waiting for approval",
    detail: "Reminders and Ask stay locked until a doctor confirms the plan.",
  },
];

function useExtractProgress(durationMs: number) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    let alive = true;
    const start = performance.now();
    const tick = (now: number) => {
      if (!alive) return;
      const next = Math.min(1, (now - start) / durationMs);
      setProgress(next);
      if (next < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [durationMs]);
  return progress;
}

function ProgressTrack({
  value,
  tone = "ink",
}: {
  value: number;
  tone?: "ink" | "teal";
}) {
  const pct = Math.min(1, Math.max(0, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--veya-bg-deep)]">
      <motion.div
        className={`h-full origin-left rounded-full ${
          tone === "teal" ? "bg-veya-teal" : "bg-[#0A1128]"
        }`}
        initial={false}
        animate={{ scaleX: Math.max(0.02, pct) }}
        transition={{ type: "tween", ease: "linear", duration: 0.08 }}
        style={{ width: "100%" }}
      />
    </div>
  );
}

function PlanSketch({ stage }: { stage: StageId }) {
  const reduce = useReducedMotion();
  const rows = [
    { label: "Paracetamol 500 mg", tag: "Medicine", tone: "teal" },
    { label: "ORS if dehydrated", tag: "Medicine", tone: "teal" },
    { label: "CBC if fever persists", tag: "Test", tone: "ink" },
    { label: "Follow-up in 5 days", tag: "Visit", tone: "sand" },
  ];

  const visible =
    stage === "scan" ? 1 : stage === "extract" ? 2 : stage === "assemble" ? 3 : 4;

  return (
    <div className="relative overflow-hidden rounded-[1.6rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow-lift)]">
      <div className="flex items-center justify-between border-b border-[var(--veya-stroke)] px-5 py-3.5">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
            Care plan draft
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-veya-ink">
            Awaiting doctor approval
          </p>
        </div>
        <motion.span
          animate={
            reduce
              ? undefined
              : { opacity: [0.45, 1, 0.45] }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-full bg-[#fff1df] px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wide text-[#9a5b12]"
        >
          Draft
        </motion.span>
      </div>

      <div className="relative space-y-2.5 p-4 sm:p-5">
        {/* Soft scan sweep — no neon glow */}
        {stage === "scan" && !reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[linear-gradient(180deg,rgba(20,168,150,0.12),transparent)]"
            animate={{ y: ["0%", "280%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {rows.map((row, i) => {
          const show = i < visible;
          return (
            <motion.div
              key={row.label}
              initial={false}
              animate={
                show
                  ? { opacity: 1, y: 0, filter: "blur(0px)" }
                  : { opacity: 0.22, y: 8, filter: "blur(1.5px)" }
              }
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-between gap-3 rounded-[1.1rem] bg-[var(--veya-bg)] px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-veya-ink">
                  {show ? row.label : "············"}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-veya-muted">
                  {show ? "From the visit transcript" : "Listening…"}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wide ${
                  row.tone === "teal"
                    ? "bg-veya-teal-soft text-veya-teal-deep"
                    : row.tone === "sand"
                      ? "bg-[#fff1df] text-[#9a5b12]"
                      : "bg-[#e8eef8] text-[#1b3a5f]"
                }`}
              >
                {show ? row.tag : "…"}
              </span>
            </motion.div>
          );
        })}
      </div>

      <div className="border-t border-[var(--veya-stroke)] px-5 py-3">
        <p className="text-xs font-semibold leading-relaxed text-veya-muted">
          Uncertain phrases stay flagged. Nothing becomes guidance until a doctor
          approves.
        </p>
      </div>
    </div>
  );
}

export function ExtractionScreen() {
  const consult = useVeyaStore((s) => s.getActiveConsultation());
  const loadDemo = useVeyaStore((s) => s.loadDemoConsultation);
  const updateStatus = useVeyaStore((s) => s.updateRecordingStatus);
  const reduce = useReducedMotion();
  const progress = useExtractProgress(EXTRACT_MS);
  const doneRef = useRef(false);

  const stage = useMemo(() => {
    let current = STAGES[0];
    for (const s of STAGES) {
      if (progress >= s.at) current = s;
    }
    return current;
  }, [progress]);

  useEffect(() => {
    updateStatus("processing");
    void stopDemoVisitAudio();
  }, [updateStatus]);

  useEffect(() => {
    if (progress < 1 || doneRef.current) return;
    doneRef.current = true;
    const key = consult?.demoKey;
    // Hold at 100% so the bar finishes before navigating
    const timer = window.setTimeout(() => {
      if (key) loadDemo(key);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [progress, consult?.demoKey, loadDemo]);

  return (
    <div className="relative z-10 min-h-dvh w-full px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-6xl flex-col">
        <div className="mb-8 flex items-center justify-between gap-4 lg:mb-10">
          <Logo priority className="h-8 w-auto sm:h-9" />
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
            Preparing care plan
          </p>
        </div>

        <div className="grid flex-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
              {stage.label}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="veya-brand mt-3 max-w-[16ch] text-[2.35rem] leading-[1.05] tracking-[-0.035em] text-[#0A1128] sm:text-[3rem]">
                  {stage.title}
                </h1>
                <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-veya-muted sm:text-lg">
                  {stage.detail}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-9 space-y-3.5">
              {STAGES.map((s, index) => {
                const activeIndex = STAGES.findIndex((x) => x.id === stage.id);
                const active = s.id === stage.id;
                const done = index < activeIndex;
                const nextAt = STAGES[index + 1]?.at ?? 1;
                const local = done
                  ? 1
                  : active && nextAt > s.at
                    ? Math.min(1, Math.max(0, (progress - s.at) / (nextAt - s.at)))
                    : 0;
                return (
                  <div key={s.id} className="flex items-center gap-3.5">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.72rem] font-extrabold transition ${
                        active
                          ? "bg-[#0A1128] text-white"
                          : done
                            ? "bg-veya-teal text-white"
                            : "bg-[var(--veya-bg-deep)] text-veya-muted"
                      }`}
                    >
                      {done ? "✓" : String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-bold sm:text-[0.95rem] ${
                          active ? "text-veya-ink" : "text-veya-muted"
                        }`}
                      >
                        {s.title}
                      </p>
                      {active && (
                        <div className="mt-2">
                          <ProgressTrack value={local} tone="teal" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 flex max-w-md items-center gap-3">
              <div className="min-w-0 flex-1">
                <ProgressTrack value={progress} tone="ink" />
              </div>
              <span className="w-10 shrink-0 text-right font-mono text-xs font-bold tabular-nums text-veya-muted">
                {Math.min(100, Math.round(progress * 100))}%
              </span>
            </div>
          </div>

          <div className="min-w-0 w-full max-w-xl justify-self-stretch lg:justify-self-end">
            <PlanSketch stage={stage.id} />
            <p className="mt-4 text-sm font-semibold text-veya-muted">
              This step never invents dosages — it only organises what was said.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
