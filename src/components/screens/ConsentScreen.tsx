"use client";

import { useMemo, useState } from "react";
import { demoConsultations } from "@/lib/samples";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { IconRecord } from "../dashboard/DashIcons";
import { GhostButton, PrimaryButton, Screen } from "../ui";

type Step = 1 | 2 | 3 | 4;

function StepDots({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-2">
      {([1, 2, 3, 4] as Step[]).map((n) => (
        <div key={n} className="flex flex-1 items-center gap-2">
          <span
            className={`grid h-7 w-7 place-items-center rounded-full text-xs font-extrabold ${
              step >= n
                ? "bg-veya-teal text-white"
                : "bg-[var(--veya-bg-deep)] text-veya-muted"
            }`}
          >
            {n}
          </span>
          {n < 4 && (
            <span
              className={`h-0.5 flex-1 rounded-full ${
                step > n ? "bg-veya-teal" : "bg-[var(--veya-bg-deep)]"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function todayInputValue() {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function ConsentScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const setScreen = useVeyaStore((s) => s.setScreen);
  const confirm = useVeyaStore((s) => s.confirmConsentAndRecord);
  const demoPreferred = useVeyaStore((s) => s.demoModePreferred);
  const setDemoPreferred = useVeyaStore((s) => s.setDemoPreferred);

  const [step, setStep] = useState<Step>(1);
  const [visitDate, setVisitDate] = useState(todayInputValue);
  const [doctorName, setDoctorName] = useState("Dr. Meera");
  const [clinic, setClinic] = useState("City Clinic");
  const [reason, setReason] = useState("");
  const [patientConsent, setPatientConsent] = useState(false);
  const [doctorConsent, setDoctorConsent] = useState(false);
  const [demoKey, setDemoKey] = useState(demoConsultations[0].key);

  const canStart = patientConsent && doctorConsent;

  const stepLabel = useMemo(() => {
    if (step === 1) return "Start with the mic";
    if (step === 2) return "Visit details";
    if (step === 3) return "Doctor & patient consent";
    return "Choose how to record";
  }, [step]);

  const goNext = () => {
    if (step === 2 && (!visitDate || !doctorName.trim())) return;
    if (step === 3 && !canStart) return;
    setStep((s) => (s < 4 ? ((s + 1) as Step) : s));
  };

  const goBack = () => {
    if (step === 1) {
      setScreen("home");
      return;
    }
    setStep((s) => (s > 1 ? ((s - 1) as Step) : s));
  };

  const [starting, setStarting] = useState(false);

  const start = async () => {
    if (!canStart || starting) {
      if (!canStart) setStep(3);
      return;
    }
    setStarting(true);
    try {
      if (demoPreferred) {
        const src =
          demoConsultations.find((d) => d.key === demoKey)?.audioSrc ??
          "/audio/en-fever-consult.mp3";
        const { startDemoVisitAudio } = await import("@/lib/demoVisitAudio");
        // Must start inside this click so the clinic audio is audible
        await startDemoVisitAudio(src);
      }
      confirm(demoPreferred ? "demo" : "live", demoPreferred ? demoKey : undefined);
    } catch {
      // Still enter recording — screen will retry / use timed fallback
      confirm(demoPreferred ? "demo" : "live", demoPreferred ? demoKey : undefined);
    } finally {
      setStarting(false);
    }
  };

  return (
    <Screen className="pt-1">
      <div>
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
          New consultation · Step {step} of 4
        </p>
        <h1 className="veya-brand mt-1 text-[1.85rem] leading-none tracking-[-0.03em]">
          {stepLabel}
        </h1>
      </div>

      <StepDots step={step} />

      {step === 1 && (
        <div className="overflow-hidden rounded-[1.75rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow-lift)]">
          <div className="relative flex flex-col items-center bg-[linear-gradient(160deg,#045248,#0b8f80_55%,#20c4b2)] px-4 pb-8 pt-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">
              Doctor visit recording
            </p>
            <button
              type="button"
              onClick={goNext}
              className="relative mt-6 grid h-[6.25rem] w-[6.25rem] place-items-center rounded-full bg-white text-veya-teal-deep shadow-[0_16px_36px_rgba(0,0,0,0.22)]"
              aria-label="Continue to visit details"
            >
              <span className="absolute inset-0 animate-pulse rounded-full border-2 border-white/40" />
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor" />
                <path
                  d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M9.5 20.5h5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <p className="mt-5 text-lg font-extrabold">Tap mic to continue</p>
            <p className="mt-1 max-w-[30ch] text-center text-sm text-white/80">
              Next you’ll add date & details, then confirm doctor consent before recording.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 px-3 py-3">
            {["Details", "Consent", "Record"].map((label, i) => (
              <div
                key={label}
                className="rounded-[1rem] bg-[var(--veya-bg)] px-2 py-3 text-center"
              >
                <p className="text-[0.65rem] font-bold text-veya-teal">{i + 2}</p>
                <p className="mt-0.5 text-xs font-extrabold text-veya-ink">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3 rounded-[1.5rem] border border-[var(--veya-stroke)] bg-white p-4 shadow-[var(--veya-shadow)]">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
              Visit date
            </span>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="veya-input"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
              Doctor name
            </span>
            <input
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="veya-input"
              placeholder="Dr. name"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
              Clinic
            </span>
            <input
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              className="veya-input"
              placeholder="Clinic or hospital"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
              Reason for visit
            </span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="veya-input"
              placeholder="Optional — e.g. fever follow-up"
            />
          </label>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3 rounded-[1.5rem] border border-[var(--veya-stroke)] bg-white p-4 shadow-[var(--veya-shadow)]">
          <p className="text-sm font-semibold leading-relaxed text-veya-muted">
            {t(language, "consentBody")}
          </p>

          <button
            type="button"
            onClick={() => setPatientConsent((v) => !v)}
            className={`flex w-full items-start gap-3 rounded-[1.2rem] border px-3.5 py-3.5 text-left ${
              patientConsent
                ? "border-veya-teal bg-veya-teal-soft"
                : "border-[var(--veya-stroke)] bg-[var(--veya-bg)]"
            }`}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 place-items-center rounded-full text-xs font-black ${
                patientConsent
                  ? "bg-veya-teal text-white"
                  : "border border-[var(--veya-stroke-strong)] bg-white text-transparent"
              }`}
            >
              ✓
            </span>
            <span>
              <span className="block font-extrabold text-veya-ink">
                {t(language, "iConsent")}
              </span>
              <span className="mt-0.5 block text-sm text-veya-muted">
                Patient agrees to record this visit
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDoctorConsent((v) => !v)}
            className={`flex w-full items-start gap-3 rounded-[1.2rem] border px-3.5 py-3.5 text-left ${
              doctorConsent
                ? "border-[#2563eb] bg-[var(--veya-lavender-mist)]"
                : "border-[var(--veya-stroke)] bg-[var(--veya-bg)]"
            }`}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 place-items-center rounded-full text-xs font-black ${
                doctorConsent
                  ? "bg-[#2563eb] text-white"
                  : "border border-[var(--veya-stroke-strong)] bg-white text-transparent"
              }`}
            >
              ✓
            </span>
            <span>
              <span className="block font-extrabold text-veya-ink">
                Doctor consent confirmed
              </span>
              <span className="mt-0.5 block text-sm text-veya-muted">
                {doctorName || "Doctor"} knows this visit is being recorded
              </span>
            </span>
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3 rounded-[1.5rem] border border-[var(--veya-stroke)] bg-white p-3 shadow-[var(--veya-shadow)]">
          <div className="rounded-[1.15rem] bg-[var(--veya-bg)] px-3.5 py-3 text-sm">
            <p className="font-extrabold text-veya-ink">
              {doctorName} · {visitDate}
            </p>
            <p className="mt-0.5 text-veya-muted">
              {[clinic, reason].filter(Boolean).join(" · ") || "Ready to record"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDemoPreferred(false)}
              className={`rounded-[1.2rem] border px-3 py-3.5 text-left ${
                !demoPreferred
                  ? "border-transparent bg-[#0b3d4a] text-white"
                  : "border-[var(--veya-stroke)] bg-[var(--veya-bg)]"
              }`}
            >
              <IconRecord
                size={18}
                className={!demoPreferred ? "text-white" : "text-veya-teal-deep"}
              />
              <p className="mt-2 text-sm font-extrabold">{t(language, "useLive")}</p>
            </button>
            <button
              type="button"
              onClick={() => setDemoPreferred(true)}
              className={`rounded-[1.2rem] border px-3 py-3.5 text-left ${
                demoPreferred
                  ? "border-transparent bg-veya-teal text-white"
                  : "border-[var(--veya-stroke)] bg-[var(--veya-bg)]"
              }`}
            >
              <p className="text-sm font-black">▷</p>
              <p className="mt-2 text-sm font-extrabold">{t(language, "useDemo")}</p>
            </button>
          </div>

          {demoPreferred && (
            <div className="grid gap-2">
              {demoConsultations.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDemoKey(d.key)}
                  className={`rounded-[1.05rem] border px-3 py-3 text-left text-sm font-bold ${
                    demoKey === d.key
                      ? "border-veya-teal bg-veya-teal-soft"
                      : "border-[var(--veya-stroke)]"
                  }`}
                >
                  {t(language, d.titleKey)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <GhostButton onClick={goBack}>
          {step === 1 ? t(language, "goBack") : "Back"}
        </GhostButton>
        {step < 4 ? (
          <PrimaryButton onClick={goNext}>Continue</PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => void start()} disabled={starting}>
            {starting
              ? "Starting…"
              : demoPreferred
                ? "Start visit"
                : "Start recording"}
          </PrimaryButton>
        )}
      </div>
    </Screen>
  );
}
