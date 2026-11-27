"use client";

import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { Card, Pill, Screen, SectionLabel, Subtle, Title } from "../ui";

export function HistoryScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const consultations = useVeyaStore((s) => s.consultations);
  const carePlans = useVeyaStore((s) => s.carePlans);
  const setScreen = useVeyaStore((s) => s.setScreen);

  return (
    <Screen className="pt-1">
      <Title className="!text-[1.9rem]">{t(language, "history")}</Title>
      <Subtle className="!text-[0.95rem]">
        Past consultations stay available for review with original transcripts.
      </Subtle>

      <div className="grid grid-cols-3 gap-2">
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Visits</p>
          <p className="mt-1 text-lg font-extrabold">{consultations.length}</p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Approved</p>
          <p className="mt-1 text-lg font-extrabold">
            {carePlans.filter((p) => p.status === "approved").length}
          </p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Pending</p>
          <p className="mt-1 text-lg font-extrabold">
            {carePlans.filter((p) => p.status === "awaiting_approval").length}
          </p>
        </div>
      </div>

      <SectionLabel>All consultations</SectionLabel>
      <div className="grid gap-2.5">
        {consultations.map((c) => {
          const plan = carePlans.find((p) => p.consultationId === c.id);
          return (
            <button
              key={c.id}
              type="button"
              className="text-left"
              onClick={() => {
                useVeyaStore.setState({ activeConsultationId: c.id });
                setScreen("careplan");
              }}
            >
              <Card className="!p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-veya-muted">
                      {new Date(c.createdAt).toLocaleString(undefined, {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="mt-1 font-extrabold tracking-[-0.02em]">
                      {plan?.medicines[0]?.name
                        ? `${plan.medicines[0].name} plan`
                        : "Consultation"}
                    </p>
                  </div>
                  <Pill
                    tone={
                      plan?.status === "approved"
                        ? "ok"
                        : plan?.status === "awaiting_approval"
                          ? "warn"
                          : "sand"
                    }
                  >
                    {plan?.status?.replace("_", " ") ?? c.status}
                  </Pill>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-veya-muted">
                  {plan?.doctorNotes ?? c.transcript[0]?.text ?? "No notes"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="veya-chip bg-[#eef8f5] text-veya-teal-deep">
                    {c.mode === "demo" ? "Demo" : "Live"}
                  </span>
                  <span className="veya-chip bg-white/80 text-veya-muted">
                    {c.transcript.length} lines
                  </span>
                  <span className="veya-chip bg-white/80 text-veya-muted">
                    {c.syncStatus}
                  </span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}
