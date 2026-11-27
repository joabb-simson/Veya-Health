"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { languageLabels } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { cn } from "@/lib/cn";

const LANG_META: Record<
  Language,
  { mark: string; tone: string; toneSoft: string; ink: string }
> = {
  en: {
    mark: "A",
    tone: "var(--veya-teal)",
    toneSoft: "var(--veya-teal-soft)",
    ink: "var(--veya-teal-deep)",
  },
  ta: {
    mark: "த",
    tone: "var(--veya-coral)",
    toneSoft: "var(--veya-coral-soft)",
    ink: "#9a3412",
  },
  hi: {
    mark: "अ",
    tone: "#2563eb",
    toneSoft: "var(--veya-lavender-mist)",
    ink: "#1e3a8a",
  },
};

const CODES = Object.keys(languageLabels) as Language[];

export function LanguagePicker({
  value,
  onChange,
  className,
  placeholder = "Select language",
}: {
  value?: Language | null;
  onChange: (lang: Language) => void;
  layout?: "stack" | "grid";
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = value ? LANG_META[value] : null;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex w-full min-h-[3.25rem] items-center gap-3 rounded-[1.2rem] border bg-white px-3.5 py-2.5 text-left shadow-[var(--veya-shadow)] transition",
          open
            ? "border-[var(--veya-teal)]"
            : "border-[var(--veya-stroke)] hover:border-[var(--veya-stroke-strong)]",
        )}
      >
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-[0.9rem] text-sm font-black"
          style={
            selected
              ? { background: selected.toneSoft, color: selected.ink }
              : {
                  background: "var(--veya-bg-deep)",
                  color: "var(--veya-muted)",
                }
          }
        >
          {selected?.mark ?? "☰"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[0.68rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
            Language
          </span>
          <span className="mt-0.5 block truncate text-[0.98rem] font-extrabold tracking-[-0.02em] text-veya-ink">
            {value
              ? `${languageLabels[value].native} · ${languageLabels[value].english}`
              : placeholder}
          </span>
        </span>

        <span
          className={cn(
            "grid h-8 w-8 place-items-center rounded-full border border-[var(--veya-stroke)] text-veya-muted transition",
            open && "rotate-180 border-[var(--veya-teal)] text-veya-teal",
          )}
          aria-hidden
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            role="listbox"
            aria-label="Languages"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-40 overflow-hidden rounded-[1.2rem] border border-[var(--veya-stroke)] bg-white p-1.5 shadow-[var(--veya-shadow-lift)]"
          >
            {CODES.map((code) => {
              const meta = LANG_META[code];
              const active = value === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[0.95rem] px-2.5 py-2.5 text-left transition",
                    active
                      ? "bg-[var(--veya-teal-soft)]"
                      : "hover:bg-[var(--veya-bg)]",
                  )}
                >
                  <span
                    className="grid h-8 w-8 place-items-center rounded-[0.8rem] text-sm font-black"
                    style={{ background: meta.toneSoft, color: meta.ink }}
                  >
                    {meta.mark}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.95rem] font-extrabold tracking-[-0.02em] text-veya-ink">
                      {languageLabels[code].native}
                    </span>
                    <span className="block text-xs font-semibold text-veya-muted">
                      {languageLabels[code].english}
                    </span>
                  </span>
                  {active && (
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full text-[0.65rem] font-black text-white"
                      style={{ background: meta.tone }}
                      aria-hidden
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
