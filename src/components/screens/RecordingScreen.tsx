"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import {
  speak,
  startRecognition,
  stopSpeaking,
  type RecognitionHandle,
} from "@/lib/speech";
import { GhostButton, Pill, PrimaryButton, Screen } from "../ui";

export function RecordingScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const consult = useVeyaStore((s) => s.getActiveConsultation());
  const appendTranscript = useVeyaStore((s) => s.appendTranscript);
  const updateStatus = useVeyaStore((s) => s.updateRecordingStatus);
  const finishRecording = useVeyaStore((s) => s.finishRecording);
  const setNoiseWarning = useVeyaStore((s) => s.setNoiseWarning);
  const loadDemo = useVeyaStore((s) => s.loadDemoConsultation);
  const [interim, setInterim] = useState("");
  const [silenceHint, setSilenceHint] = useState(false);
  const recognitionRef = useRef<RecognitionHandle | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDemo = consult?.mode === "demo";
  const isPaused = consult?.status === "paused";
  const isProcessing = consult?.status === "processing";
  const isLive = consult?.status === "recording";

  useEffect(() => {
    if (!consult || isDemo || consult.status !== "recording") return;

    recognitionRef.current = startRecognition({
      language,
      continuous: true,
      onResult: (text, isFinal) => {
        setSilenceHint(false);
        if (silenceTimer.current) clearTimeout(silenceTimer.current);
        silenceTimer.current = setTimeout(() => setSilenceHint(true), 8000);
        if (isFinal) {
          appendTranscript(text, { speaker: "unknown" });
          setInterim("");
        } else {
          setInterim(text);
        }
      },
      onError: (err) => {
        if (err === "audio-capture" || err === "network") setNoiseWarning(true);
      },
    });

    silenceTimer.current = setTimeout(() => setSilenceHint(true), 10000);

    return () => {
      recognitionRef.current?.stop();
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
    };
  }, [
    consult?.id,
    consult?.status,
    isDemo,
    language,
    appendTranscript,
    setNoiseWarning,
  ]);

  useEffect(() => {
    if (!isDemo || !consult?.demoKey) return;
    let cancelled = false;
    const run = async () => {
      updateStatus("processing");
      speak(t(language, "processing"), language);
      await new Promise((r) => setTimeout(r, 1600));
      if (!cancelled && consult.demoKey) loadDemo(consult.demoKey);
    };
    run();
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [isDemo, consult?.demoKey, consult?.id, language, loadDemo, updateStatus]);

  const pause = () => {
    recognitionRef.current?.stop();
    updateStatus("paused");
  };

  const resume = () => updateStatus("recording");

  const stop = () => {
    recognitionRef.current?.stop();
    stopSpeaking();
    speak(t(language, "preparing"), language);
    finishRecording();
  };

  if (!consult) {
    return (
      <Screen>
        <p className="text-veya-muted">{t(language, "noPlanYet")}</p>
      </Screen>
    );
  }

  const headline = isProcessing
    ? t(language, "processing")
    : isPaused
      ? t(language, "paused")
      : t(language, "recording");

  return (
    <Screen className="pt-1">
      <div className="overflow-hidden rounded-[1.75rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow-lift)]">
        <div className="bg-[linear-gradient(145deg,#0b3d4a_0%,#045248_45%,#0b8f80_100%)] px-4 pb-8 pt-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/65">
                Doctor visit · recording
              </p>
              <h1 className="veya-brand mt-1 text-[1.65rem] leading-tight tracking-[-0.03em]">
                {headline}
              </h1>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-[0.68rem] font-extrabold text-veya-teal-deep">
              {isDemo ? t(language, "demoMode") : t(language, "liveMode")}
            </span>
          </div>

          <div className="mt-6 flex flex-col items-center">
            <div className="relative grid place-items-center">
              <motion.span
                className="absolute h-28 w-28 rounded-full border border-white/20"
                animate={
                  isLive
                    ? { scale: [1, 1.12, 1], opacity: [0.35, 0.8, 0.35] }
                    : { scale: 1, opacity: 0.25 }
                }
                transition={
                  isLive
                    ? { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
                    : { duration: 0.3 }
                }
                aria-hidden
              />
              <motion.div
                animate={{ scale: isLive ? [1, 1.04, 1] : 1 }}
                transition={{
                  repeat: isLive ? Infinity : 0,
                  duration: 1.4,
                }}
                className={`relative grid h-[4.75rem] w-[4.75rem] place-items-center rounded-full ${
                  isPaused ? "bg-white/25" : "bg-white"
                }`}
              >
                {isProcessing ? (
                  <div className="veya-wave">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                ) : (
                  <span
                    className={`h-3.5 w-3.5 rounded-full ${
                      isPaused ? "bg-white" : "bg-[#d92d20]"
                    }`}
                  />
                )}
              </motion.div>
            </div>

            {isLive && (
              <div className="veya-wave mt-4">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            )}

            <p className="mt-3 text-sm font-semibold text-white/80">
              {isDemo
                ? "Building a sample care plan…"
                : isPaused
                  ? "Recording paused"
                  : "Listening to the consultation"}
            </p>
          </div>
        </div>

        <div className="-mt-4 rounded-t-[1.5rem] bg-white px-3 pb-3 pt-4">
          {consult.noiseWarning && (
            <div className="mb-3 rounded-[1.1rem] border border-[#f5d0b5] bg-[#fff7ed] px-3 py-2.5 text-sm font-semibold text-[#9a3412]">
              {t(language, "noiseWarning")}
            </div>
          )}

          {silenceHint && !isDemo && (
            <div className="mb-3 rounded-[1.1rem] bg-[var(--veya-bg)] px-3 py-2.5 text-sm font-semibold text-veya-muted">
              {t(language, "silentPrompt")}
            </div>
          )}

          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-veya-muted">
              {t(language, "liveTranscript")}
            </p>
            <p className="text-xs font-bold text-veya-teal">
              {consult.transcript.length} lines
            </p>
          </div>

          <div className="max-h-[34vh] space-y-2 overflow-y-auto rounded-[1.2rem] bg-[var(--veya-bg)] p-2.5 veya-scroll">
            <AnimatePresence initial={false}>
              {consult.transcript.map((seg) => (
                <motion.div
                  key={seg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[1rem] border border-[var(--veya-stroke)] bg-white px-3 py-2.5"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-veya-teal">
                      {seg.speaker}
                    </span>
                    {seg.uncertain && (
                      <Pill tone="warn">{t(language, "uncertainWord")}</Pill>
                    )}
                  </div>
                  <p className="text-[0.98rem] font-semibold leading-relaxed text-veya-ink">
                    {seg.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            {interim && (
              <p className="px-2 text-sm italic text-veya-muted">{interim}</p>
            )}
            {!consult.transcript.length && !interim && !isDemo && (
              <p className="px-2 py-6 text-center text-sm font-semibold text-veya-muted">
                Speak naturally — the visit transcript appears here.
              </p>
            )}
            {isDemo && !consult.transcript.length && (
              <p className="px-2 py-6 text-center text-sm font-semibold text-veya-muted">
                Preparing the sample consultation…
              </p>
            )}
          </div>
        </div>
      </div>

      {!isDemo && (
        <div className="grid grid-cols-2 gap-3">
          {isPaused ? (
            <GhostButton className="w-full" onClick={resume}>
              {t(language, "resume")}
            </GhostButton>
          ) : (
            <GhostButton className="w-full" onClick={pause}>
              {t(language, "pause")}
            </GhostButton>
          )}
          <PrimaryButton onClick={stop}>{t(language, "stop")}</PrimaryButton>
        </div>
      )}

      <p className="text-center text-sm font-semibold text-veya-muted">
        {t(language, "savedLocally")}
      </p>
    </Screen>
  );
}
