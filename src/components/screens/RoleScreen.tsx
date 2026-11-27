"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { IconCaregiver, IconPatient, IconStethoscope } from "../icons";
import { SetupStepsMobile } from "../SetupSidebar";
import { cn } from "@/lib/cn";

const roles: Array<{
  id: Role;
  descKey: string;
  sample: string;
  icon: ReactNode;
  soft: string;
  chip: string;
}> = [
  {
    id: "patient",
    descKey: "patientDesc",
    sample: "Lakshmi · sample patient",
    icon: <IconPatient />,
    soft: "from-[#19c4b0]/20 to-transparent",
    chip: "bg-[#dff7f2] text-veya-teal-deep",
  },
  {
    id: "family",
    descKey: "familyDesc",
    sample: "Priya · caregiver demo",
    icon: <IconCaregiver />,
    soft: "from-[#ff7a59]/18 to-transparent",
    chip: "bg-[#fff1df] text-[#9a5b12]",
  },
  {
    id: "doctor",
    descKey: "doctorDesc",
    sample: "Dr. Meera · review queue",
    icon: <IconStethoscope />,
    soft: "from-[#64a0ff]/18 to-transparent",
    chip: "bg-[#e8eef8] text-[#1b3a5f]",
  },
];

export function RoleScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const setRole = useVeyaStore((s) => s.setRole);
  const setScreen = useVeyaStore((s) => s.setScreen);

  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col px-1 py-1 sm:px-0 lg:min-h-0 lg:max-w-none lg:justify-center lg:py-6">
      <SetupStepsMobile />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col lg:flex-none"
      >
        <div className="mb-6 lg:mb-8">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
            Step 02 · Role
          </p>
          <h1 className="veya-brand mt-2 max-w-[16ch] text-[1.85rem] leading-[1.08] tracking-[-0.035em] text-[#0A1128] lg:text-[2.6rem]">
            {t(language, "whoAreYou")}
          </h1>
          <p className="mt-2 max-w-[40ch] text-[0.95rem] leading-relaxed text-veya-muted lg:text-base">
            Demo data loads instantly so you can walk the full care journey.
          </p>
        </div>

        <div className="grid gap-3 lg:max-w-xl">
          {roles.map((role, i) => (
            <motion.button
              key={role.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i, duration: 0.35 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => setRole(role.id)}
              className="relative overflow-hidden rounded-[1.35rem] border border-[var(--veya-stroke)] bg-white text-left shadow-[var(--veya-shadow)] transition hover:border-veya-teal/40"
            >
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-br",
                  role.soft,
                )}
              />
              <div className="relative flex items-center gap-4 px-4 py-4">
                <span
                  className={cn(
                    "grid h-12 w-12 shrink-0 place-items-center rounded-2xl",
                    role.chip,
                  )}
                >
                  {role.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.15rem] font-extrabold tracking-[-0.02em] text-[#0A1128]">
                    {t(language, role.id)}
                  </span>
                  <span className="mt-0.5 block text-sm text-veya-muted">
                    {t(language, role.descKey)}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-veya-teal">
                    {role.sample}
                  </span>
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f0f4f3] text-sm font-bold text-veya-muted">
                  →
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        <div className="mt-auto pt-8 lg:mt-8 lg:max-w-xl lg:pt-0">
          <button
            type="button"
            onClick={() => setScreen("welcome")}
            className="text-sm font-bold text-veya-muted transition hover:text-veya-ink"
          >
            ← Change language
          </button>
          <p className="mt-4 rounded-[1.2rem] border border-[var(--veya-stroke)] bg-white/80 px-4 py-3 text-sm leading-relaxed text-veya-muted">
            {t(language, "safetyNote")}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
