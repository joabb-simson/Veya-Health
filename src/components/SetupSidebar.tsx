"use client";

import { useVeyaStore } from "@/lib/store";
import { Logo } from "./Logo";
import { cn } from "@/lib/cn";

const STEPS = [
  { id: "welcome", n: "01", label: "Language" },
  { id: "role", n: "02", label: "Your role" },
] as const;

export function SetupSidebar() {
  const screen = useVeyaStore((s) => s.screen);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const active = screen === "role" ? "role" : "welcome";

  return (
    <aside className="veya-desktop-sidebar">
      <div className="flex flex-col gap-6">
        <button
          type="button"
          onClick={() => setScreen("landing")}
          className="self-start"
          aria-label="Veya home"
        >
          <Logo className="h-9 w-auto" />
        </button>

        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
            Account setup
          </p>
          <h2 className="veya-brand mt-1.5 text-[1.55rem] leading-tight tracking-[-0.03em] text-veya-ink">
            Two quick steps
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-veya-muted">
            Pick a language, then how you use Veya. Demo data loads instantly.
          </p>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Setup steps">
          {STEPS.map((step) => {
            const isActive = step.id === active;
            const isDone =
              step.id === "welcome" && active === "role";
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (step.id === "welcome") setScreen("welcome");
                }}
                disabled={step.id === "role" && active !== "role"}
                className={cn(
                  "flex items-center gap-3 rounded-[1.1rem] px-3 py-3 text-left transition",
                  isActive
                    ? "bg-veya-teal text-white shadow-[var(--veya-shadow)]"
                    : isDone
                      ? "bg-veya-teal-soft/80 text-veya-teal-deep hover:bg-veya-teal-soft"
                      : "bg-white/50 text-veya-muted",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold",
                    isActive
                      ? "bg-white/20 text-white"
                      : isDone
                        ? "bg-white text-veya-teal-deep"
                        : "bg-white/70 text-veya-muted",
                  )}
                >
                  {isDone ? "✓" : step.n}
                </span>
                <span className="text-sm font-bold">{step.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-6">
        <div className="rounded-[1.2rem] border border-white/70 bg-white/55 px-3.5 py-3.5">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
            After this
          </p>
          <ul className="mt-2 space-y-1.5 text-sm font-semibold text-veya-ink">
            <li>Record a sample consult</li>
            <li>Doctor approves the plan</li>
            <li>Ask Veya by voice</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() => setScreen("landing")}
          className="rounded-[1.1rem] border border-white/70 bg-white/50 px-3.5 py-3 text-sm font-bold text-veya-ink transition hover:bg-white"
        >
          Back to homepage
        </button>
      </div>
    </aside>
  );
}

/** Compact mobile step strip for setup screens */
export function SetupStepsMobile() {
  const screen = useVeyaStore((s) => s.screen);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const active = screen === "role" ? 1 : 0;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
      <Logo priority className="h-8 w-auto" />
      <div className="flex items-center gap-1.5">
        {STEPS.map((step, i) => (
          <button
            key={step.id}
            type="button"
            aria-label={step.label}
            aria-current={i === active ? "step" : undefined}
            onClick={() => {
              if (i === 0) setScreen("welcome");
            }}
            className={cn(
              "h-2 rounded-full transition-all",
              i === active
                ? "w-7 bg-veya-ink"
                : i < active
                  ? "w-2 bg-veya-teal"
                  : "w-2 bg-veya-teal-soft",
            )}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setScreen("landing")}
        className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-bold text-veya-muted"
      >
        Home
      </button>
    </div>
  );
}
