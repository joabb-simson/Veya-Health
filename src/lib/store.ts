"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppState,
  AppUser,
  CarePlan,
  Consultation,
  FamilyAccess,
  Language,
  Reminder,
  Role,
} from "./types";
import {
  answerFromCarePlan,
  extractCarePlanFromTranscript,
  materializeDemo,
  uid,
} from "./samples";
import { createSeedData } from "./seed";
import { t } from "./i18n";
import { toast } from "./toast";

type Actions = {
  hydrateDone: () => void;
  setLanguage: (language: Language) => void;
  setRole: (role: Role, name?: string) => void;
  updateProfile: (patch: Partial<Pick<AppUser, "name" | "language">>) => void;
  setScreen: (screen: AppState["screen"]) => void;
  setDemoPreferred: (value: boolean) => void;
  startConsent: () => void;
  confirmConsentAndRecord: (mode: "live" | "demo", demoKey?: string) => void;
  updateRecordingStatus: (status: Consultation["status"]) => void;
  appendTranscript: (
    text: string,
    opts?: { speaker?: "doctor" | "patient" | "unknown"; uncertain?: boolean },
  ) => void;
  setNoiseWarning: (value: boolean) => void;
  finishRecording: () => void;
  loadDemoConsultation: (demoKey: string) => void;
  approveCarePlan: (planId: string) => void;
  rejectCarePlan: (planId: string, feedback: string) => void;
  updateCarePlan: (planId: string, patch: Partial<CarePlan>) => void;
  toggleReminder: (id: string) => void;
  addFamily: (input: Omit<FamilyAccess, "id" | "grantedAt">) => void;
  revokeFamily: (id: string) => void;
  askCarePlan: (question: string) => string;
  resetSession: () => void;
  getActiveConsultation: () => Consultation | null;
  getActiveCarePlan: () => CarePlan | null;
  getApprovedCarePlan: () => CarePlan | null;
};

const initial: AppState = {
  hydrated: false,
  onboardingComplete: false,
  user: null,
  screen: "landing",
  consultations: [],
  carePlans: [],
  activeConsultationId: null,
  reminders: [],
  familyAccess: [],
  demoModePreferred: true,
};

function buildReminders(plan: CarePlan): Reminder[] {
  const reminders: Reminder[] = [];
  for (const med of plan.medicines) {
    reminders.push({
      id: uid("rem"),
      type: "medicine",
      title: med.name,
      detail: [med.strength, med.dosage, med.timing, med.duration]
        .filter(Boolean)
        .join(" · "),
      timeLabel: med.timing || med.dosage || "As advised",
      done: false,
      carePlanId: plan.id,
    });
  }
  for (const test of plan.tests) {
    reminders.push({
      id: uid("rem"),
      type: "test",
      title: "Test",
      detail: test,
      timeLabel: "As scheduled",
      done: false,
      carePlanId: plan.id,
    });
  }
  if (plan.followUp) {
    reminders.push({
      id: uid("rem"),
      type: "appointment",
      title: "Follow-up",
      detail: plan.followUp,
      timeLabel: plan.followUp,
      done: false,
      carePlanId: plan.id,
    });
  }
  return reminders;
}

export const useVeyaStore = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      hydrateDone: () => set({ hydrated: true }),

      setLanguage: (language) => {
        const user = get().user;
        if (user) set({ user: { ...user, language } });
        else
          set({
            user: {
              id: uid("user"),
              name: "Guest",
              role: "patient",
              language,
            },
          });
      },

      setRole: (role, name = "Guest") => {
        const language = get().user?.language ?? "en";
        const existing = get().user;
        const keepCustomName =
          !!existing?.name &&
          !["Guest", "Lakshmi", "Dr. Meera", "Priya"].includes(existing.name);
        const user: AppUser = {
          id: existing?.id ?? uid("user"),
          name:
            name !== "Guest"
              ? name
              : keepCustomName
                ? existing!.name
                : role === "doctor"
                  ? "Dr. Meera"
                  : role === "family"
                    ? "Priya"
                    : "Lakshmi",
          role,
          language,
        };
        const needsSeed =
          get().consultations.length === 0 && get().carePlans.length === 0;
        const seed = needsSeed ? createSeedData() : null;
        set({
          user,
          onboardingComplete: true,
          screen: role === "doctor" ? "doctor" : "home",
          ...(seed ?? {}),
        });
        toast(
          role === "doctor"
            ? "Doctor workspace ready"
            : role === "family"
              ? "Caregiver view ready"
              : "Patient home ready",
          {
            detail: needsSeed
              ? "Sample care data loaded — no database needed"
              : `Signed in as ${user.name}`,
            tone: "ok",
          },
        );
      },

      updateProfile: (patch) => {
        const user = get().user;
        if (!user) return;
        const next = {
          ...user,
          ...patch,
          name: patch.name?.trim() || user.name,
        };
        set({ user: next });
      },

      setScreen: (screen) => set({ screen }),
      setDemoPreferred: (value) => set({ demoModePreferred: value }),

      startConsent: () => {
        set({ screen: "consent" });
        toast("New consultation", {
          detail: "Step 1 · Tap mic, then add visit details",
          tone: "info",
        });
      },

      confirmConsentAndRecord: (mode, demoKey) => {
        const language = get().user?.language ?? "en";
        const consultation: Consultation = {
          id: uid("consult"),
          language,
          consentGiven: true,
          doctorConsentConfirmed: true,
          status: mode === "demo" ? "processing" : "recording",
          mode,
          demoKey,
          transcript: [],
          syncStatus: "local",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          consultations: [consultation, ...s.consultations],
          activeConsultationId: consultation.id,
          screen: "recording",
        }));
        toast(
          mode === "demo" ? "Demo consult started" : "Live recording started",
          {
            detail:
              mode === "demo"
                ? "Building a care plan from the sample visit…"
                : "Speak clearly — tap Stop when finished",
            tone: "ok",
          },
        );
      },

      updateRecordingStatus: (status) => {
        const id = get().activeConsultationId;
        if (!id) return;
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === id ? { ...c, status } : c,
          ),
        }));
      },

      appendTranscript: (text, opts) => {
        const id = get().activeConsultationId;
        if (!id || !text.trim()) return;
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === id
              ? {
                  ...c,
                  transcript: [
                    ...c.transcript,
                    {
                      id: uid("seg"),
                      speaker: opts?.speaker ?? "unknown",
                      text: text.trim(),
                      uncertain: opts?.uncertain,
                      timestamp: Date.now(),
                    },
                  ],
                  syncStatus: "local" as const,
                }
              : c,
          ),
        }));
      },

      setNoiseWarning: (value) => {
        const id = get().activeConsultationId;
        if (!id) return;
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === id ? { ...c, noiseWarning: value } : c,
          ),
        }));
      },

      finishRecording: () => {
        const consult = get().getActiveConsultation();
        if (!consult) return;
        const fullText = consult.transcript.map((x) => x.text).join(" ");
        const plan = extractCarePlanFromTranscript(fullText, consult.id);
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === consult.id
              ? { ...c, status: "ready", syncStatus: "local" }
              : c,
          ),
          carePlans: [plan, ...s.carePlans.filter((p) => p.consultationId !== consult.id)],
          screen: "careplan",
        }));
        toast("Care plan drafted", {
          detail: "Awaiting doctor approval — nothing is confirmed yet",
          tone: "warn",
        });
      },

      loadDemoConsultation: (demoKey) => {
        const consult = get().getActiveConsultation();
        if (!consult) return;
        const { transcript, carePlan } = materializeDemo(demoKey, consult.id);
        set((s) => ({
          consultations: s.consultations.map((c) =>
            c.id === consult.id
              ? {
                  ...c,
                  transcript,
                  status: "ready",
                  mode: "demo",
                  demoKey,
                  syncStatus: "local",
                }
              : c,
          ),
          carePlans: [
            carePlan,
            ...s.carePlans.filter((p) => p.consultationId !== consult.id),
          ],
          screen: "careplan",
        }));
        toast("Demo care plan ready", {
          detail: "Switch to Doctor to approve — then Ask Veya works",
          tone: "ok",
          duration: 4200,
        });
      },

      approveCarePlan: (planId) => {
        set((s) => {
          const plan = s.carePlans.find((p) => p.id === planId);
          if (!plan) return s;
          const approved: CarePlan = {
            ...plan,
            status: "approved",
            approvedAt: new Date().toISOString(),
          };
          const reminders = [
            ...buildReminders(approved),
            ...s.reminders.filter((r) => r.carePlanId !== planId),
          ];
          return {
            carePlans: s.carePlans.map((p) => (p.id === planId ? approved : p)),
            consultations: s.consultations.map((c) =>
              c.id === approved.consultationId
                ? { ...c, status: "approved" as const }
                : c,
            ),
            reminders,
          };
        });
        toast("Plan approved", {
          detail: "Reminders updated · Ask Veya can answer from this plan",
          tone: "ok",
          duration: 4000,
        });
      },

      rejectCarePlan: (planId, feedback) => {
        set((s) => ({
          carePlans: s.carePlans.map((p) =>
            p.id === planId
              ? { ...p, status: "rejected" as const, doctorFeedback: feedback }
              : p,
          ),
        }));
        toast("Plan sent back", {
          detail: feedback || "Needs correction before approval",
          tone: "warn",
        });
      },

      updateCarePlan: (planId, patch) => {
        set((s) => ({
          carePlans: s.carePlans.map((p) =>
            p.id === planId ? { ...p, ...patch, id: p.id } : p,
          ),
        }));
      },

      toggleReminder: (id) => {
        const before = get().reminders.find((r) => r.id === id);
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, done: !r.done } : r,
          ),
        }));
        if (before) {
          toast(before.done ? "Marked as not done" : "Reminder completed", {
            detail: before.title,
            tone: before.done ? "info" : "ok",
            duration: 2200,
          });
        }
      },

      addFamily: (input) => {
        const entry: FamilyAccess = {
          ...input,
          id: uid("fam"),
          grantedAt: new Date().toISOString(),
        };
        set((s) => ({ familyAccess: [entry, ...s.familyAccess] }));
        toast("Family access granted", {
          detail: `${entry.name} · ${entry.relation}`,
          tone: "ok",
        });
      },

      revokeFamily: (id) => {
        const person = get().familyAccess.find((f) => f.id === id);
        set((s) => ({
          familyAccess: s.familyAccess.filter((f) => f.id !== id),
        }));
        toast("Access revoked", {
          detail: person ? `${person.name} can no longer view the plan` : undefined,
          tone: "warn",
        });
      },

      askCarePlan: (question) => {
        const lang = get().user?.language ?? "en";
        return answerFromCarePlan(
          question,
          get().getApprovedCarePlan(),
          t(lang, "cantConfirm"),
        );
      },

      resetSession: () => {
        set({ ...initial, hydrated: true, screen: "landing" });
        toast("Session reset", {
          detail: "Back to landing — demo data cleared",
          tone: "info",
        });
      },

      getActiveConsultation: () => {
        const id = get().activeConsultationId;
        return get().consultations.find((c) => c.id === id) ?? null;
      },

      getActiveCarePlan: () => {
        const id = get().activeConsultationId;
        if (!id) return get().carePlans[0] ?? null;
        return get().carePlans.find((p) => p.consultationId === id) ?? null;
      },

      getApprovedCarePlan: () =>
        get().carePlans.find((p) => p.status === "approved") ?? null,
    }),
    {
      name: "veya-health-v3",
      partialize: (s) => ({
        onboardingComplete: s.onboardingComplete,
        user: s.user,
        screen: s.screen === "recording" ? "home" : s.screen,
        consultations: s.consultations,
        carePlans: s.carePlans,
        activeConsultationId: s.activeConsultationId,
        reminders: s.reminders,
        familyAccess: s.familyAccess,
        demoModePreferred: s.demoModePreferred,
      }),
      onRehydrateStorage: () => (state) => {
        state?.hydrateDone();
      },
    },
  ),
);
