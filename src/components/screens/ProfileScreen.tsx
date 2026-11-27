"use client";

import { useEffect, useState, type ReactNode } from "react";
import { languageLabels, t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Language, Role } from "@/lib/types";
import { IconCaregiver, IconPatient, IconStethoscope } from "../icons";
import { LanguagePicker } from "../LanguagePicker";
import { ProfileAvatar } from "../ProfileAvatar";
import {
  Card,
  GhostButton,
  PrimaryButton,
  Screen,
  SectionLabel,
  Subtle,
  Title,
} from "../ui";

const ROLES: Array<{
  id: Role;
  labelKey: "patient" | "doctor" | "family";
  hint: string;
  icon: ReactNode;
  soft: string;
  ink: string;
  accent: string;
}> = [
  {
    id: "patient",
    labelKey: "patient",
    hint: "Care plan, Ask Veya, reminders",
    icon: <IconPatient />,
    soft: "var(--veya-teal-soft)",
    ink: "var(--veya-teal-deep)",
    accent: "var(--veya-teal)",
  },
  {
    id: "doctor",
    labelKey: "doctor",
    hint: "Review drafts and approve safely",
    icon: <IconStethoscope />,
    soft: "var(--veya-lavender-mist)",
    ink: "#1e3a8a",
    accent: "#2563eb",
  },
  {
    id: "family",
    labelKey: "family",
    hint: "Shared plan and caregiver tools",
    icon: <IconCaregiver />,
    soft: "var(--veya-coral-soft)",
    ink: "#9a3412",
    accent: "var(--veya-coral)",
  },
];

export function ProfileScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const user = useVeyaStore((s) => s.user);
  const demoPreferred = useVeyaStore((s) => s.demoModePreferred);
  const updateProfile = useVeyaStore((s) => s.updateProfile);
  const setRole = useVeyaStore((s) => s.setRole);
  const setDemoPreferred = useVeyaStore((s) => s.setDemoPreferred);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const resetSession = useVeyaStore((s) => s.resetSession);

  const [name, setName] = useState(user?.name ?? "");
  const [lang, setLang] = useState<Language>(user?.language ?? "en");
  const [roleStep, setRoleStep] = useState<0 | 1 | 2 | 3>(0);
  const [pendingRole, setPendingRole] = useState<Role | null>(null);

  useEffect(() => {
    setName(user?.name ?? "");
    setLang(user?.language ?? "en");
    setRoleStep(0);
    setPendingRole(null);
  }, [user?.id, user?.name, user?.language, user?.role]);

  const currentRole = ROLES.find((r) => r.id === user?.role) ?? ROLES[0];
  const nextRole = ROLES.find((r) => r.id === pendingRole) ?? null;

  const cancelRoleChange = () => {
    setRoleStep(0);
    setPendingRole(null);
  };

  const confirmRoleChange = () => {
    if (!pendingRole || pendingRole === user?.role) {
      cancelRoleChange();
      return;
    }
    setRole(pendingRole);
    toast("Role switched", {
      detail: `Now using ${pendingRole} workspace`,
      tone: "ok",
    });
    setRoleStep(0);
    setPendingRole(null);
  };

  if (!user) {
    return (
      <Screen className="pt-4">
        <Title>Profile</Title>
        <Subtle>Sign in from the welcome flow to manage your profile.</Subtle>
        <PrimaryButton onClick={() => setScreen("welcome")}>
          Get started
        </PrimaryButton>
      </Screen>
    );
  }

  const saveDetails = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast("Name required", {
        detail: "Enter a display name for your profile",
        tone: "warn",
      });
      return;
    }
    updateProfile({ name: trimmed, language: lang });
    toast("Profile updated", {
      detail: "Saved on this device — no account required",
      tone: "ok",
    });
  };

  return (
    <Screen className="pt-1">
      <div>
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
          Account
        </p>
        <Title className="!text-[1.9rem]">{t(language, "profile")}</Title>
        <Subtle className="!text-[0.92rem]">
          Details, role, language, and session — all local
        </Subtle>
      </div>

      <Card hero vivid className="!flex !items-center !gap-4 !p-4">
        <ProfileAvatar name={name || user.name} role={user.role} size="xl" />
        <div className="min-w-0">
          <p className="truncate text-xl font-extrabold tracking-[-0.02em]">
            {name || user.name}
          </p>
          <p className="mt-0.5 text-sm text-veya-muted">
            {languageLabels[lang].native} · Offline profile
          </p>
        </div>
      </Card>

      <SectionLabel>{t(language, "yourDetails")}</SectionLabel>
      <Card className="space-y-3 !p-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
            {t(language, "name")}
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="veya-input"
            placeholder={t(language, "name")}
          />
        </label>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-veya-muted">
            {t(language, "chooseLanguage")}
          </span>
          <LanguagePicker value={lang} onChange={setLang} />
        </div>

        <PrimaryButton onClick={saveDetails}>
          {t(language, "saveChanges")}
        </PrimaryButton>
      </Card>

      <SectionLabel>{t(language, "switchRole")}</SectionLabel>
      <Card className="space-y-3 !p-4">
        {roleStep === 0 && (
          <>
            <div className="flex items-center gap-3 rounded-[1.2rem] border border-[var(--veya-stroke)] bg-[var(--veya-bg)] p-3">
              <span
                className="grid h-12 w-12 shrink-0 place-items-center rounded-[1.05rem] bg-white"
                style={{ color: currentRole.ink }}
              >
                {currentRole.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-veya-muted">
                  Current role
                </p>
                <p
                  className="text-[1.05rem] font-extrabold tracking-[-0.02em]"
                  style={{ color: currentRole.ink }}
                >
                  {t(language, currentRole.labelKey)}
                </p>
                <p className="text-sm text-veya-muted">{currentRole.hint}</p>
              </div>
            </div>
            <p className="text-sm text-veya-muted">
              Role changes are intentional — you’ll confirm in 3 short steps.
            </p>
            <GhostButton
              className="w-full"
              onClick={() => {
                setPendingRole(null);
                setRoleStep(1);
              }}
            >
              Change role
            </GhostButton>
          </>
        )}

        {roleStep > 0 && (
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex flex-1 items-center gap-2">
                <span
                  className={`grid h-7 w-7 place-items-center rounded-full text-xs font-extrabold ${
                    roleStep >= step
                      ? "bg-veya-teal text-white"
                      : "bg-[var(--veya-bg-deep)] text-veya-muted"
                  }`}
                >
                  {step}
                </span>
                {step < 3 && (
                  <span
                    className={`h-0.5 flex-1 rounded-full ${
                      roleStep > step ? "bg-veya-teal" : "bg-[var(--veya-bg-deep)]"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {roleStep === 1 && (
          <>
            <p className="text-sm font-bold text-veya-ink">Step 1 · Choose a role</p>
            <div className="grid gap-2">
              {ROLES.filter((role) => role.id !== user.role).map((role) => {
                const selected = pendingRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setPendingRole(role.id)}
                    className={`flex items-center gap-3 rounded-[1.15rem] border px-3 py-3 text-left transition ${
                      selected
                        ? "border-transparent"
                        : "border-[var(--veya-stroke)] bg-white hover:bg-[var(--veya-bg)]"
                    }`}
                    style={selected ? { background: role.soft, borderColor: role.accent } : undefined}
                  >
                    <span
                      className="grid h-11 w-11 place-items-center rounded-[0.95rem] bg-white"
                      style={{ color: role.ink }}
                    >
                      {role.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold tracking-[-0.02em]">
                        {t(language, role.labelKey)}
                      </span>
                      <span className="block text-sm text-veya-muted">{role.hint}</span>
                    </span>
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border text-[0.65rem] font-black ${
                        selected
                          ? "border-transparent text-white"
                          : "border-[var(--veya-stroke-strong)] text-transparent"
                      }`}
                      style={selected ? { background: role.accent } : undefined}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <GhostButton onClick={cancelRoleChange}>Cancel</GhostButton>
              <PrimaryButton
                disabled={!pendingRole}
                onClick={() => setRoleStep(2)}
              >
                Continue
              </PrimaryButton>
            </div>
          </>
        )}

        {roleStep === 2 && nextRole && (
          <>
            <p className="text-sm font-bold text-veya-ink">Step 2 · Review impact</p>
            <div
              className="rounded-[1.2rem] border p-3.5"
              style={{ background: nextRole.soft, borderColor: nextRole.accent }}
            >
              <p className="text-sm font-semibold text-veya-muted">
                Switching from {t(language, currentRole.labelKey)} to
              </p>
              <p
                className="mt-1 text-lg font-extrabold tracking-[-0.02em]"
                style={{ color: nextRole.ink }}
              >
                {t(language, nextRole.labelKey)}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-veya-ink">
                <li>• Home and navigation will match the new role</li>
                <li>• Care data on this device stays available</li>
                <li>• Doctor tools unlock only in Doctor role</li>
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <GhostButton onClick={() => setRoleStep(1)}>Back</GhostButton>
              <PrimaryButton onClick={() => setRoleStep(3)}>
                I understand
              </PrimaryButton>
            </div>
          </>
        )}

        {roleStep === 3 && nextRole && (
          <>
            <p className="text-sm font-bold text-veya-ink">Step 3 · Confirm switch</p>
            <div className="rounded-[1.2rem] border border-[var(--veya-stroke)] bg-[var(--veya-bg)] p-3.5 text-center">
              <span
                className="mx-auto grid h-14 w-14 place-items-center rounded-[1.2rem] bg-white"
                style={{ color: nextRole.ink }}
              >
                {nextRole.icon}
              </span>
              <p className="mt-3 text-base font-extrabold tracking-[-0.02em]">
                Switch to {t(language, nextRole.labelKey)}?
              </p>
              <p className="mt-1 text-sm text-veya-muted">
                This is for demo walkthroughs on this device only.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <GhostButton onClick={cancelRoleChange}>Cancel</GhostButton>
              <PrimaryButton onClick={confirmRoleChange}>
                Confirm switch
              </PrimaryButton>
            </div>
          </>
        )}
      </Card>

      <SectionLabel>Preferences</SectionLabel>
      <button
        type="button"
        onClick={() => {
          const next = !demoPreferred;
          setDemoPreferred(next);
          toast(next ? "Demo mode on" : "Live voice on", {
            detail: next
              ? "New consults prefer sample visits"
              : "New consults prefer mic recording",
            tone: next ? "ok" : "info",
            duration: 2200,
          });
        }}
        className={`flex w-full items-center gap-3 rounded-[1.4rem] border p-3.5 text-left shadow-[var(--veya-shadow)] transition ${
          demoPreferred
            ? "border-[var(--veya-teal)] bg-[linear-gradient(135deg,var(--veya-teal-soft),#ffffff)]"
            : "border-[var(--veya-stroke)] bg-white"
        }`}
        aria-pressed={demoPreferred}
      >
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-[1rem] text-lg ${
            demoPreferred
              ? "bg-veya-teal text-white"
              : "bg-[var(--veya-lavender-mist)] text-[#1e3a8a]"
          }`}
          aria-hidden
        >
          {demoPreferred ? "▷" : "●"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[0.98rem] font-extrabold tracking-[-0.02em] text-veya-ink">
            {demoPreferred ? t(language, "demoMode") : t(language, "liveMode")}
          </span>
          <span className="mt-0.5 block text-sm text-veya-muted">
            {demoPreferred
              ? "Sample visits when starting a consult"
              : "Mic recording when starting a consult"}
          </span>
        </span>

        <span
          className={`inline-flex h-8 w-[3.25rem] shrink-0 items-center rounded-full p-1 transition-colors ${
            demoPreferred ? "justify-end bg-veya-teal" : "justify-start bg-[#cfd8d4]"
          }`}
          aria-hidden
        >
          <span className="block h-6 w-6 rounded-full bg-white shadow-[var(--veya-shadow)]" />
        </span>
      </button>

      <div className="grid gap-2 pt-1">
        <GhostButton
          className="w-full"
          onClick={() =>
            setScreen(user.role === "doctor" ? "doctor" : "home")
          }
        >
          {t(language, "goBack")}
        </GhostButton>
        <button
          type="button"
          onClick={resetSession}
          className="min-h-12 rounded-[1.2rem] border border-[#fecaca] bg-[#fef3f2] px-4 text-sm font-extrabold text-[#b42318] transition hover:brightness-[0.98]"
        >
          {t(language, "logout")}
        </button>
      </div>
    </Screen>
  );
}
