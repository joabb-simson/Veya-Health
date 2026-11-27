"use client";

import { t } from "@/lib/i18n";
import { useVeyaStore } from "@/lib/store";
import { AskScreen } from "./screens/AskScreen";
import { CarePlanScreen } from "./screens/CarePlanScreen";
import { RemindersScreen } from "./screens/RemindersScreen";
import { Pill, SectionLabel } from "./ui";

/** Desktop companion pane (hidden on mobile via CSS). */
export function DesktopSidePanel() {
  const screen = useVeyaStore((s) => s.screen);
  const user = useVeyaStore((s) => s.user);
  const language = user?.language ?? "en";
  const approved = useVeyaStore((s) => s.getApprovedCarePlan());
  const pending = useVeyaStore((s) =>
    s.carePlans.find((p) => p.status === "awaiting_approval"),
  );
  const due = useVeyaStore((s) => s.reminders.filter((r) => !r.done).length);
  const onboarding = screen === "welcome" || screen === "role";

  /* Setup uses left SetupSidebar instead of this companion pane */
  if (onboarding || !user) return null;

  const showPlan = ["ask", "doctor", "consent", "recording", "family"].includes(
    screen,
  );
  const showReminders = screen === "careplan";

  return (
    <aside className="veya-desktop-panel">
      <div className="flex items-center justify-between gap-2">
        <div>
          <SectionLabel>Live panel</SectionLabel>
          <p className="font-extrabold tracking-[-0.02em]">
            {showPlan
              ? t(language, "carePlan")
              : showReminders
                ? t(language, "reminders")
                : t(language, "askVeya")}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {pending && <Pill tone="warn">Pending</Pill>}
          {approved && <Pill tone="ok">Approved</Pill>}
          <Pill tone="sand">{due} due</Pill>
        </div>
      </div>

      <div className="veya-desktop-panel-scroll">
        {showPlan ? (
          <CarePlanScreen />
        ) : showReminders ? (
          <RemindersScreen />
        ) : (
          <AskScreen />
        )}
      </div>
    </aside>
  );
}
