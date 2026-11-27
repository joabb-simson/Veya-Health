import type {
  CarePlan,
  Consultation,
  FamilyAccess,
  Reminder,
} from "./types";

const now = Date.now();
const day = 86400000;

export function createSeedData() {
  const consultApproved: Consultation = {
    id: "consult_seed_approved",
    language: "en",
    consentGiven: true,
    doctorConsentConfirmed: true,
    status: "approved",
    mode: "demo",
    demoKey: "en-fever",
    syncStatus: "synced",
    createdAt: new Date(now - 2 * day).toISOString(),
    transcript: [
      {
        id: "seg_a1",
        speaker: "doctor",
        text: "Viral fever for two days. Take Paracetamol 500 mg twice a day after food for five days.",
        timestamp: now - 2 * day,
      },
      {
        id: "seg_a2",
        speaker: "doctor",
        text: "Drink warm fluids and rest. CBC if fever continues after three days. Follow-up in five days.",
        timestamp: now - 2 * day + 8000,
      },
      {
        id: "seg_a3",
        speaker: "patient",
        text: "Thank you doctor.",
        timestamp: now - 2 * day + 14000,
      },
    ],
  };

  const consultPending: Consultation = {
    id: "consult_seed_pending",
    language: "en",
    consentGiven: true,
    doctorConsentConfirmed: true,
    status: "ready",
    mode: "demo",
    demoKey: "ta-en-diabetes",
    syncStatus: "local",
    createdAt: new Date(now - 3 * 3600000).toISOString(),
    transcript: [
      {
        id: "seg_p1",
        speaker: "doctor",
        text: "Sugar levels slightly high. Metformin 500 mg morning and night after food for one month.",
        timestamp: now - 3 * 3600000,
      },
      {
        id: "seg_p2",
        speaker: "doctor",
        text: "Fasting sugar and HbA1c next week. Reduce oil and sweets. Walk 20 minutes daily.",
        timestamp: now - 3 * 3600000 + 9000,
      },
    ],
  };

  const planApproved: CarePlan = {
    id: "plan_seed_approved",
    consultationId: consultApproved.id,
    status: "approved",
    doctorNotes:
      "Likely viral fever with body pain for two days. Supportive care advised.",
    medicines: [
      {
        id: "med_seed_1",
        name: "Paracetamol",
        strength: "500 mg",
        dosage: "twice a day",
        timing: "after food",
        duration: "5 days",
      },
      {
        id: "med_seed_2",
        name: "ORS",
        dosage: "as needed",
        timing: "if dehydrated",
        duration: "while symptoms persist",
      },
    ],
    tests: ["CBC blood test if fever continues after 3 days"],
    lifestyle: ["Drink warm fluids", "Rest well"],
    followUp: "Follow-up in 5 days",
    createdAt: consultApproved.createdAt,
    approvedAt: new Date(now - 2 * day + 3600000).toISOString(),
  };

  const planPending: CarePlan = {
    id: "plan_seed_pending",
    consultationId: consultPending.id,
    status: "awaiting_approval",
    doctorNotes:
      "Blood sugar slightly elevated. Continue diabetes medicines and lifestyle changes.",
    medicines: [
      {
        id: "med_seed_3",
        name: "Metformin",
        strength: "500 mg",
        dosage: "morning and night",
        timing: "after food",
        duration: "1 month",
        uncertain: false,
      },
    ],
    tests: ["Fasting sugar next week", "HbA1c next week"],
    lifestyle: ["Reduce oil and sweets", "Walk 20 minutes daily"],
    followUp: "Follow-up on the 15th next month",
    createdAt: consultPending.createdAt,
  };

  const reminders: Reminder[] = [
    {
      id: "rem_seed_1",
      type: "medicine",
      title: "Paracetamol 500 mg",
      detail: "Twice a day · after food · 5 days",
      timeLabel: "8:00 AM",
      done: true,
      carePlanId: planApproved.id,
    },
    {
      id: "rem_seed_2",
      type: "medicine",
      title: "Paracetamol 500 mg",
      detail: "Evening dose · after food",
      timeLabel: "8:00 PM",
      done: false,
      carePlanId: planApproved.id,
    },
    {
      id: "rem_seed_3",
      type: "medicine",
      title: "ORS",
      detail: "If dehydrated",
      timeLabel: "As needed",
      done: false,
      carePlanId: planApproved.id,
    },
    {
      id: "rem_seed_4",
      type: "test",
      title: "CBC blood test",
      detail: "If fever continues after 3 days",
      timeLabel: "Tomorrow",
      done: false,
      carePlanId: planApproved.id,
    },
    {
      id: "rem_seed_5",
      type: "appointment",
      title: "Follow-up visit",
      detail: "Dr. Meera · City Clinic",
      timeLabel: "In 3 days · 11:30 AM",
      done: false,
      carePlanId: planApproved.id,
    },
  ];

  const familyAccess: FamilyAccess[] = [
    {
      id: "fam_seed_1",
      name: "Priya Sharma",
      relation: "Daughter",
      canViewPlan: true,
      canManageReminders: true,
      grantedAt: new Date(now - day).toISOString(),
    },
    {
      id: "fam_seed_2",
      name: "Arjun Sharma",
      relation: "Son",
      canViewPlan: true,
      canManageReminders: false,
      grantedAt: new Date(now - 5 * day).toISOString(),
    },
  ];

  return {
    consultations: [consultPending, consultApproved],
    carePlans: [planPending, planApproved],
    activeConsultationId: consultApproved.id,
    reminders,
    familyAccess,
  };
}

export const doctorQueueMeta = [
  {
    planId: "plan_seed_pending",
    patient: "Lakshmi R.",
    age: 68,
    clinic: "City Clinic · Chennai",
    wait: "12 min ago",
    risk: "Needs review",
  },
  {
    planId: "plan_seed_approved",
    patient: "Ramesh K.",
    age: 72,
    clinic: "City Clinic · Chennai",
    wait: "2 days ago",
    risk: "Approved",
  },
];

export const homeInsights = [
  { label: "Medicines today", value: "2 left", tone: "teal" as const },
  { label: "Next visit", value: "3 days", tone: "sand" as const },
  { label: "Care status", value: "On track", tone: "ok" as const },
];

export const quickActions = [
  { id: "consent", label: "New consult", hint: "Record visit" },
  { id: "ask", label: "Ask Veya", hint: "Voice answers" },
  { id: "reminders", label: "Reminders", hint: "Today’s list" },
  { id: "family", label: "Family", hint: "Share access" },
] as const;
