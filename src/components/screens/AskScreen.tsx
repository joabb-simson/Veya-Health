"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { t } from "@/lib/i18n";
import { speak, startRecognition, stopSpeaking } from "@/lib/speech";
import { useVeyaStore } from "@/lib/store";
import { IconAsk } from "../icons";
import { Screen } from "../ui";
import { toast } from "@/lib/toast";

type Turn = { q: string; a: string };

const SUGGESTIONS = [
  { short: "Medicines", q: "When should I take my medicine?" },
  { short: "Tests", q: "What tests did the doctor ask me to do?" },
  { short: "Follow-up", q: "When is my next appointment?" },
];

export function AskScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const askCarePlan = useVeyaStore((s) => s.askCarePlan);
  const approved = useVeyaStore((s) => s.getApprovedCarePlan());
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [interim, setInterim] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, interim]);

  useEffect(() => () => stopSpeaking(), []);

  const answer = async (question: string) => {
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
      /* local answer already set */
    }
    setTurns((prev) => [...prev, { q: question, a }]);
    setSpeaking(true);
    speak(a, language, () => setSpeaking(false));
    toast("Answer ready", {
      detail: "From your approved care plan only",
      tone: "ok",
      duration: 2400,
    });
  };

  const onMic = () => {
    if (!approved) {
      toast("Need an approved plan", {
        detail: "Ask a doctor to approve the draft first",
        tone: "warn",
      });
      return;
    }
    stopSpeaking();
    setListening(true);
    startRecognition({
      language,
      continuous: false,
      onResult: (text, isFinal) => {
        if (!isFinal) {
          setInterim(text);
          return;
        }
        setInterim("");
        setListening(false);
        answer(text);
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false),
    });
  };

  const status = speaking
    ? t(language, "speaking")
    : listening
      ? t(language, "listening")
      : "Ask your question";

  return (
    <Screen className="pt-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
            Care plan Q&A
          </p>
          <h1 className="veya-brand text-[2rem] leading-none tracking-[-0.03em] text-veya-ink">
            {t(language, "askVeya")}
          </h1>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-[0.7rem] font-extrabold ${
            approved
              ? "bg-veya-teal-soft text-veya-teal-deep"
              : "bg-[#fff1e0] text-[#9a3412]"
          }`}
        >
          {approved ? "Plan ready" : "Needs approval"}
        </span>
      </div>

      {/* Voice hero — ask identity, not consult */}
      <div className="relative overflow-hidden rounded-[1.75rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow-lift)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#d2f3ec_0%,transparent_45%),radial-gradient(circle_at_90%_10%,#ffe4dc_0%,transparent_35%)]" />
        <div className="relative flex flex-col items-center px-4 pb-5 pt-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--veya-stroke)] bg-white/90 px-3 py-1.5 text-xs font-bold text-veya-muted shadow-[var(--veya-shadow)]">
            <IconAsk />
            Clarifies your plan · not a doctor visit
          </div>

          <div className="relative grid place-items-center">
            <motion.span
              className="absolute h-[8.5rem] w-[8.5rem] rounded-full border border-veya-teal/20"
              animate={
                listening || speaking
                  ? { scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }
                  : { scale: 1, opacity: 0.45 }
              }
              transition={
                listening || speaking
                  ? { repeat: Infinity, duration: 1.6, ease: "easeInOut" }
                  : { duration: 0.3 }
              }
              aria-hidden
            />
            <motion.span
              className="absolute h-[6.8rem] w-[6.8rem] rounded-full border border-dashed border-[#ef6b4a]/45"
              animate={{ rotate: listening ? 360 : 0 }}
              transition={
                listening
                  ? { repeat: Infinity, duration: 8, ease: "linear" }
                  : { duration: 0.4 }
              }
              aria-hidden
            />

            <motion.button
              type="button"
              onClick={onMic}
              whileTap={{ scale: 0.96 }}
              aria-label="Ask by voice"
              className={`relative z-10 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-full text-white shadow-[0_16px_32px_rgba(11,143,128,0.35)] ${
                listening || speaking
                  ? "bg-[#0b3d4a]"
                  : "bg-[linear-gradient(160deg,#20c4b2,#0b8f80,#045248)]"
              }`}
            >
              <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-white text-sm font-black text-veya-teal-deep shadow-[var(--veya-shadow)]">
                ?
              </span>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor" />
                <path
                  d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9.5 20.5h5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </motion.button>
          </div>

          <p className="mt-4 text-base font-extrabold tracking-[-0.02em] text-veya-ink">
            {status}
          </p>
          <p className="mt-1 max-w-[28ch] text-center text-sm text-veya-muted">
            {interim
              ? `Hearing: ${interim}`
              : "Tap the mic and ask about medicines, tests, or follow-up."}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((item) => (
              <button
                key={item.short}
                type="button"
                disabled={!approved}
                onClick={() => answer(item.q)}
                className="rounded-full bg-white px-3.5 py-2 text-sm font-extrabold text-veya-ink shadow-[var(--veya-shadow)] ring-1 ring-[var(--veya-stroke)] transition hover:-translate-y-0.5 disabled:opacity-40"
              >
                {item.short}
              </button>
            ))}
          </div>

          <div className="mt-4 w-full max-w-md">
            {!chatOpen ? (
              <button
                type="button"
                onClick={() => {
                  setChatOpen(true);
                  setTimeout(() => inputRef.current?.focus(), 50);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-[1.2rem] border border-[var(--veya-stroke)] bg-white px-4 py-3 text-sm font-extrabold text-veya-ink shadow-[var(--veya-shadow)] transition hover:border-veya-teal/35"
              >
                <IconAsk />
                Prefer to type? Chat instead
              </button>
            ) : (
              <form
                className="flex items-center gap-2 rounded-[1.2rem] border border-veya-teal/30 bg-white p-1.5 shadow-[var(--veya-shadow)]"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = draft.trim();
                  if (!q) return;
                  if (!approved) {
                    toast("Need an approved plan", {
                      detail: "Ask a doctor to approve the draft first",
                      tone: "warn",
                    });
                    return;
                  }
                  setDraft("");
                  answer(q);
                }}
              >
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type your question…"
                  className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-veya-ink outline-none placeholder:text-veya-muted"
                  aria-label="Chat question"
                />
                <button
                  type="button"
                  onClick={() => {
                    setChatOpen(false);
                    setDraft("");
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[0.9rem] text-veya-muted hover:bg-[var(--veya-bg)]"
                  aria-label="Close chat"
                >
                  ✕
                </button>
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[0.9rem] bg-veya-teal text-white disabled:opacity-40"
                  aria-label="Send question"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M5 12h12M13 6l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Conversation */}
      <div className="rounded-[1.5rem] border border-[var(--veya-stroke)] bg-white p-3 shadow-[var(--veya-shadow)]">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-veya-muted">
            Conversation
          </p>
          <p className="text-xs font-bold text-veya-teal">
            {turns.length ? `${turns.length} answered` : "Ready"}
          </p>
        </div>

        <div className="max-h-[34vh] space-y-3 overflow-y-auto veya-scroll">
          {!turns.length && (
            <div className="rounded-[1.15rem] bg-[var(--veya-bg)] px-4 py-5 text-center">
              <p className="text-sm font-bold text-veya-muted">
                Your questions and Veya’s answers will appear here.
              </p>
            </div>
          )}

          {turns.map((turn, i) => (
            <motion.div
              key={`${turn.q}-${i}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="ml-10 rounded-[1.2rem] rounded-br-md bg-[#0b3d4a] px-3.5 py-2.5 text-sm font-semibold text-white">
                {turn.q}
              </div>
              <div className="mr-6 rounded-[1.2rem] rounded-bl-md border border-veya-teal/20 bg-veya-teal-soft px-3.5 py-2.5">
                <p className="mb-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-veya-teal-deep">
                  Veya
                </p>
                <p className="text-sm font-semibold leading-relaxed text-veya-ink">
                  {turn.a}
                </p>
              </div>
            </motion.div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>
    </Screen>
  );
}
