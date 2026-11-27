"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { Logo } from "../Logo";
import { useVeyaStore } from "@/lib/store";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast";
import {
  IllCapture,
  IllFamily,
  IllLanguage,
  IllListen,
  IllReminders,
} from "../onboarding/illustrations";

const SLIDES = [
  {
    step: "01",
    label: "Welcome",
    title: "Healthcare that listens.",
    body: "Your health conversations, made easier to understand and remember.",
    cta: "Get started",
    Illustration: IllListen,
  },
  {
    step: "02",
    label: "Capture",
    title: "Never miss what your doctor says.",
    body: "Veya captures your consultation and turns important instructions into a clear care plan.",
    cta: "Continue",
    Illustration: IllCapture,
  },
  {
    step: "03",
    label: "Language",
    title: "Your language. Your comfort.",
    body: "Ask questions and hear instructions in English, Tamil, or Hindi.",
    cta: "Continue",
    Illustration: IllLanguage,
  },
  {
    step: "04",
    label: "Reminders",
    title: "Your care, always on track.",
    body: "Medicine, test, and appointment reminders — without having to remember everything.",
    cta: "Continue",
    Illustration: IllReminders,
  },
  {
    step: "05",
    label: "Family",
    title: "Better care, together.",
    body: "Keep loved ones informed with secure family access to your approved care plan.",
    cta: "Let's begin",
    Illustration: IllFamily,
  },
] as const;

function ArrowIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function OnboardingScreen() {
  const setScreen = useVeyaStore((s) => s.setScreen);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);

  const finish = useCallback(() => {
    setScreen("welcome");
    toast("Let's set you up", {
      detail: "Pick a language, then your role",
      tone: "info",
      duration: 2600,
    });
  }, [setScreen]);

  const go = useCallback(
    (next: number) => {
      if (next < 0) return;
      if (next >= SLIDES.length) {
        finish();
        return;
      }
      setDir(next > index ? 1 : -1);
      setIndex(next);
    },
    [finish, index],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, go, index]);

  const slide = SLIDES[index];
  const Ill = slide.Illustration;
  const isLast = index === SLIDES.length - 1;

  return (
    <div className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex w-full max-w-[980px] flex-col gap-3">
        {/* Top bar — always one horizontal row */}
        <div className="flex h-11 items-center justify-between">
          <Logo priority className="h-8 w-auto" />
          <div className="flex items-center gap-1">
            {index > 0 && (
              <button
                type="button"
                onClick={() => go(index - 1)}
                className="h-10 rounded-full bg-white/70 px-4 text-sm font-bold text-[#52616A] transition hover:bg-white hover:text-[#172633]"
              >
                Back
              </button>
            )}
            {!isLast && (
              <button
                type="button"
                onClick={finish}
                className="h-10 rounded-full bg-white/70 px-4 text-sm font-bold text-[#52616A] transition hover:bg-white hover:text-[#172633]"
              >
                Skip
              </button>
            )}
          </div>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-[1.5rem] border border-white bg-[#F7F6F0] shadow-[0_20px_50px_rgba(23,38,51,0.12)] sm:rounded-[1.75rem]">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={index}
              custom={dir}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: dir > 0 ? 24 : -24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: dir > 0 ? -16 : 16 }
              }
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid lg:grid-cols-2"
            >
              {/* Illustration — constrained so copy always fits */}
              <div className="flex items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#DCEBE5_0%,#F7F6F0_72%)] px-6 py-5 lg:order-2 lg:py-10">
                <div className="aspect-square w-[180px] sm:w-[220px] lg:w-[300px]">
                  <Ill />
                </div>
              </div>

              {/* Copy + CTA — always visible under / beside visual */}
              <div className="flex flex-col justify-center px-5 pb-6 pt-1 sm:px-8 sm:pb-8 lg:order-1 lg:px-10 lg:py-10">
                <div className="mb-2 flex items-center gap-2">
                  <span className="inline-flex h-6 min-w-8 items-center justify-center rounded-full bg-[#172633] px-2 text-[0.65rem] font-extrabold tracking-wide text-white">
                    {slide.step}
                  </span>
                  <span className="text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-[#4C9A91]">
                    {slide.label}
                  </span>
                </div>

                <h1 className="max-w-[15ch] text-[1.6rem] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#172633] sm:text-[1.9rem] lg:text-[2.35rem]">
                  {slide.title}
                </h1>

                <p className="mt-2.5 max-w-[34ch] text-[0.95rem] leading-relaxed text-[#52616A] sm:text-base">
                  {slide.body}
                </p>

                {/* Dots */}
                <div
                  className="mt-5 mb-4 flex items-center gap-2"
                  role="tablist"
                  aria-label="Onboarding steps"
                >
                  {SLIDES.map((s, i) => (
                    <button
                      key={s.step}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Step ${i + 1}: ${s.label}`}
                      onClick={() => go(i)}
                      className={cn(
                        "h-2.5 rounded-full transition-all duration-300",
                        i === index
                          ? "w-8 bg-[#172633]"
                          : i < index
                            ? "w-2.5 bg-[#4C9A91]"
                            : "w-2.5 bg-[#DCEBE5]",
                      )}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-full bg-[#172633] px-6 text-[1.02rem] font-bold text-white shadow-[0_12px_28px_rgba(23,38,51,0.22)] transition hover:bg-[#0f1a24] sm:w-auto sm:min-w-[210px]"
                >
                  {slide.cta}
                  <ArrowIcon />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
