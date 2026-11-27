"use client";

import { motion } from "framer-motion";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { Card, Pill, Screen, SectionLabel } from "../ui";
import { DesktopAskRail } from "../DesktopAskRail";
import { Logo } from "../Logo";
import { ProfileAvatar } from "../ProfileAvatar";
import {
  CareHeroArt,
  IconArrow,
  IconCalendar,
  IconCheck,
  IconFlask,
  IconHeartPulse,
  IconMic,
  IconPill,
  IconRecord,
  IconShield,
  IconUsers,
  ProgressRing,
  WeekBars,
} from "../dashboard/DashIcons";
import { cn } from "@/lib/cn";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function HomeScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const user = useVeyaStore((s) => s.user);
  const role = user?.role;
  const setScreen = useVeyaStore((s) => s.setScreen);
  const startConsent = useVeyaStore((s) => s.startConsent);
  const approved = useVeyaStore((s) => s.getApprovedCarePlan());
  const pending = useVeyaStore((s) =>
    s.carePlans.find((p) => p.status === "awaiting_approval"),
  );
  const reminders = useVeyaStore((s) => s.reminders);
  const consultations = useVeyaStore((s) => s.consultations);
  const carePlans = useVeyaStore((s) => s.carePlans);
  const family = useVeyaStore((s) => s.familyAccess);
  const toggleReminder = useVeyaStore((s) => s.toggleReminder);

  const dueToday = reminders.filter((r) => !r.done);
  const doneToday = reminders.filter((r) => r.done).length;
  const totalReminders = Math.max(reminders.length, 1);
  const adherence = Math.round((doneToday / totalReminders) * 100) || 35;
  const recent = consultations.slice(0, 3);
  const nextReminder = dueToday[0];
  const medCount = approved?.medicines.length ?? 0;
  /** One plan card on desktop — pending wins attention */
  const focusPlan = pending ?? approved ?? null;

  const actions = [
    {
      id: "consent",
      label: "New consult",
      hint: "Record visit",
      icon: IconRecord,
      tone: "bg-[#ffe8e1] text-[#c2410c]",
      run: () => startConsent(),
    },
    {
      id: "ask",
      label: "Ask Veya",
      hint: "Voice answers",
      icon: IconMic,
      tone: "bg-veya-teal-soft text-veya-teal-deep",
      run: () => setScreen("ask"),
    },
    {
      id: "reminders",
      label: "Reminders",
      hint: `${dueToday.length} left today`,
      icon: IconCalendar,
      tone: "bg-[#e8f1ff] text-[#1d4ed8]",
      run: () => setScreen("reminders"),
    },
    {
      id: "family",
      label: "Family",
      hint: `${family.length} linked`,
      icon: IconUsers,
      tone: "bg-[#f3ebe0] text-[#7a5c3a]",
      run: () => setScreen("family"),
    },
  ] as const;

  const typeIcon = (type: string) => {
    if (type === "medicine") return IconPill;
    if (type === "test") return IconFlask;
    return IconCalendar;
  };

  if (role === "family") {
    return (
      <Screen className="pt-1">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-veya-muted">Caregiver view</p>
            <h1 className="veya-brand text-[1.85rem] tracking-[-0.03em]">
              Hi, {user?.name}
            </h1>
          </div>
          <Pill tone="teal">{family.length} linked</Pill>
        </div>

        <div className="overflow-hidden rounded-[1.4rem]">
          <div className="h-28 sm:h-32">
            <CareHeroArt />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {actions.slice(1, 3).map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.id}
                type="button"
                className="veya-action !flex-row !items-center !gap-3"
                onClick={a.run}
              >
                <span className={cn("grid h-10 w-10 place-items-center rounded-[0.9rem]", a.tone)}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-bold text-veya-ink">{a.label}</span>
                  <span className="block text-xs text-veya-muted">{a.hint}</span>
                </span>
              </button>
            );
          })}
        </div>

        <Card className="!p-4">
          <SectionLabel>Helping with</SectionLabel>
          <p className="font-bold">Lakshmi · Mother</p>
          <p className="mt-1 text-sm text-veya-muted">
            {approved?.doctorNotes ?? t(language, "noPlanYet")}
          </p>
        </Card>

        <div className="grid gap-2">
          {dueToday.slice(0, 3).map((r) => {
            const Icon = typeIcon(r.type);
            return (
              <button key={r.id} type="button" className="text-left" onClick={() => toggleReminder(r.id)}>
                <Card className="!flex !items-center !gap-3 !p-3.5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-veya-teal-soft text-veya-teal-deep">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-veya-muted">{r.timeLabel}</p>
                    <p className="font-bold">{r.title}</p>
                  </div>
                  <Pill tone="sand">{r.type}</Pill>
                </Card>
              </button>
            );
          })}
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="pt-1">
      {/* ========== MOBILE (unchanged dense home) ========== */}
      <div className="flex flex-col gap-3.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Logo className="h-8 w-auto" />
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--veya-stroke)] bg-white p-1 shadow-[var(--veya-shadow)]">
            <button
              type="button"
              onClick={() => (approved ? setScreen("ask") : startConsent())}
              className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(160deg,var(--veya-aqua),var(--veya-teal),var(--veya-teal-deep))] text-white transition active:scale-[0.97]"
              aria-label={t(language, "askVeya")}
            >
              <IconMic size={18} className="text-white" />
            </button>
            {user && (
              <ProfileAvatar
                name={user.name}
                role={user.role}
                size="md"
                className="!h-10 !w-10 !border-0 !shadow-none"
                onClick={() => setScreen("profile")}
              />
            )}
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-[0.78rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
            {greeting()}
          </p>
          <h1 className="veya-brand truncate text-[1.9rem] tracking-[-0.03em]">
            {user?.name}
          </h1>
          <p className="mt-0.5 text-sm text-veya-muted">
            {t(language, "homeGreeting")}
          </p>
        </div>

        <Card vivid hero className="!overflow-hidden !p-0">
          <div className="grid sm:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col justify-between gap-4 p-4 sm:p-5">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-veya-teal-deep">
                    <IconHeartPulse size={18} />
                  </span>
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
                    Today at a glance
                  </p>
                </div>
                <h2 className="veya-brand text-[1.45rem] leading-tight tracking-[-0.03em] sm:text-[1.65rem]">
                  {nextReminder
                    ? `Next: ${nextReminder.title}`
                    : approved
                      ? "You're clear for now"
                      : "Start your first consult"}
                </h2>
                <p className="mt-1.5 text-sm text-veya-muted">
                  {nextReminder
                    ? `${nextReminder.timeLabel} · ${nextReminder.detail}`
                    : approved
                      ? "All listed reminders for this moment are done."
                      : "Record a visit so Veya can build your care plan."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={startConsent}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0A1128] px-4 text-sm font-bold text-white"
                >
                  New consult <IconArrow size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("ask")}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--veya-stroke)] bg-white px-4 text-sm font-bold text-veya-ink shadow-[var(--veya-shadow)]"
                >
                  Ask by voice
                </button>
              </div>
            </div>
            <div className="relative hidden h-full min-h-[160px] sm:block">
              <CareHeroArt />
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center gap-4">
            <ProgressRing
              value={adherence}
              label="Today"
              sub={`${doneToday}/${reminders.length || 0}`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
                Care adherence
              </p>
              <p className="mt-1 text-sm font-bold text-veya-ink">
                {dueToday.length
                  ? `${dueToday.length} reminder${dueToday.length === 1 ? "" : "s"} left`
                  : "Nice work — caught up"}
              </p>
              <div className="mt-3">
                <WeekBars values={[70, 85, 60, 90, 75, 40, adherence]} />
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-2">
          {[
            {
              label: "Medicines",
              value: medCount ? `${medCount} active` : "None yet",
              icon: IconPill,
              tone: "text-veya-teal-deep bg-veya-teal-soft",
            },
            {
              label: "Next visit",
              value: approved?.followUp ?? "—",
              icon: IconCalendar,
              tone: "text-[#7a5c3a] bg-[#f3ebe0]",
            },
            {
              label: "Status",
              value: pending ? "Pending" : approved ? "On track" : "Setup",
              icon: IconShield,
              tone: pending
                ? "text-[#b54708] bg-[#fff4e5]"
                : "text-[#067647] bg-[#e4f8ec]",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="veya-stat !flex !flex-col !gap-2">
                <span className={cn("grid h-8 w-8 place-items-center rounded-full", s.tone)}>
                  <Icon size={16} />
                </span>
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.08em] text-veya-muted">
                    {s.label}
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold tracking-[-0.02em]">
                    {s.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <SectionLabel>Quick actions</SectionLabel>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {actions.map((a, i) => {
              const Icon = a.icon;
              return (
                <motion.button
                  key={a.id}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  whileTap={{ scale: 0.98 }}
                  className="veya-action !items-start !gap-3"
                  onClick={a.run}
                >
                  <span className={cn("grid h-10 w-10 place-items-center rounded-[0.95rem]", a.tone)}>
                    <Icon size={20} />
                  </span>
                  <span>
                    <span className="block text-[0.95rem] font-extrabold tracking-[-0.02em] text-veya-ink">
                      {a.label}
                    </span>
                    <span className="block text-xs text-veya-muted">{a.hint}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3">
          {pending && (
            <Card vivid className="!p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-[#b54708]">
                    <IconShield size={18} />
                  </span>
                  <p className="font-extrabold tracking-[-0.02em]">Draft care plan</p>
                </div>
                <Pill tone="warn">{t(language, "awaitingApproval")}</Pill>
              </div>
              <p className="line-clamp-2 text-sm text-veya-muted">{pending.doctorNotes}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="veya-chip bg-veya-teal-soft text-veya-teal-deep"
                  onClick={() => setScreen("careplan")}
                >
                  Open plan
                </button>
                <button
                  type="button"
                  className="veya-chip bg-white/80 text-veya-ink"
                  onClick={() => setScreen("doctor")}
                >
                  Doctor review
                </button>
              </div>
            </Card>
          )}

          {approved && (
            <Card className="!p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-veya-teal-soft text-veya-teal-deep">
                    <IconCheck size={18} />
                  </span>
                  <p className="font-extrabold tracking-[-0.02em]">Active care plan</p>
                </div>
                <Pill tone="ok">{t(language, "approved")}</Pill>
              </div>
              <p className="line-clamp-2 text-sm text-veya-muted">{approved.doctorNotes}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {approved.medicines.slice(0, 3).map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8f5] px-2.5 py-1 text-xs font-bold text-veya-teal-deep"
                  >
                    <IconPill size={12} />
                    {m.name}
                  </span>
                ))}
                <button
                  type="button"
                  className="veya-chip bg-[#0A1128] text-white"
                  onClick={() => setScreen("careplan")}
                >
                  Full plan
                </button>
              </div>
            </Card>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Today’s timeline</SectionLabel>
            <button
              type="button"
              className="text-xs font-bold text-veya-teal"
              onClick={() => setScreen("reminders")}
            >
              See all
            </button>
          </div>
          <div className="relative grid gap-2">
            <div
              aria-hidden
              className="absolute bottom-3 left-[1.55rem] top-3 w-px bg-gradient-to-b from-veya-teal/40 to-transparent"
            />
            {dueToday.slice(0, 4).map((r) => {
              const Icon = typeIcon(r.type);
              return (
                <button
                  key={r.id}
                  type="button"
                  className="relative text-left"
                  onClick={() => toggleReminder(r.id)}
                >
                  <Card className="!flex !items-center !gap-3 !p-3.5">
                    <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-white bg-veya-teal-soft text-veya-teal-deep shadow-sm">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-veya-muted">{r.timeLabel}</p>
                      <p className="truncate font-bold">{r.title}</p>
                      <p className="truncate text-xs text-veya-muted">{r.detail}</p>
                    </div>
                    <span
                      className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm",
                        r.done
                          ? "border-veya-teal bg-veya-teal text-white"
                          : "border-[var(--veya-stroke-strong)] bg-white/80 text-veya-muted",
                      )}
                    >
                      {r.done ? <IconCheck size={14} /> : ""}
                    </span>
                  </Card>
                </button>
              );
            })}
            {!dueToday.length && (
              <Card className="!p-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#e4f8ec] text-[#067647]">
                    <IconCheck size={18} />
                  </span>
                  <p className="text-sm text-veya-muted">{t(language, "emptyReminders")}</p>
                </div>
              </Card>
            )}
          </div>
        </div>

        <div className="grid gap-3">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Recent consultations</SectionLabel>
              <button
                type="button"
                className="text-xs font-bold text-veya-teal"
                onClick={() => setScreen("history")}
              >
                History
              </button>
            </div>
            <div className="grid gap-2">
              {recent.map((c) => {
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
                    <Card className="!flex !items-center !gap-3 !p-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[0.9rem] bg-[#e8f1ff] text-[#1d4ed8]">
                        <IconRecord size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold">
                            {new Date(c.createdAt).toLocaleDateString(undefined, {
                              day: "numeric",
                              month: "short",
                            })}
                          </p>
                          <Pill
                            tone={
                              plan?.status === "approved"
                                ? "ok"
                                : plan?.status === "awaiting_approval"
                                  ? "warn"
                                  : "sand"
                            }
                          >
                            {plan?.status === "approved"
                              ? "Approved"
                              : plan?.status === "awaiting_approval"
                                ? "Pending"
                                : c.status}
                          </Pill>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-sm text-veya-muted">
                          {plan?.doctorNotes ?? "Consultation recorded"}
                        </p>
                      </div>
                    </Card>
                  </button>
                );
              })}
            </div>
          </div>

          <Card className="!p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-[1rem] bg-[#f3ebe0] text-[#7a5c3a]">
                  <IconUsers size={22} />
                </span>
                <div>
                  <p className="font-extrabold">Family access</p>
                  <p className="mt-0.5 text-sm text-veya-muted">
                    {family.length} caregiver{family.length === 1 ? "" : "s"} connected
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="veya-chip bg-veya-teal-soft text-veya-teal-deep"
                onClick={() => setScreen("family")}
              >
                Manage
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* ========== DESKTOP — one page: content + ask rail ========== */}
      <div className="veya-desk-home hidden lg:grid">
        <div className="veya-desk-home-main flex flex-col gap-7">
          <header className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-veya-teal">
                {greeting()}
              </p>
              <h1 className="veya-brand mt-1 text-[2.6rem] leading-none tracking-[-0.035em]">
                {user?.name}
              </h1>
              <p className="mt-2 max-w-[38ch] text-[1.02rem] text-veya-muted">
                {nextReminder
                  ? "Finish what’s next, then ask anything about your plan."
                  : t(language, "homeGreeting")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {user && (
                <ProfileAvatar
                  name={user.name}
                  role={user.role}
                  size="lg"
                  onClick={() => setScreen("profile")}
                />
              )}
              <button
                type="button"
                onClick={startConsent}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0A1128] px-5 text-sm font-bold text-white transition hover:-translate-y-0.5"
              >
                New consult <IconArrow size={16} />
              </button>
            </div>
          </header>

          {/* Up next — primary focus */}
          <section className="rounded-[1.75rem] border border-[var(--veya-stroke)] bg-[linear-gradient(145deg,var(--veya-teal-soft),#ffffff_55%,var(--veya-coral-soft))] px-6 py-6 shadow-[var(--veya-shadow)]">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
              Up next
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0 max-w-xl">
                <h2 className="veya-brand text-[2rem] leading-[1.1] tracking-[-0.03em]">
                  {nextReminder
                    ? nextReminder.title
                    : approved
                      ? "You’re clear for now"
                      : "Start your first consult"}
                </h2>
                <p className="mt-2 text-[0.98rem] text-veya-muted">
                  {nextReminder
                    ? `${nextReminder.timeLabel} · ${nextReminder.detail}`
                    : approved
                      ? "Use the mic on the right to ask about medicines, tests, or follow-ups."
                      : "Record a visit so Veya can build a care plan."}
                </p>
              </div>
              {nextReminder ? (
                <button
                  type="button"
                  onClick={() => toggleReminder(nextReminder.id)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-veya-teal px-5 text-sm font-bold text-white"
                >
                  Mark done <IconCheck size={16} />
                </button>
              ) : null}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-6">
            {/* Today list */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-veya-ink">Today</h3>
                <button
                  type="button"
                  className="text-sm font-bold text-veya-teal"
                  onClick={() => setScreen("reminders")}
                >
                  See all
                </button>
              </div>
              <ul className="space-y-2">
                {dueToday.slice(0, 4).map((r) => {
                  const Icon = typeIcon(r.type);
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-white/70"
                        onClick={() => toggleReminder(r.id)}
                      >
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-veya-teal-soft text-veya-teal-deep">
                          <Icon size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-veya-muted">
                            {r.timeLabel}
                          </span>
                          <span className="block truncate text-sm font-bold text-veya-ink">
                            {r.title}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
                {!dueToday.length && (
                  <li className="px-2 py-3 text-sm text-veya-muted">
                    {t(language, "emptyReminders")}
                  </li>
                )}
              </ul>
            </section>

            {/* Plan summary */}
            <section className="rounded-[1.75rem] border border-[var(--veya-stroke)] bg-white px-5 py-5 shadow-[var(--veya-shadow)]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-veya-muted">
                    Care plan
                  </p>
                  <p className="mt-1 text-base font-extrabold text-veya-ink">
                    {focusPlan
                      ? pending
                        ? "Awaiting approval"
                        : "Approved"
                      : "Not started"}
                  </p>
                </div>
                {focusPlan && (
                  <Pill tone={pending ? "warn" : "ok"}>
                    {pending ? "Pending" : "Live"}
                  </Pill>
                )}
              </div>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-veya-muted">
                {focusPlan?.doctorNotes ??
                  "Your doctor-approved instructions will show here."}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-veya-muted">
                  {doneToday}/{reminders.length || 0} done · {family.length} family
                </p>
                <button
                  type="button"
                  onClick={() =>
                    focusPlan ? setScreen("careplan") : startConsent()
                  }
                  className="text-sm font-bold text-veya-teal"
                >
                  {focusPlan ? "Open plan →" : "Start →"}
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* Mic / Ask — same page, right side */}
        <DesktopAskRail />
      </div>
    </Screen>
  );
}
