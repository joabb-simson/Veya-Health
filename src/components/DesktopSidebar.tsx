"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { Logo } from "./Logo";
import { ProfileAvatar } from "./ProfileAvatar";
import {
  IconAsk,
  IconBell,
  IconDoctor,
  IconFamily,
  IconHome,
  IconPlan,
} from "./icons";
import { cn } from "@/lib/cn";

type NavId = AppState["screen"];

export function DesktopSidebar() {
  const user = useVeyaStore((s) => s.user);
  const screen = useVeyaStore((s) => s.screen);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const startConsent = useVeyaStore((s) => s.startConsent);
  const language = user?.language ?? "en";
  const remindersDue = useVeyaStore(
    (s) => s.reminders.filter((r) => !r.done).length,
  );
  const pendingPlans = useVeyaStore(
    (s) => s.carePlans.filter((p) => p.status === "awaiting_approval").length,
  );

  if (!user || screen === "welcome") return null;

  const patientNav: Array<{
    id: NavId;
    label: string;
    icon: (a: boolean) => ReactNode;
    badge?: number;
  }> = [
    { id: "home", label: "Home", icon: (a) => <IconHome active={a} /> },
    { id: "careplan", label: t(language, "carePlan"), icon: (a) => <IconPlan active={a} /> },
    { id: "ask", label: t(language, "askVeya"), icon: (a) => <IconAsk active={a} /> },
    {
      id: "reminders",
      label: t(language, "reminders"),
      icon: (a) => <IconBell active={a} />,
      badge: remindersDue,
    },
    { id: "family", label: t(language, "familyAccess"), icon: (a) => <IconFamily active={a} /> },
    { id: "history", label: t(language, "history"), icon: (a) => <IconPlan active={a} /> },
  ];

  const doctorNav: Array<{
    id: NavId;
    label: string;
    icon: (a: boolean) => ReactNode;
    badge?: number;
  }> = [
    {
      id: "doctor",
      label: t(language, "doctorDashboard"),
      icon: (a) => <IconDoctor active={a} />,
      badge: pendingPlans,
    },
    { id: "careplan", label: t(language, "carePlan"), icon: (a) => <IconPlan active={a} /> },
    { id: "history", label: t(language, "history"), icon: (a) => <IconPlan active={a} /> },
    { id: "home", label: "Patient preview", icon: (a) => <IconHome active={a} /> },
  ];

  const items = user.role === "doctor" ? doctorNav : patientNav;

  return (
    <aside className="veya-desktop-sidebar">
      <button
        type="button"
        className="flex items-center px-2"
        onClick={() => setScreen(user.role === "doctor" ? "doctor" : "home")}
      >
        <Logo className="h-8 w-auto" />
      </button>

      <button
        type="button"
        onClick={() => setScreen("profile")}
        className="mx-1 flex items-center gap-3 rounded-xl bg-veya-teal-soft/50 px-3 py-2.5 text-left transition hover:bg-veya-teal-soft"
      >
        <ProfileAvatar name={user.name} role={user.role} size="sm" />
        <div className="min-w-0">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-veya-teal-deep">
            {user.role}
          </p>
          <p className="mt-0.5 truncate text-sm font-extrabold text-veya-ink">
            {user.name}
          </p>
        </div>
      </button>

      <nav className="flex flex-1 flex-col gap-0.5 px-0.5" aria-label="Main">
        {items.map((item) => {
          const active = screen === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setScreen(item.id)}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition",
                active
                  ? "bg-veya-teal text-white shadow-[var(--veya-shadow)]"
                  : "text-veya-muted hover:bg-white hover:text-veya-ink",
              )}
            >
              <span className={active ? "text-white" : undefined}>
                {item.icon(active)}
              </span>
              <span className="flex-1">{item.label}</span>
              {!!item.badge && item.badge > 0 && (
                <span
                  className={cn(
                    "grid min-w-5 place-items-center rounded-full px-1.5 text-[0.65rem] font-extrabold",
                    active ? "bg-white/25 text-white" : "bg-[#0A1128] text-white",
                  )}
                >
                  {item.badge}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="mt-auto grid gap-1 border-t border-veya-ink/6 px-0.5 pt-3">
        {user.role !== "doctor" && (
          <button
            type="button"
            onClick={() => startConsent()}
            className="rounded-xl bg-veya-teal px-3 py-2.5 text-left text-sm font-extrabold text-white shadow-[var(--veya-shadow)] transition hover:brightness-105"
          >
            {t(language, "startConsultation")}
          </button>
        )}
        <button
          type="button"
          onClick={() => setScreen("profile")}
          className="rounded-xl px-3 py-2.5 text-left text-sm font-bold text-veya-muted transition hover:bg-white/70 hover:text-veya-ink"
        >
          {t(language, "profile")}
        </button>
      </div>
    </aside>
  );
}
