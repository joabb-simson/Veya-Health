"use client";

import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { Card, Pill, Screen, SectionLabel, Subtle, Title } from "../ui";

export function RemindersScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const reminders = useVeyaStore((s) => s.reminders);
  const toggle = useVeyaStore((s) => s.toggleReminder);
  const due = reminders.filter((r) => !r.done);
  const done = reminders.filter((r) => r.done);

  return (
    <Screen className="pt-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title className="!text-[1.9rem]">{t(language, "reminders")}</Title>
          <Subtle className="!text-[0.92rem]">
            In-app checklist from approved care plans
          </Subtle>
        </div>
        <Pill tone="teal">{due.length} due</Pill>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Meds</p>
          <p className="mt-1 text-lg font-extrabold">
            {reminders.filter((r) => r.type === "medicine" && !r.done).length}
          </p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Tests</p>
          <p className="mt-1 text-lg font-extrabold">
            {reminders.filter((r) => r.type === "test" && !r.done).length}
          </p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Visits</p>
          <p className="mt-1 text-lg font-extrabold">
            {reminders.filter((r) => r.type === "appointment" && !r.done).length}
          </p>
        </div>
      </div>

      <SectionLabel>Due now</SectionLabel>
      <div className="grid gap-2">
        {due.map((r) => (
          <button key={r.id} type="button" onClick={() => toggle(r.id)} className="text-left">
            <Card className="!flex !items-center !justify-between !gap-3 !p-3.5">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <Pill tone={r.type === "medicine" ? "teal" : r.type === "test" ? "sand" : "ok"}>
                    {r.type}
                  </Pill>
                  <span className="text-xs font-bold text-veya-muted">{r.timeLabel}</span>
                </div>
                <p className="truncate font-extrabold">{r.title}</p>
                <p className="truncate text-sm text-veya-muted">{r.detail}</p>
              </div>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--veya-stroke-strong)] bg-white/80" />
            </Card>
          </button>
        ))}
        {!due.length && (
          <Card className="!p-3.5">
            <p className="text-sm text-veya-muted">{t(language, "emptyReminders")}</p>
          </Card>
        )}
      </div>

      {!!done.length && (
        <>
          <SectionLabel>Completed</SectionLabel>
          <div className="grid gap-2">
            {done.map((r) => (
              <button key={r.id} type="button" onClick={() => toggle(r.id)} className="text-left">
                <Card className="!p-3.5 opacity-65">
                  <p className="font-bold line-through">{r.title}</p>
                  <p className="text-sm text-veya-muted">{r.timeLabel}</p>
                </Card>
              </button>
            ))}
          </div>
        </>
      )}
    </Screen>
  );
}
