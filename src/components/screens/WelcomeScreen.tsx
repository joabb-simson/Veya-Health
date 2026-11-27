"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { speak, startRecognition, stopSpeaking } from "@/lib/speech";
import { useVeyaStore } from "@/lib/store";
import { Logo } from "../Logo";
import { LanguagePicker } from "../LanguagePicker";
import { IconAsk, IconFamily, IconPlan, IconShield } from "../icons";
import { Card, MicButton, PrimaryButton, Screen } from "../ui";
import { toast } from "@/lib/toast";

const FEATURES = [
  {
    k: "Plans",
    v: "Doctor-approved care",
    tone: "teal" as const,
    icon: IconPlan,
  },
  {
    k: "Voice",
    v: "Ask in EN / TA / HI",
    tone: "ink" as const,
    icon: IconAsk,
  },
  {
    k: "Family",
    v: "Share & revoke access",
    tone: "sand" as const,
    icon: IconFamily,
  },
  {
    k: "Safety",
    v: "No invented advice",
    tone: "ok" as const,
    icon: IconShield,
  },
];

const FEATURE_TONE: Record<
  (typeof FEATURES)[number]["tone"],
  { chip: string; icon: string }
> = {
  teal: {
    chip: "bg-[#dff7f2] text-veya-teal-deep",
    icon: "text-veya-teal-deep",
  },
  ink: {
    chip: "bg-[#e8eef8] text-[#1b3a5f]",
    icon: "text-[#1b3a5f]",
  },
  sand: {
    chip: "bg-[#fff1df] text-[#9a5b12]",
    icon: "text-[#9a5b12]",
  },
  ok: {
    chip: "bg-[#e4f8ec] text-[#067647]",
    icon: "text-[#067647]",
  },
};

export function WelcomeScreen() {
  const setLanguage = useVeyaStore((s) => s.setLanguage);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      speak(t("en", "welcomeSpeak"), "en");
    }, 700);
    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, []);

  const choose = (lang: Language) => {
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

  const listenForLanguage = () => {
    setListening(true);
    const handle = startRecognition({
      language: "en",
      continuous: false,
      onResult: (text, isFinal) => {
        if (!isFinal) return;
        const lower = text.toLowerCase();
        if (lower.includes("tamil") || lower.includes("தமிழ்")) choose("ta");
        else if (lower.includes("hindi") || lower.includes("हिन्दी") || lower.includes("hind"))
          choose("hi");
        else if (lower.includes("english")) choose("en");
        setListening(false);
        handle?.stop();
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false),
    });
    if (!handle) setListening(false);
  };

  return (
    <Screen className="pt-2">
      {/* Mobile header */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <Logo priority className="h-9 w-auto" />
        <div
          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--veya-stroke)] bg-white p-1 shadow-[var(--veya-shadow)]"
          role="group"
          aria-label="Choose language"
        >
          {(
            [
              { code: "en" as const, short: "EN", mark: "A" },
              { code: "ta" as const, short: "TA", mark: "த" },
              { code: "hi" as const, short: "HI", mark: "ह" },
            ] as const
          ).map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => choose(lang.code)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[0.72rem] font-extrabold tracking-wide text-veya-ink transition hover:bg-veya-teal-soft active:scale-[0.97]"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-veya-teal-soft text-[0.65rem] font-black text-veya-teal-deep">
                {lang.mark}
              </span>
              {lang.short}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop page title (sidebar already has brand) */}
      <div className="mb-1 hidden lg:block">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
          Step 01 · Language
        </p>
        <h1 className="veya-brand mt-1.5 text-[2.35rem] leading-[1.08] tracking-[-0.03em]">
          Understand every doctor visit
        </h1>
        <p className="mt-2 max-w-[42ch] text-base text-veya-muted">
          {t("en", "tagline")} Choose a language to continue — or speak it.
        </p>
      </div>

      <div className="grid gap-3.5 lg:grid-cols-12 lg:gap-5 lg:items-stretch">
        <Card hero vivid className="!p-4 lg:col-span-7 lg:!p-8 lg:min-h-[280px]">
          <div className="flex h-full flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-8">
            <div className="min-w-0 flex-1">
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-veya-teal lg:hidden">
                Voice-first care
              </p>
              <h1 className="veya-brand mt-2 text-[1.75rem] leading-[1.05] tracking-[-0.03em] lg:hidden">
                Understand every doctor visit
              </h1>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-veya-muted lg:hidden">
                {t("en", "tagline")}
              </p>
              <p className="hidden text-[0.72rem] font-bold uppercase tracking-[0.16em] text-veya-teal lg:block">
                Voice-first care
              </p>
              <p className="mt-2 hidden max-w-[36ch] text-base leading-relaxed text-veya-muted lg:block">
                Tap a language, continue in English, or speak — Veya follows your choice.
              </p>
              <div className="mt-5 hidden gap-2 lg:flex">
                <PrimaryButton
                  className="!w-auto !min-h-12 !px-6"
                  onClick={() => choose("en")}
                >
                  Continue in English
                </PrimaryButton>
                <button
                  type="button"
                  onClick={listenForLanguage}
                  className="rounded-[1.2rem] border border-white/80 bg-white/70 px-5 text-sm font-bold text-veya-ink"
                >
                  Speak language
                </button>
              </div>
            </div>
            <div className="mx-auto shrink-0 scale-[0.82] lg:mx-0 lg:scale-100">
              <MicButton
                active={listening}
                onClick={listenForLanguage}
                label={listening ? t("en", "listening") : t("en", "micMain")}
              />
            </div>
          </div>
        </Card>

        <Card className="!p-3.5 lg:col-span-5 lg:!p-5">
          <p className="mb-2.5 text-sm font-extrabold tracking-[-0.02em] lg:text-base">
            {t("en", "chooseLanguage")}
          </p>
          <LanguagePicker onChange={choose} />
        </Card>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:col-span-12 lg:grid-cols-4">
          {FEATURES.map((x, i) => {
            const Icon = x.icon;
            const tone = FEATURE_TONE[x.tone];
            return (
              <motion.div
                key={x.k}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i, duration: 0.35 }}
                className="veya-stat flex min-h-[5.5rem] flex-col justify-between gap-3 !p-3.5 sm:min-h-[6rem] lg:!p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
                    {x.k}
                  </p>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${tone.chip}`}
                  >
                    <span className={tone.icon}>
                      <Icon />
                    </span>
                  </span>
                </div>
                <p className="text-[0.95rem] font-extrabold leading-snug tracking-[-0.02em] text-veya-ink sm:text-[1rem]">
                  {x.v}
                </p>
              </motion.div>
            );
          })}
        </div>

        <Card className="!p-3.5 lg:col-span-7 lg:!p-5">
          <p className="mb-3 text-sm font-extrabold lg:text-base">How Veya works</p>
          <div className="grid gap-2 lg:grid-cols-3 lg:gap-3">
            {[
              { n: "01", t: "Record with consent" },
              { n: "02", t: "Doctor approves plan" },
              { n: "03", t: "Ask & follow reminders" },
            ].map((step) => (
              <div
                key={step.n}
                className="rounded-[1.1rem] bg-white/70 px-3.5 py-3 lg:min-h-[96px]"
              >
                <p className="text-xs font-bold text-veya-teal">{step.n}</p>
                <p className="mt-1 text-sm font-bold text-veya-ink lg:text-base">
                  {step.t}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card vivid className="!p-3.5 lg:col-span-5 lg:!p-5">
          <p className="text-sm font-extrabold lg:text-base">3-minute demo path</p>
          <ol className="mt-3 space-y-2 text-sm text-veya-muted lg:text-[0.95rem]">
            <li>1. Pick language → Patient</li>
            <li>2. Run a sample consultation</li>
            <li>3. Switch to Doctor → Approve</li>
            <li>4. Ask Veya by voice</li>
          </ol>
        </Card>
      </div>
    </Screen>
  );
}
