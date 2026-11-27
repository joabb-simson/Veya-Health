"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const spring = { type: "spring" as const, stiffness: 380, damping: 28, mass: 0.8 };

export function Atmosphere() {
  return (
    <div className="veya-atmosphere" aria-hidden>
      <div className="veya-curve veya-curve-a" />
      <div className="veya-curve veya-curve-b" />
      <div className="veya-curve veya-curve-c" />
      <div className="veya-curve-wave" />
    </div>
  );
}

export function Screen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn("relative z-10 flex flex-col gap-3.5", className)}
    >
      {children}
    </motion.div>
  );
}

export function Card({
  children,
  className,
  vivid,
  hero,
}: {
  children: ReactNode;
  className?: string;
  vivid?: boolean;
  hero?: boolean;
}) {
  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      transition={spring}
      className={cn(
        "veya-card p-5",
        vivid && "veya-card-vivid",
        hero && "veya-card-hero",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function Title({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "veya-brand text-[2.15rem] leading-[1.05] tracking-[-0.04em] text-veya-ink sm:text-[2.5rem]",
        className,
      )}
    >
      {children}
    </h1>
  );
}

export function Subtle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-[1.05rem] leading-relaxed text-veya-muted", className)}>
      {children}
    </p>
  );
}

export function PrimaryButton({
  children,
  onClick,
  className,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: disabled ? 1 : 0.975 }}
      whileHover={{ y: disabled ? 0 : -2, scale: disabled ? 1 : 1.01 }}
      transition={spring}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative inline-flex min-h-[3.5rem] w-full items-center justify-center overflow-hidden rounded-[1.35rem] px-5 text-[1.05rem] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45",
        "bg-[linear-gradient(160deg,var(--veya-aqua)_0%,var(--veya-teal)_48%,var(--veya-teal-deep)_100%)]",
        "shadow-[0_10px_22px_rgba(7,34,29,0.14)]",
        className,
      )}
    >
      {children}
    </motion.button>
  );
}

export function GhostButton({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-[1.1rem] border border-[var(--veya-stroke-strong)] bg-white px-3.5 text-sm font-semibold text-veya-ink shadow-[var(--veya-shadow)]",
        className,
      )}
    >
      {children}
    </motion.button>
  );
}

export function Pill({
  children,
  tone = "teal",
}: {
  children: ReactNode;
  tone?: "teal" | "sand" | "warn" | "ok" | "danger" | "coral";
}) {
  const tones = {
    teal: "veya-chip bg-[var(--veya-teal-soft)] text-[var(--veya-teal-deep)]",
    sand: "veya-chip bg-[var(--veya-sand)] text-[#7a5c3a]",
    warn: "veya-chip bg-[#fff1e0] text-[var(--veya-warning)]",
    ok: "veya-chip bg-[#e4f8ec] text-[var(--veya-success)]",
    danger: "veya-chip bg-[#fef3f2] text-[var(--veya-danger)]",
    coral: "veya-chip bg-[var(--veya-coral-soft)] text-[var(--veya-coral)]",
  };
  return <span className={tones[tone]}>{children}</span>;
}

export function MicButton({
  active,
  onClick,
  label,
}: {
  active?: boolean;
  onClick?: () => void;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="veya-mic-wrap">
        <div className="veya-mic-halo-soft" />
        <div className="veya-mic-halo" style={{ opacity: active ? 1 : 0.55 }} />
        <motion.button
          type="button"
          className="veya-mic"
          data-active={active ? "true" : "false"}
          onClick={onClick}
          whileTap={{ scale: 0.94 }}
          animate={active ? { scale: [1, 1.04, 1] } : { scale: 1 }}
          transition={
            active
              ? { repeat: Infinity, duration: 1.4, ease: "easeInOut" }
              : spring
          }
          aria-label={label}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 14a3 3 0 0 0 3-3V7a3 3 0 1 0-6 0v4a3 3 0 0 0 3 3Z"
              fill="currentColor"
            />
            <path
              d="M19 11a7 7 0 0 1-14 0M12 18v3M8 21h8"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </motion.button>
      </div>
      {active ? (
        <div className="veya-wave" aria-hidden>
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      ) : null}
      <p className="text-center text-[0.98rem] font-semibold tracking-[-0.01em] text-veya-muted">
        {label}
      </p>
    </div>
  );
}

export function BottomNav({
  items,
  active,
  onSelect,
  centerAction,
  className,
}: {
  items: Array<{ id: string; label: string; icon: (active: boolean) => ReactNode }>;
  active: string;
  onSelect: (id: string) => void;
  centerAction?: {
    label: string;
    onClick: () => void;
    active?: boolean;
  };
  className?: string;
}) {
  const left = centerAction ? items.slice(0, Math.ceil(items.length / 2)) : items;
  const right = centerAction ? items.slice(Math.ceil(items.length / 2)) : [];

  const renderItem = (item: (typeof items)[number]) => {
    const isActive = active === item.id;
    return (
      <motion.button
        key={item.id}
        type="button"
        aria-label={item.label}
        title={item.label}
        onClick={() => onSelect(item.id)}
        whileTap={{ scale: 0.94 }}
        className={cn(
          "relative grid h-12 place-items-center rounded-[1rem] transition-colors",
          isActive
            ? "bg-veya-teal-soft text-veya-teal-deep"
            : "text-veya-ink hover:bg-[var(--veya-bg)]",
        )}
      >
        <span className="relative z-10 [&_svg]:h-6 [&_svg]:w-6">
          {item.icon(isActive)}
        </span>
      </motion.button>
    );
  };

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:hidden",
        className,
      )}
    >
      <div
        className={cn(
          "veya-nav relative grid items-center gap-1 px-2 py-2",
          centerAction ? "grid-cols-[1fr_1fr_3.75rem_1fr_1fr]" : "grid-cols-4",
        )}
      >
        {centerAction ? (
          <>
            {left.map(renderItem)}
            <div className="relative flex h-12 items-center justify-center">
              <motion.button
                type="button"
                aria-label={centerAction.label}
                title={centerAction.label}
                onClick={centerAction.onClick}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "absolute bottom-1 flex h-14 w-14 items-center justify-center rounded-full bg-veya-teal text-white shadow-[0_8px_20px_rgba(11,143,128,0.35)] ring-4 ring-white",
                  centerAction.active && "bg-veya-teal-deep",
                )}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect
                    x="9"
                    y="3.5"
                    width="6"
                    height="10"
                    rx="3"
                    fill="currentColor"
                  />
                  <path
                    d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9.5 20.5h5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.button>
            </div>
            {right.map(renderItem)}
          </>
        ) : (
          items.map(renderItem)
        )}
      </div>
    </nav>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-veya-muted">
      {children}
    </p>
  );
}
