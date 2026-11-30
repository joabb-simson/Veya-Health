"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useVeyaStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Logo } from "./Logo";
import { ProfileAvatar } from "./ProfileAvatar";
import { Atmosphere, BottomNav, GhostButton } from "./ui";
import { DesktopSidebar } from "./DesktopSidebar";
import { SetupSidebar } from "./SetupSidebar";
import { LandingPage } from "./LandingPage";
import {
  IconAsk,
  IconBell,
  IconDoctor,
  IconFamily,
  IconHome,
  IconPlan,
} from "./icons";
import { ToastHost } from "./ToastHost";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { WelcomeScreen } from "./screens/WelcomeScreen";
import { RoleScreen } from "./screens/RoleScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ConsentScreen } from "./screens/ConsentScreen";
import { RecordingScreen } from "./screens/RecordingScreen";
import { ExtractionScreen } from "./screens/ExtractionScreen";
import { CarePlanScreen } from "./screens/CarePlanScreen";
import { AskScreen } from "./screens/AskScreen";
import { RemindersScreen } from "./screens/RemindersScreen";
import { FamilyScreen } from "./screens/FamilyScreen";
import { DoctorScreen } from "./screens/DoctorScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { cn } from "@/lib/cn";

function ScreenRouter({ screen }: { screen: string }) {
  return (
    <AnimatePresence mode="wait">
      <div key={screen}>
        {screen === "welcome" && <WelcomeScreen />}
        {screen === "role" && <RoleScreen />}
        {screen === "home" && <HomeScreen />}
        {screen === "consent" && <ConsentScreen />}
        {screen === "recording" && <RecordingScreen />}
        {screen === "extracting" && <ExtractionScreen />}
        {screen === "careplan" && <CarePlanScreen />}
        {screen === "ask" && <AskScreen />}
        {screen === "reminders" && <RemindersScreen />}
        {screen === "family" && <FamilyScreen />}
        {screen === "doctor" && <DoctorScreen />}
        {screen === "history" && <HistoryScreen />}
        {screen === "profile" && <ProfileScreen />}
      </div>
    </AnimatePresence>
  );
}

export function VeyaApp() {
  const hydrated = useVeyaStore((s) => s.hydrated);
  const screen = useVeyaStore((s) => s.screen);
  const user = useVeyaStore((s) => s.user);
  const setScreen = useVeyaStore((s) => s.setScreen);
  const startConsent = useVeyaStore((s) => s.startConsent);
  const language = user?.language ?? "en";

  useEffect(() => {
    const tmr = setTimeout(() => {
      if (!useVeyaStore.getState().hydrated) useVeyaStore.getState().hydrateDone();
    }, 50);
    return () => clearTimeout(tmr);
  }, []);

  if (!hydrated) {
    return (
      <>
        <Atmosphere />
        <div className="grid min-h-dvh place-items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="flex flex-col items-center text-center"
          >
            <Logo priority className="h-12 w-auto" />
            <div className="veya-wave mt-5">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </motion.div>
        </div>
      </>
    );
  }

  /* Full marketing site — no app chrome */
  if (screen === "landing") {
    return (
      <>
        <Atmosphere />
        <ToastHost />
        <LandingPage />
      </>
    );
  }

  if (screen === "onboarding") {
    return (
      <>
        <Atmosphere />
        <ToastHost />
        <OnboardingScreen />
      </>
    );
  }

  // Full-bleed extracting page (must not sit in the app sidebar grid)
  if (screen === "extracting") {
    return (
      <>
        <Atmosphere />
        <ToastHost />
        <ExtractionScreen />
      </>
    );
  }

  const onboarding = screen === "welcome" || screen === "role";
  const showAppChrome = !!user && !onboarding;

  return (
    <>
      <Atmosphere />
      <ToastHost />

      <div
        className={cn(
          "veya-frame",
          onboarding ? "veya-frame-onboarding" : "veya-frame-app",
        )}
      >
        {onboarding && <SetupSidebar />}
        {showAppChrome && <DesktopSidebar />}

        <main className="veya-shell">
          {user &&
            screen !== "welcome" &&
            screen !== "role" &&
            screen !== "home" && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-10 mb-3 flex items-center justify-between gap-2 lg:hidden"
            >
              <button
                type="button"
                className="flex items-center"
                aria-label="Veya home"
                onClick={() =>
                  setScreen(user.role === "doctor" ? "doctor" : "home")
                }
              >
                <Logo className="h-8 w-auto" />
              </button>
              <ProfileAvatar
                name={user.name}
                role={user.role}
                size="md"
                onClick={() => setScreen("profile")}
              />
            </motion.div>
          )}

          {showAppChrome && screen !== "home" && (
            <div className="mb-4 hidden items-center justify-between gap-3 border-b border-white/50 pb-4 lg:flex">
              <div>
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-veya-teal">
                  Veya workspace
                </p>
                <p className="text-sm font-semibold text-veya-muted">
                  {user?.role === "doctor"
                    ? "Review drafts, edit details, approve safely"
                    : "Use the sidebar to move between plan, ask, and reminders"}
                </p>
              </div>
              {user?.role !== "doctor" && (
                <GhostButton onClick={() => setScreen("ask")}>
                  {t(language, "askVeya")}
                </GhostButton>
              )}
            </div>
          )}

          <ScreenRouter screen={screen} />
        </main>
      </div>

      {showAppChrome && user?.role !== "doctor" && (
        <BottomNav
          active={screen}
          onSelect={(id) => setScreen(id as typeof screen)}
          centerAction={{
            label: "New consult",
            onClick: () => startConsent(),
            active: screen === "consent" || screen === "recording",
          }}
          items={[
            { id: "home", label: "Home", icon: (a) => <IconHome active={a} /> },
            { id: "careplan", label: "Plan", icon: (a) => <IconPlan active={a} /> },
            { id: "ask", label: "Ask", icon: (a) => <IconAsk active={a} /> },
            { id: "reminders", label: "Today", icon: (a) => <IconBell active={a} /> },
          ]}
        />
      )}

      {showAppChrome && user?.role === "doctor" && (
        <BottomNav
          active={screen === "doctor" ? "doctor" : screen}
          onSelect={(id) => setScreen(id as typeof screen)}
          items={[
            { id: "doctor", label: "Review", icon: (a) => <IconDoctor active={a} /> },
            { id: "careplan", label: "Plan", icon: (a) => <IconPlan active={a} /> },
            { id: "home", label: "Home", icon: (a) => <IconHome active={a} /> },
            {
              id: "profile",
              label: t(language, "profile"),
              icon: (a) => <IconFamily active={a} />,
            },
          ]}
        />
      )}
    </>
  );
}
