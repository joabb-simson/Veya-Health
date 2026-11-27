"use client";

import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import { doctorQueueMeta } from "@/lib/seed";
import { useVeyaStore } from "@/lib/store";
import type { CarePlan } from "@/lib/types";
import {
  Card,
  GhostButton,
  Pill,
  PrimaryButton,
  Screen,
  SectionLabel,
  Subtle,
} from "../ui";
import { toast } from "@/lib/toast";

export function DoctorScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const user = useVeyaStore((s) => s.user);
  const plans = useVeyaStore((s) => s.carePlans);
  const consultations = useVeyaStore((s) => s.consultations);
  const approve = useVeyaStore((s) => s.approveCarePlan);
  const reject = useVeyaStore((s) => s.rejectCarePlan);
  const update = useVeyaStore((s) => s.updateCarePlan);
  const setScreen = useVeyaStore((s) => s.setScreen);

  const pendingPlans = plans.filter(
    (p) => p.status === "awaiting_approval" || p.status === "rejected",
  );
  const [selectedId, setSelectedId] = useState(
    pendingPlans[0]?.id ?? plans[0]?.id ?? null,
  );
  const draft = plans.find((p) => p.id === selectedId) ?? null;
  const [edit, setEdit] = useState<CarePlan | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!selectedId && plans[0]) setSelectedId(plans[0].id);
  }, [plans, selectedId]);

  useEffect(() => {
    setEdit(draft ? structuredClone(draft) : null);
  }, [draft?.id, draft?.status]);

  const consult = draft
    ? consultations.find((c) => c.id === draft.consultationId)
    : null;

  const saveEdits = (announce = false) => {
    if (!draft || !edit) return;
    update(draft.id, {
      doctorNotes: edit.doctorNotes,
      medicines: edit.medicines,
      tests: edit.tests,
      lifestyle: edit.lifestyle,
      followUp: edit.followUp,
    });
    if (announce) {
      toast("Draft saved", {
        detail: "Changes stored on this device — still awaiting approval",
        tone: "info",
      });
    }
  };

  return (
    <Screen className="pt-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
            Doctor workspace
          </p>
          <h1 className="veya-brand text-[1.85rem] tracking-[-0.03em]">
            {user?.name ?? "Doctor"}
          </h1>
          <Subtle className="!text-[0.92rem]">{t(language, "doctorDashboard")}</Subtle>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Queue</p>
          <p className="mt-1 text-lg font-extrabold">{pendingPlans.length}</p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Approved</p>
          <p className="mt-1 text-lg font-extrabold">
            {plans.filter((p) => p.status === "approved").length}
          </p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Clinic</p>
          <p className="mt-1 text-sm font-extrabold">Chennai</p>
        </div>
      </div>

      <SectionLabel>Patient queue</SectionLabel>
      <div className="grid gap-2">
        {doctorQueueMeta.map((item) => {
          const plan = plans.find((p) => p.id === item.planId);
          if (!plan) return null;
          const active = selectedId === plan.id;
          return (
            <button
              key={item.planId}
              type="button"
              onClick={() => setSelectedId(plan.id)}
              className="text-left"
            >
              <Card
                className={`!p-3.5 ${active ? "ring-2 ring-veya-teal/35" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold tracking-[-0.02em]">
                      {item.patient} · {item.age}
                    </p>
                    <p className="text-xs text-veya-muted">{item.clinic}</p>
                  </div>
                  <Pill tone={plan.status === "approved" ? "ok" : "warn"}>
                    {item.risk}
                  </Pill>
                </div>
                <p className="mt-2 line-clamp-1 text-sm text-veya-muted">
                  {plan.doctorNotes}
                </p>
                <p className="mt-1 text-xs font-bold text-veya-muted">{item.wait}</p>
              </Card>
            </button>
          );
        })}
      </div>

      {!draft || !edit ? (
        <Card>
          <p className="text-veya-muted">{t(language, "doctorEmpty")}</p>
        </Card>
      ) : (
        <>
          <Card className="!p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <SectionLabel>{t(language, "originalTranscript")}</SectionLabel>
              <Pill tone="sand">{consult?.mode ?? "demo"}</Pill>
            </div>
            <div className="max-h-28 space-y-1.5 overflow-y-auto veya-scroll">
              {consult?.transcript.map((seg) => (
                <p key={seg.id} className="text-sm leading-relaxed">
                  <span className="font-bold text-veya-teal">{seg.speaker}: </span>
                  {seg.text}
                </p>
              ))}
            </div>
          </Card>

          <Card className="space-y-3 !p-4">
            <p className="font-extrabold">{t(language, "editPlan")}</p>
            <textarea
              value={edit.doctorNotes}
              onChange={(e) => setEdit({ ...edit, doctorNotes: e.target.value })}
              className="veya-input min-h-20"
            />
            {edit.medicines.map((m, idx) => (
              <div key={m.id} className="rounded-[1rem] bg-white/70 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{t(language, "medicines")}</p>
                  {m.uncertain && <Pill tone="warn">{t(language, "uncertainFlag")}</Pill>}
                </div>
                <input
                  value={m.name}
                  onChange={(e) => {
                    const medicines = [...edit.medicines];
                    medicines[idx] = { ...m, name: e.target.value, uncertain: false };
                    setEdit({ ...edit, medicines });
                  }}
                  className="veya-input"
                />
                <input
                  value={[m.strength, m.dosage, m.timing, m.duration]
                    .filter(Boolean)
                    .join(" · ")}
                  onChange={(e) => {
                    const parts = e.target.value.split("·").map((x) => x.trim());
                    const medicines = [...edit.medicines];
                    medicines[idx] = {
                      ...m,
                      strength: parts[0] || undefined,
                      dosage: parts[1] || undefined,
                      timing: parts[2] || undefined,
                      duration: parts[3] || undefined,
                      uncertain: false,
                    };
                    setEdit({ ...edit, medicines });
                  }}
                  className="veya-input"
                  placeholder="strength · dosage · timing · duration"
                />
              </div>
            ))}
            <textarea
              value={edit.tests.join("\n")}
              onChange={(e) =>
                setEdit({
                  ...edit,
                  tests: e.target.value
                    .split("\n")
                    .map((x) => x.trim())
                    .filter(Boolean),
                })
              }
              className="veya-input min-h-16"
              placeholder="Tests (one per line)"
            />
            <input
              value={edit.followUp ?? ""}
              onChange={(e) => setEdit({ ...edit, followUp: e.target.value })}
              className="veya-input"
              placeholder={t(language, "nextAppointment")}
            />
            <GhostButton className="w-full" onClick={() => saveEdits(true)}>
              {t(language, "saveChanges")}
            </GhostButton>
          </Card>

          {draft.status !== "approved" && (
            <>
              <PrimaryButton
                onClick={() => {
                  saveEdits();
                  approve(draft.id);
                  setScreen("careplan");
                }}
              >
                {t(language, "approve")}
              </PrimaryButton>
              <div className="space-y-2">
                <input
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Change request note"
                  className="veya-input"
                />
                <GhostButton
                  className="w-full"
                  onClick={() =>
                    reject(draft.id, feedback || "Please revise unclear items.")
                  }
                >
                  {t(language, "reject")}
                </GhostButton>
              </div>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
