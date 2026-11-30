export type Language = "en" | "ta" | "hi";
export type Role = "patient" | "family" | "doctor";
export type SyncStatus = "local" | "syncing" | "synced" | "pending";
export type CarePlanStatus = "draft" | "awaiting_approval" | "approved" | "rejected";

export type Medicine = {
  id: string;
  name: string;
  strength?: string;
  dosage?: string;
  timing?: string;
  duration?: string;
  uncertain?: boolean;
};

export type CarePlan = {
  id: string;
  consultationId: string;
  status: CarePlanStatus;
  doctorNotes: string;
  medicines: Medicine[];
  tests: string[];
  lifestyle: string[];
  followUp?: string;
  createdAt: string;
  approvedAt?: string;
  doctorFeedback?: string;
};

export type TranscriptSegment = {
  id: string;
  speaker: "doctor" | "patient" | "unknown";
  text: string;
  uncertain?: boolean;
  timestamp: number;
};

export type Consultation = {
  id: string;
  language: Language;
  consentGiven: boolean;
  doctorConsentConfirmed: boolean;
  status: "idle" | "recording" | "paused" | "processing" | "ready" | "approved";
  mode: "live" | "demo";
  demoKey?: string;
  transcript: TranscriptSegment[];
  noiseWarning?: boolean;
  syncStatus: SyncStatus;
  createdAt: string;
};

export type Reminder = {
  id: string;
  type: "medicine" | "test" | "appointment";
  title: string;
  detail: string;
  timeLabel: string;
  done: boolean;
  carePlanId: string;
};

export type FamilyAccess = {
  id: string;
  name: string;
  relation: string;
  canViewPlan: boolean;
  canManageReminders: boolean;
  grantedAt: string;
};

export type AppUser = {
  id: string;
  name: string;
  role: Role;
  language: Language;
};

export type AppState = {
  hydrated: boolean;
  onboardingComplete: boolean;
  user: AppUser | null;
  screen:
    | "landing"
    | "onboarding"
    | "welcome"
    | "role"
    | "home"
    | "consent"
    | "recording"
    | "extracting"
    | "careplan"
    | "ask"
    | "reminders"
    | "family"
    | "doctor"
    | "history"
    | "profile";
  consultations: Consultation[];
  carePlans: CarePlan[];
  activeConsultationId: string | null;
  reminders: Reminder[];
  familyAccess: FamilyAccess[];
  demoModePreferred: boolean;
};
