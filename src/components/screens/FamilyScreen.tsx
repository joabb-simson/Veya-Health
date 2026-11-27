"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import {
  Card,
  GhostButton,
  Pill,
  PrimaryButton,
  Screen,
  SectionLabel,
  Subtle,
  Title,
} from "../ui";
import { toast } from "@/lib/toast";

export function FamilyScreen() {
  const language = useVeyaStore((s) => s.user?.language ?? "en");
  const family = useVeyaStore((s) => s.familyAccess);
  const addFamily = useVeyaStore((s) => s.addFamily);
  const revoke = useVeyaStore((s) => s.revokeFamily);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [canViewPlan, setCanViewPlan] = useState(true);
  const [canManageReminders, setCanManageReminders] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const submit = () => {
    if (!name.trim()) {
      toast("Name required", {
        detail: "Enter a caregiver name to share access",
        tone: "warn",
      });
      return;
    }
    addFamily({
      name: name.trim(),
      relation: relation.trim() || "Family",
      canViewPlan,
      canManageReminders,
    });
    setName("");
    setRelation("");
    setOpenForm(false);
  };

  return (
    <Screen className="pt-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title className="!text-[1.9rem]">{t(language, "familyAccess")}</Title>
          <Subtle className="!text-[0.92rem]">{t(language, "shareNotice")}</Subtle>
        </div>
        <Pill tone="teal">{family.length}</Pill>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Can view plan</p>
          <p className="mt-1 text-lg font-extrabold">
            {family.filter((f) => f.canViewPlan).length}
          </p>
        </div>
        <div className="veya-stat">
          <p className="text-[0.68rem] font-bold uppercase text-veya-muted">Manage reminders</p>
          <p className="mt-1 text-lg font-extrabold">
            {family.filter((f) => f.canManageReminders).length}
          </p>
        </div>
      </div>

      <PrimaryButton onClick={() => setOpenForm((v) => !v)}>
        {openForm ? "Close form" : t(language, "addFamily")}
      </PrimaryButton>

      {openForm && (
        <Card className="space-y-2.5 !p-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(language, "name")}
            className="veya-input"
          />
          <input
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder={t(language, "relation")}
            className="veya-input"
          />
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={canViewPlan}
              onChange={(e) => setCanViewPlan(e.target.checked)}
              className="accent-[var(--veya-teal)]"
            />
            {t(language, "viewPlan")}
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={canManageReminders}
              onChange={(e) => setCanManageReminders(e.target.checked)}
              className="accent-[var(--veya-teal)]"
            />
            {t(language, "manageReminders")}
          </label>
          <GhostButton className="w-full" onClick={submit}>
            {t(language, "grantAccess")}
          </GhostButton>
        </Card>
      )}

      <SectionLabel>Connected caregivers</SectionLabel>
      <div className="grid gap-2">
        {family.map((f) => (
          <Card key={f.id} className="!p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-extrabold tracking-[-0.02em]">{f.name}</p>
                <p className="text-sm text-veya-muted">{f.relation}</p>
              </div>
              <GhostButton onClick={() => revoke(f.id)}>{t(language, "revoke")}</GhostButton>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {f.canViewPlan && (
                <span className="veya-chip bg-veya-teal-soft text-veya-teal-deep">
                  {t(language, "viewPlan")}
                </span>
              )}
              {f.canManageReminders && (
                <span className="veya-chip bg-[#ffe8e1] text-[#c2410c]">
                  {t(language, "manageReminders")}
                </span>
              )}
            </div>
          </Card>
        ))}
        {!family.length && (
          <Card className="!p-3.5">
            <p className="text-sm text-veya-muted">{t(language, "emptyFamily")}</p>
          </Card>
        )}
      </div>
    </Screen>
  );
}
