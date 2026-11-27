"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import { speak, startRecognition, stopSpeaking } from "@/lib/speech";
import { useVeyaStore } from "@/lib/store";
import { MicButton, Pill } from "./ui";
import { toast } from "@/lib/toast";

const SUGGESTIONS = [
  "When should I take my medicine?",
  "What tests did the doctor ask for?",
  "When is my next appointment?",
];

/** Integrated Ask rail for desktop home — not a separate floating panel */
export function DesktopAskRail() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const askCarePlan = useVeyaStore((s) => s.askCarePlan);
  const approved = useVeyaStore((s) => s.getApprovedCarePlan());
  const setScreen = useVeyaStore((s) => s.setScreen);
  const [listening, setListening] = useState(false);
  const [last, setLast] = useState<{ q: string; a: string } | null>(null);

  const run = async (question: string) => {
    let a = askCarePlan(question);
    try {
      const plan = useVeyaStore.getState().getApprovedCarePlan();
      if (plan) {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            carePlan: plan,
            language,
            fallback: t(language, "cantConfirm"),
          }),
        });
        const data = await res.json();
        if (data?.ok && typeof data.answer === "string" && data.answer.trim()) {
          a = data.answer.trim();
        }
      }
    } catch {
      /* keep local */
    }
    setLast({ q: question, a });
    speak(a, language);
    toast("Veya answered", {
      detail: a.slice(0, 90) + (a.length > 90 ? "…" : ""),
      tone: "ok",
      duration: 2800,
    });
  };

  const onMic = () => {
    if (!approved) {
      toast("No approved plan yet", {
        detail: "Switch to Doctor and approve a care plan first",
        tone: "warn",
      });
      setScreen("careplan");
      return;
    }
    stopSpeaking();
    setListening(true);
    startRecognition({
      language,
      continuous: false,
      onResult: (text, isFinal) => {
        if (!isFinal) return;
        setListening(false);
        run(text);
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false),
    });
  };

  return (
    <div className="veya-desk-ask">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
            Ask Veya
          </p>
          <p className="mt-1 text-sm font-semibold text-veya-muted">
            Voice answers from your approved plan
          </p>
        </div>
        {approved ? (
          <Pill tone="ok">{t(language, "approved")}</Pill>
        ) : (
          <Pill tone="warn">No plan</Pill>
        )}
      </div>

      <div className="veya-desk-ask-mic">
        <MicButton
          active={listening}
          onClick={onMic}
          label={listening ? t(language, "listening") : t(language, "micMain")}
        />
        <p className="mt-3 text-center text-sm font-bold text-veya-ink">
          {listening
            ? t(language, "listening")
            : approved
              ? "Tap to speak"
              : "Approve a plan to ask"}
        </p>
      </div>

      {last && (
        <div className="veya-desk-ask-answer">
          <p className="text-xs font-bold text-veya-muted">You asked</p>
          <p className="mt-1 text-sm font-semibold text-veya-ink">{last.q}</p>
          <p className="mt-3 text-xs font-bold text-veya-teal">Veya</p>
          <p className="mt-1 text-sm leading-relaxed text-veya-muted">{last.a}</p>
        </div>
      )}

      <div className="mt-auto space-y-2">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
          Try asking
        </p>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={!approved}
            onClick={() => run(s)}
            className="w-full rounded-full border border-veya-ink/8 bg-white/80 px-3.5 py-2.5 text-left text-sm font-semibold text-veya-ink transition hover:border-veya-teal/30 hover:bg-white disabled:opacity-40"
          >
            {s}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setScreen("ask")}
          className="w-full pt-1 text-center text-sm font-bold text-veya-teal"
        >
          Open full Ask →
        </button>
      </div>
    </div>
  );
}
