"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { IconCaregiver, IconPatient, IconStethoscope } from "../icons";
import { Card, Screen, Subtle } from "../ui";

const roles: Array<{
  id: Role;
  descKey: string;
  accent: string;
  icon: ReactNode;
  sample: string;
}> = [
  {
    id: "patient",
    descKey: "patientDesc",
    accent: "from-[#19c4b0]/25 to-transparent",
    icon: <IconPatient />,
    sample: "Lakshmi · sample patient",
  },
  {
    id: "family",
    descKey: "familyDesc",
    accent: "from-[#ff7a59]/22 to-transparent",
    icon: <IconCaregiver />,
    sample: "Priya · caregiver demo",
  },
  {
    id: "doctor",
    descKey: "doctorDesc",
    accent: "from-[#64a0ff]/22 to-transparent",
    icon: <IconStethoscope />,
    sample: "Dr. Meera · review queue",
  },
];

export function RoleScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const setRole = useVeyaStore((s) => s.setRole);

  return (
    <Screen className="pt-2">
      <div>
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
          Get started
        </p>
        <h1 className="veya-brand text-[1.9rem] tracking-[-0.03em] lg:text-[2.35rem]">
          {t(language, "whoAreYou")}
        </h1>
        <Subtle className="!text-[0.95rem]">
          Demo data loads instantly for a full walkthrough.
        </Subtle>
      </div>

      <div className="grid gap-2.5">
        {roles.map((role, i) => (
          <motion.button
            key={role.id}
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i, type: "spring", stiffness: 320, damping: 24 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => setRole(role.id)}
            className="veya-card relative overflow-hidden p-0 text-left"
          >
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${role.accent}`} />
            <div className="relative flex items-center gap-3.5 p-4">
              <div className="grid h-12 w-12 place-items-center rounded-[1.05rem] bg-white/80 text-veya-teal-deep">
                {role.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[1.15rem] font-extrabold tracking-[-0.02em]">
                  {t(language, role.id)}
                </p>
                <p className="text-sm text-veya-muted">{t(language, role.descKey)}</p>
                <p className="mt-1 text-xs font-bold text-veya-teal">{role.sample}</p>
              </div>
              <span className="text-lg text-veya-teal">→</span>
            </div>
          </motion.button>
        ))}
      </div>

      <Card className="!p-3.5">
        <p className="text-sm font-medium text-veya-muted">{t(language, "safetyNote")}</p>
      </Card>
    </Screen>
  );
}
