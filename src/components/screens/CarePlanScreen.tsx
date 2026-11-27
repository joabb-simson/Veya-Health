"use client";

import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import type { Medicine } from "@/lib/types";
import {
  IconCalendar,
  IconFlask,
  IconHeartPulse,
  IconPill,
} from "../dashboard/DashIcons";
import {
  Card,
  GhostButton,
  Pill,
  PrimaryButton,
  Screen,
  Subtle,
  Title,
} from "../ui";

function SectionHead({
  icon,
  label,
  tone,
}: {
  icon: ReactNode;
  label: string;
  tone: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span
        className="grid h-9 w-9 place-items-center rounded-[0.9rem]"
        style={{ background: tone }}
      >
        {icon}
      </span>
      <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-veya-muted">
        {label}
      </p>
    </div>
  );
}

function NotesArt() {
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden>
      <rect x="8" y="18" width="88" height="64" rx="14" fill="#ffffff" opacity="0.18" />
      <rect x="18" y="28" width="68" height="8" rx="4" fill="#ffffff" opacity="0.55" />
      <rect x="18" y="44" width="54" height="6" rx="3" fill="#ffffff" opacity="0.35" />
      <rect x="18" y="56" width="60" height="6" rx="3" fill="#ffffff" opacity="0.28" />
      <circle cx="118" cy="46" r="28" fill="#ffe4dc" />
      <circle cx="118" cy="40" r="10" fill="#f3c9ae" />
      <path
        d="M98 72c4-10 12-14 20-14s16 4 20 14"
        stroke="#ef6b4a"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M108 34c2-8 6-12 10-12s8 4 10 12"
        stroke="#243447"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="136" cy="70" r="10" fill="#ffffff" />
      <path d="M136 65v10M131 70h10" stroke="#045248" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DoctorNotesCard({
  notes,
  statusLabel,
  label,
}: {
  notes: string;
  statusLabel: string;
  statusTone: "ok" | "warn" | "danger";
  label: string;
}) {
  const sentences = notes
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  const lead = sentences[0] ?? notes;
  const rest = sentences.slice(1).join(" ");

  return (
    <article className="overflow-hidden rounded-[1.6rem] border border-[#045248]/15 bg-white shadow-[0_12px_28px_rgba(7,34,29,0.12)]">
      <div className="grid grid-cols-[1.2fr_0.8fr] gap-2 bg-[linear-gradient(135deg,#045248_0%,#0b8f80_58%,#20c4b2_100%)] px-4 pt-4 text-white">
        <div className="pb-3">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/70">
            {label}
          </p>
          <p className="veya-brand mt-1 text-[1.4rem] leading-tight tracking-[-0.03em]">
            Visit summary
          </p>
          <div className="mt-2.5">
            <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-veya-teal-deep">
              {statusLabel}
            </span>
          </div>
        </div>
        <div className="h-[5.6rem] self-end">
          <NotesArt />
        </div>
      </div>

      <div className="space-y-3 bg-[#fbfefe] px-4 py-4">
        <div className="rounded-[1.2rem] border border-veya-teal/20 bg-veya-teal-soft px-3.5 py-3.5">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-veya-teal-deep">
            Main point
          </p>
          <p className="mt-1.5 text-[1.15rem] font-extrabold leading-snug tracking-[-0.02em] text-veya-ink">
            {lead}
          </p>
        </div>

        {rest ? (
          <div className="rounded-[1.2rem] border border-[var(--veya-stroke)] bg-white px-3.5 py-3">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
              More detail
            </p>
            <p className="mt-1.5 text-[0.98rem] font-semibold leading-relaxed text-veya-ink">
              {rest}
            </p>
          </div>
        ) : null}

        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold text-veya-teal-deep shadow-[var(--veya-shadow)]">
          <IconHeartPulse size={16} />
          <span>Care steps continue below</span>
        </div>
      </div>
    </article>
  );
}

function isLiquidMed(name: string) {
  const n = name.toLowerCase();
  return /ors|syrup|drop|liquid|solution|suspension|juice/.test(n);
}

function MedicineCard({
  med,
  uncertainLabel,
  index,
}: {
  med: Medicine;
  uncertainLabel: string;
  index: number;
}) {
  const liquid = isLiquidMed(med.name);
  const accent = liquid ? "var(--veya-coral)" : "var(--veya-teal)";
  const soft = liquid ? "var(--veya-coral-soft)" : "var(--veya-teal-soft)";
  const ink = liquid ? "#9a3412" : "var(--veya-teal-deep)";

  const steps = [
    med.dosage
      ? { mark: "↻", title: "How often", detail: med.dosage }
      : null,
    med.timing
      ? { mark: "◷", title: "When to take", detail: med.timing }
      : null,
    med.duration
      ? { mark: "▤", title: "Continue for", detail: med.duration }
      : null,
  ].filter(Boolean) as Array<{ mark: string; title: string; detail: string }>;

  const summary = [
    med.strength ? `Take ${med.strength}` : liquid ? "Take as directed" : "Take as directed",
    med.dosage,
    med.timing,
    med.duration ? `for ${med.duration}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="overflow-hidden rounded-[1.45rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow)]">
      <div className="flex">
        <div className="w-1.5 shrink-0" style={{ background: accent }} aria-hidden />
        <div className="min-w-0 flex-1 p-4">
          <div className="flex items-start gap-3">
            <div
              className="relative grid h-14 w-14 shrink-0 place-items-center rounded-[1.15rem]"
              style={{ background: soft, color: ink }}
            >
              {liquid ? (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M12 3c-2.8 4.2-5 7.2-5 10a5 5 0 0 0 10 0c0-2.8-2.2-5.8-5-10Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                    fill="currentColor"
                    fillOpacity="0.15"
                  />
                </svg>
              ) : (
                <IconPill size={26} />
              )}
              <span
                className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full text-[0.62rem] font-black text-white"
                style={{ background: accent }}
              >
                {index + 1}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="veya-brand text-[1.35rem] leading-none tracking-[-0.03em] text-veya-ink">
                  {med.name}
                </h3>
                {med.uncertain && <Pill tone="warn">{uncertainLabel}</Pill>}
              </div>

              {med.strength ? (
                <p
                  className="mt-2 inline-flex rounded-full px-3 py-1 text-sm font-extrabold"
                  style={{ background: soft, color: ink }}
                >
                  {med.strength}
                </p>
              ) : (
                <p className="mt-2 text-sm font-bold text-veya-muted">
                  {liquid ? "Oral rehydration" : "As prescribed"}
                </p>
              )}
            </div>
          </div>

          <p className="mt-3 text-[0.95rem] font-semibold leading-relaxed text-veya-ink">
            {summary}
          </p>

          {steps.length > 0 && (
            <div className="mt-3 space-y-0 overflow-hidden rounded-[1.15rem] bg-[var(--veya-bg)]">
              {steps.map((step, i) => (
                <div
                  key={step.title}
                  className={`flex items-start gap-3 px-3 py-2.5 ${
                    i > 0 ? "border-t border-[var(--veya-stroke)]" : ""
                  }`}
                >
                  <span
                    className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black text-white"
                    style={{ background: accent }}
                  >
                    {step.mark}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[0.98rem] font-extrabold leading-snug tracking-[-0.01em] text-veya-ink">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function CarePlanScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const role = useVeyaStore((s) => s.user?.role);
  const plan = useVeyaStore((s) => s.getActiveCarePlan() ?? s.carePlans[0] ?? null);
  const consult = useVeyaStore((s) => {
    const id = plan?.consultationId;
    return s.consultations.find((c) => c.id === id) ?? null;
  });
  const setScreen = useVeyaStore((s) => s.setScreen);
  const setRole = useVeyaStore((s) => s.setRole);
  const startConsent = useVeyaStore((s) => s.startConsent);

  if (!plan) {
    return (
      <Screen className="pt-6">
        <Title>{t(language, "carePlan")}</Title>
        <Subtle>{t(language, "noPlanYet")}</Subtle>
        <PrimaryButton onClick={() => startConsent()}>
          {t(language, "startConsultation")}
        </PrimaryButton>
      </Screen>
    );
  }

  const tone =
    plan.status === "approved"
      ? "ok"
      : plan.status === "rejected"
        ? "danger"
        : "warn";

  const statusLabel =
    plan.status === "approved"
      ? t(language, "approved")
      : plan.status === "rejected"
        ? t(language, "rejected")
        : t(language, "awaitingApproval");

  return (
    <Screen className="pt-4">
      <div className="flex items-start justify-between gap-3">
        <Title className="text-[2rem]">{t(language, "carePlan")}</Title>
        <Pill tone={tone}>{statusLabel}</Pill>
      </div>
      <Subtle>{t(language, "safetyNote")}</Subtle>

      <DoctorNotesCard
        notes={plan.doctorNotes}
        statusLabel={statusLabel}
        statusTone={tone}
        label={t(language, "doctorNotes")}
      />

      <div>
        <SectionHead
          icon={<IconPill size={18} className="text-veya-teal-deep" />}
          label={t(language, "medicines")}
          tone="var(--veya-teal-soft)"
        />
        <div className="grid gap-3">
          {plan.medicines.map((m, i) => (
            <MedicineCard
              key={m.id}
              med={m}
              index={i}
              uncertainLabel={t(language, "uncertainFlag")}
            />
          ))}
          {!plan.medicines.length && (
            <p className="rounded-[1.1rem] border border-[var(--veya-stroke)] bg-white px-3 py-3 text-sm text-veya-muted shadow-[var(--veya-shadow)]">
              No medicines listed yet
            </p>
          )}
        </div>
      </div>

      <Card className="!p-4">
        <SectionHead
          icon={<IconFlask size={18} className="text-[#1e3a8a]" />}
          label={t(language, "tests")}
          tone="var(--veya-lavender-mist)"
        />
        <div className="grid gap-2">
          {plan.tests.map((test) => (
            <div
              key={test}
              className="flex items-start gap-3 rounded-[1.15rem] border border-[var(--veya-stroke)] bg-[var(--veya-bg)] px-3 py-3"
            >
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#2563eb]">
                <IconFlask size={16} />
              </span>
              <p className="pt-1 text-[0.98rem] font-bold leading-snug tracking-[-0.01em] text-veya-ink">
                {test}
              </p>
            </div>
          ))}
          {!plan.tests.length && (
            <p className="rounded-[1.1rem] bg-[var(--veya-bg)] px-3 py-3 text-sm text-veya-muted">
              No tests ordered
            </p>
          )}
        </div>
      </Card>

      <Card className="!p-4">
        <SectionHead
          icon={<IconHeartPulse size={18} className="text-[#9a3412]" />}
          label={t(language, "lifestyle")}
          tone="var(--veya-coral-soft)"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {plan.lifestyle.map((item, i) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-[1.15rem] border border-[var(--veya-stroke)] bg-[var(--veya-bg)] px-3 py-3"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-sm font-black text-[var(--veya-coral)]">
                {i + 1}
              </span>
              <p className="pt-1 text-[0.98rem] font-bold leading-snug tracking-[-0.01em] text-veya-ink">
                {item}
              </p>
            </div>
          ))}
          {!plan.lifestyle.length && (
            <p className="rounded-[1.1rem] bg-[var(--veya-bg)] px-3 py-3 text-sm text-veya-muted sm:col-span-2">
              No lifestyle advice yet
            </p>
          )}
        </div>
      </Card>

      <Card vivid className="!p-4">
        <SectionHead
          icon={<IconCalendar size={18} className="text-veya-teal-deep" />}
          label={t(language, "nextAppointment")}
          tone="var(--veya-teal-soft)"
        />
        <p className="text-lg font-extrabold tracking-[-0.02em] text-veya-ink">
          {plan.followUp || "Not scheduled yet"}
        </p>
      </Card>

      {consult && (
        <Card className="!p-4">
          <p className="mb-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-veya-muted">
            {t(language, "originalTranscript")}
          </p>
          <div className="max-h-40 space-y-2 overflow-y-auto veya-scroll">
            {consult.transcript.map((seg) => (
              <p key={seg.id} className="text-sm leading-relaxed text-veya-muted">
                <span className="font-semibold text-veya-teal">{seg.speaker}: </span>
                {seg.text}
              </p>
            ))}
          </div>
        </Card>
      )}

      <p className="text-sm font-semibold text-veya-muted">
        {t(language, "syncLocal")} · Works fully offline — no database required
      </p>

      {plan.status === "approved" && role !== "doctor" && (
        <PrimaryButton onClick={() => setScreen("ask")}>
          {t(language, "askVeya")}
        </PrimaryButton>
      )}

      {role === "doctor" && plan.status !== "approved" && (
        <PrimaryButton onClick={() => setScreen("doctor")}>
          {t(language, "doctorDashboard")}
        </PrimaryButton>
      )}

      {role !== "doctor" && plan.status === "awaiting_approval" && (
        <PrimaryButton onClick={() => setRole("doctor")}>
          Switch to Doctor to approve →
        </PrimaryButton>
      )}

      {role === "doctor" && plan.status === "approved" && (
        <GhostButton className="w-full" onClick={() => setRole("patient")}>
          Back to Patient · Ask Veya →
        </GhostButton>
      )}
    </Screen>
  );
}
