"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useToastStore, type ToastTone } from "@/lib/toast";
import { cn } from "@/lib/cn";

const toneStyles: Record<ToastTone, string> = {
  ok: "border-[var(--veya-success)]/25 bg-[#e4f8ec] text-[var(--veya-success)]",
  info: "border-[var(--veya-stroke)] bg-white text-veya-ink",
  warn: "border-[var(--veya-warning)]/25 bg-[#fff1e0] text-[var(--veya-warning)]",
  danger: "border-[var(--veya-danger)]/25 bg-[#fef3f2] text-[var(--veya-danger)]",
}

const toneDot: Record<ToastTone, string> = {
  ok: "bg-[#079455]",
  info: "bg-veya-teal",
  warn: "bg-[#dc6803]",
  danger: "bg-[#d92d20]",
};

export function ToastHost() {
  const items = useToastStore((s) => s.items);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[80] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6"
      aria-live="polite"
      aria-relevant="additions"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-[var(--veya-shadow-lift)] lg:max-w-sm",
              toneStyles[item.tone],
            )}
            role="status"
          >
            <span
              className={cn(
                "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                toneDot[item.tone],
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold tracking-[-0.01em]">
                {item.title}
              </p>
              {item.detail ? (
                <p className="mt-0.5 text-sm font-medium opacity-80">
                  {item.detail}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="rounded-full px-2 py-0.5 text-xs font-bold opacity-60 transition hover:opacity-100"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
