"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { t } from "@/lib/i18n";
import {
  ensureDemoVisitAudioPlaying,
  getDemoVisitAudio,
  stopDemoVisitAudio,
} from "@/lib/demoVisitAudio";
import { demoConsultations } from "@/lib/samples";
import { useVeyaStore } from "@/lib/store";
import {
  speak,
  startRecognition,
  stopSpeaking,
  type RecognitionHandle,
} from "@/lib/speech";
import { GhostButton, Pill, PrimaryButton, Screen } from "../ui";

const LISTEN_BEATS = [
  "Listening carefully — no invented dosages",
  "Capturing medicines exactly as spoken",
  "Consent-safe recording in progress",
  "Flagging unclear words for the doctor",
  "Keeping the original transcript intact",
] as const;

function FrequencyBars({ levels }: { levels: number[] }) {
  return (
    <div className="flex h-10 items-end justify-center gap-1" aria-hidden>
      {levels.map((level, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-white/90 transition-[height] duration-75"
          style={{ height: `${Math.max(6, Math.round(level * 40))}px` }}
        />
      ))}
    </div>
  );
}

export function RecordingScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const consult = useVeyaStore((s) => s.getActiveConsultation());
  const appendTranscript = useVeyaStore((s) => s.appendTranscript);
  const updateStatus = useVeyaStore((s) => s.updateRecordingStatus);
  const finishRecording = useVeyaStore((s) => s.finishRecording);
  const setNoiseWarning = useVeyaStore((s) => s.setNoiseWarning);
  const [interim, setInterim] = useState("");
  const [silenceHint, setSilenceHint] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => Array(16).fill(0.15));
  const [beatIndex, setBeatIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [hearingAudio, setHearingAudio] = useState(false);

  const recognitionRef = useRef<RecognitionHandle | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const revealedRef = useRef(0);
  const finishedRef = useRef(false);
  const runIdRef = useRef(0);

  const setScreen = useVeyaStore((s) => s.setScreen);
  const isDemo = consult?.mode === "demo";
  const isPaused = consult?.status === "paused";
  const isLive = consult?.status === "recording";

  const demo = useMemo(
    () => demoConsultations.find((d) => d.key === consult?.demoKey),
    [consult?.demoKey],
  );

  // Live mic recognition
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

  // Ideology status beats while listening
  useEffect(() => {
    if (!isLive) return;
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      setBeatIndex((i) => (i + 1) % LISTEN_BEATS.length);
      timeout = setTimeout(tick, 1000 + Math.random() * 2000);
    };
    timeout = setTimeout(tick, 900);
    return () => clearTimeout(timeout);
  }, [isLive, consult?.id]);

  // Guided clinic visit audio + transcript
  useEffect(() => {
    if (!isDemo || !consult?.demoKey || !demo) return;

    const runId = ++runIdRef.current;
    finishedRef.current = false;
    revealedRef.current =
      useVeyaStore.getState().getActiveConsultation()?.transcript.length ?? 0;

    const alive = () => runIdRef.current === runId;

    const stopRaf = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };

    const finishGuided = async () => {
      if (!alive() || finishedRef.current) return;
      finishedRef.current = true;
      stopRaf();
      setHearingAudio(false);
      updateStatus("processing");
      await stopDemoVisitAudio();
      // Full-page Qontaqt-style extraction screen (10s+)
      if (alive()) setScreen("extracting");
    };

    const revealUpTo = (ms: number) => {
      const already =
        useVeyaStore.getState().getActiveConsultation()?.transcript.length ?? 0;
      while (
        revealedRef.current < demo.segments.length &&
        demo.segments[revealedRef.current].timestamp <= ms
      ) {
        if (revealedRef.current >= already) {
          const seg = demo.segments[revealedRef.current];
          appendTranscript(seg.text, {
            speaker: seg.speaker,
            uncertain: seg.uncertain,
          });
        }
        revealedRef.current += 1;
      }
    };

    const startWithoutAudio = () => {
      setHearingAudio(false);
      updateStatus("recording");
      const start = performance.now();
      const lastTs =
        demo.segments[demo.segments.length - 1]?.timestamp ?? 30000;
      const duration = lastTs + 2500;

      const pulse = () => {
        if (!alive() || finishedRef.current) return;
        const ms = performance.now() - start;
        setElapsedMs(ms);
        revealUpTo(ms);
        setLevels(
          Array.from({ length: 16 }, (_, i) => {
            const wave =
              0.25 +
              0.35 * Math.abs(Math.sin(ms / 180 + i * 0.45)) +
              0.2 * Math.abs(Math.sin(ms / 90 + i));
            return Math.min(1, wave);
          }),
        );
        if (ms < duration) rafRef.current = requestAnimationFrame(pulse);
        else void finishGuided();
      };
      rafRef.current = requestAnimationFrame(pulse);
    };

    const bindSession = (session: NonNullable<ReturnType<typeof getDemoVisitAudio>>) => {
      const { audio, analyser } = session;
      const data = new Uint8Array(analyser.frequencyBinCount);
      setHearingAudio(true);
      updateStatus("recording");

      const draw = () => {
        if (!alive() || finishedRef.current) return;
        analyser.getByteFrequencyData(data);
        setLevels(
          Array.from({ length: 16 }, (_, i) => {
            const idx = Math.min(
              data.length - 1,
              Math.floor((i / 16) * data.length),
            );
            return data[idx] / 255;
          }),
        );
        const ms = audio.currentTime * 1000;
        setElapsedMs(ms);
        revealUpTo(ms);
        if (!audio.ended && !audio.paused) {
          rafRef.current = requestAnimationFrame(draw);
        }
      };

      audio.onended = () => {
        void finishGuided();
      };

      // If audio already finished during navigation, extract now
      if (audio.ended) {
        void finishGuided();
        return;
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    const boot = async () => {
      const src = demo.audioSrc;
      if (!src) {
        startWithoutAudio();
        return;
      }

      // Prefer session started on the Start visit click
      let session = getDemoVisitAudio();
      if (!session || session.src !== src) {
        session = await ensureDemoVisitAudioPlaying(src);
      } else if (session.audio.paused && !session.audio.ended) {
        try {
          if (session.ctx.state === "suspended") await session.ctx.resume();
          await session.audio.play();
        } catch {
          session = null;
        }
      }

      if (!alive()) return;

      if (session) bindSession(session);
      else startWithoutAudio();
    };

    void boot();

    return () => {
      // Invalidate this run so RAF / finish don't continue,
      // but do NOT stop the shared audio (Strict Mode remounts).
      if (runIdRef.current === runId) runIdRef.current += 1;
      stopRaf();
    };
  }, [
    isDemo,
    consult?.demoKey,
    consult?.id,
    demo,
    appendTranscript,
    setScreen,
    updateStatus,
  ]);

  // Stop shared audio if user leaves recording for another screen
  useEffect(() => {
    return () => {
      const screen = useVeyaStore.getState().screen;
      if (screen !== "recording" && screen !== "careplan") {
        void stopDemoVisitAudio();
      }
    };
  }, []);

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

  const headline = isPaused
    ? t(language, "paused")
    : "Listening to the visit";

  const beat = LISTEN_BEATS[beatIndex % LISTEN_BEATS.length] ?? LISTEN_BEATS[0];

  const mm = String(Math.floor(elapsedMs / 60000)).padStart(2, "0");
  const ss = String(Math.floor((elapsedMs % 60000) / 1000)).padStart(2, "0");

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
            <div className="flex flex-col items-end gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7f1d1d] px-2.5 py-1 text-[0.68rem] font-extrabold tracking-wide text-[#fecaca]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f87171]" />
                LIVE
              </span>
              <span className="font-mono text-[0.7rem] font-bold text-white/70">
                {mm}:{ss}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center">
            <div className="relative grid place-items-center">
              <motion.span
                className="absolute h-28 w-28 rounded-full border border-white/20"
                animate={
                  isLive
                    ? {
                        scale: [1, 1.08 + levels[4] * 0.2, 1],
                        opacity: [0.25, 0.55 + levels[2] * 0.4, 0.25],
                      }
                    : { scale: 1, opacity: 0.2 }
                }
                transition={{ duration: 0.35 }}
                aria-hidden
              />
              <motion.div
                animate={{
                  scale: isLive ? 1 + levels[6] * 0.08 : 1,
                }}
                transition={{ duration: 0.08 }}
                className={`relative grid h-[4.75rem] w-[4.75rem] place-items-center rounded-full ${
                  isPaused ? "bg-white/25" : "bg-white"
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full ${
                    isPaused ? "bg-white" : "bg-[#d92d20]"
                  }`}
                />
              </motion.div>
            </div>

            {isLive && (
              <div className="mt-4 w-full max-w-[220px]">
                <FrequencyBars levels={levels} />
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.p
                key={beat}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.35 }}
                className="mt-3 max-w-[30ch] text-center text-sm font-semibold text-white/85"
              >
                {beat}
              </motion.p>
            </AnimatePresence>

            {isDemo && isLive && (
              <p className="mt-1 text-[0.7rem] font-medium text-white/55">
                {hearingAudio
                  ? "Clinic audio playing"
                  : "Syncing visit audio…"}
              </p>
            )}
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
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35 }}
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
            {!consult.transcript.length && !interim && (
              <p className="px-2 py-6 text-center text-sm font-semibold text-veya-muted">
                {isDemo
                  ? "Visit audio starting — transcript appears as they speak…"
                  : "Speak naturally — the visit transcript appears here."}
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
