"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { languageLabels } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { stopSpeaking } from "@/lib/speech";
import { useVeyaStore } from "@/lib/store";
import { SetupStepsMobile } from "../SetupSidebar";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/cn";

const LANGS: Array<{
  code: Language;
  mark: string;
  sample: string;
  accent: string;
  soft: string;
}> = [
  {
    code: "en",
    mark: "A",
    sample: "Understand every visit",
    accent: "border-veya-teal bg-veya-teal text-white",
    soft: "border-[var(--veya-stroke)] bg-white hover:border-veya-teal/50",
  },
  {
    code: "ta",
    mark: "த",
    sample: "ஒவ்வொரு வருகையும் தெளிவாக",
    accent: "border-[#e07a4a] bg-[#e07a4a] text-white",
    soft: "border-[var(--veya-stroke)] bg-white hover:border-[#e07a4a]/50",
  },
  {
    code: "hi",
    mark: "ह",
    sample: "हर विज़िट समझ में आए",
    accent: "border-[#3b6fd9] bg-[#3b6fd9] text-white",
    soft: "border-[var(--veya-stroke)] bg-white hover:border-[#3b6fd9]/50",
  },
];

export function WelcomeScreen() {
  const setLanguage = useVeyaStore((s) => s.setLanguage);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const [picked, setPicked] = useState<Language | null>(null);

  const continueWith = (lang: Language) => {
    stopSpeaking();
    setLanguage(lang);
    setScreen("role");
    toast("Language set", {
      detail:
        lang === "ta"
          ? "தமிழ் selected"
          : lang === "hi"
            ? "हिन्दी selected"
            : "English selected",
      tone: "ok",
      duration: 2200,
    });
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col px-1 py-1 sm:px-0 lg:min-h-0 lg:max-w-none lg:justify-center lg:py-6">
      <SetupStepsMobile />

      <div className="hidden lg:mb-8 lg:block">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
          Step 01 · Language
        </p>
        <h1 className="veya-brand mt-2 max-w-[16ch] text-[2.6rem] leading-[1.05] tracking-[-0.04em] text-[#0A1128]">
          What language feels natural?
        </h1>
        <p className="mt-3 max-w-[38ch] text-base text-veya-muted">
          Veya speaks with you in English, Tamil, or Hindi — including mixed speech.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col lg:flex-none"
      >
        {/* Mobile hero — one composition */}
        <div className="mb-6 lg:hidden">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
            Step 01 · Language
          </p>
          <h1 className="veya-brand mt-2 text-[1.85rem] leading-[1.08] tracking-[-0.035em] text-[#0A1128]">
            What language feels natural?
          </h1>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-veya-muted">
            Pick one to continue. You can change this anytime in Profile.
          </p>
        </div>

        {/* Soft HTML visual — voice waves, not a mic CTA */}
        <div
          aria-hidden
          className="mb-6 flex items-center justify-center gap-1.5 lg:mb-8"
        >
          {[10, 18, 28, 16, 32, 14, 24, 12, 20].map((h, i) => (
            <motion.span
              key={i}
              className="w-1.5 rounded-full bg-veya-teal/70"
              style={{ height: h }}
              animate={{ scaleY: [1, 1.35, 0.85, 1] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                delay: i * 0.08,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        <div className="grid gap-3 lg:max-w-xl">
          {LANGS.map((lang, i) => {
            const selected = picked === lang.code;
            return (
              <motion.button
                key={lang.code}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 * i, duration: 0.35 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setPicked(lang.code)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-[1.35rem] border px-4 py-4 text-left shadow-[var(--veya-shadow)] transition",
                  selected ? lang.accent : lang.soft,
                )}
              >
                <span
                  className={cn(
                    "grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-black",
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-veya-teal-soft text-veya-teal-deep",
                  )}
                >
                  {lang.mark}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.15rem] font-extrabold tracking-[-0.02em]">
                    {languageLabels[lang.code].native}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-sm",
                      selected ? "text-white/85" : "text-veya-muted",
                    )}
                  >
                    {languageLabels[lang.code].english}
                    {" · "}
                    {lang.sample}
                  </span>
                </span>
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold",
                    selected
                      ? "bg-white text-[#0A1128]"
                      : "bg-[#f0f4f3] text-veya-muted",
                  )}
                >
                  {selected ? "✓" : "→"}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-auto pt-8 lg:mt-8 lg:pt-0">
          <button
            type="button"
            disabled={!picked}
            onClick={() => picked && continueWith(picked)}
            className={cn(
              "flex min-h-[3.4rem] w-full items-center justify-center rounded-full text-base font-bold transition lg:max-w-xl",
              picked
                ? "bg-[#0A1128] text-white shadow-[var(--veya-shadow-lift)] hover:-translate-y-0.5"
                : "cursor-not-allowed bg-[#d8e0de] text-[#7a8a86]",
            )}
          >
            Continue
          </button>
          <p className="mt-3 text-center text-xs font-medium text-veya-muted lg:max-w-xl lg:text-left">
            Next: choose Patient, Family, or Doctor
          </p>
        </div>
      </motion.div>
    </div>
  );
}
