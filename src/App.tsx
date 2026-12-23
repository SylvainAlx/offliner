import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useOnlineStatus } from "./stores/onlineStatusStore";
import HomePage from "./components/HomePage";
import LoadingLogo from "./components/ui/LoadingLogo";
import Header from "./components/layouts/Header";
import Footer from "./components/layouts/Footer";
import Profile from "./components/Profile";
import ThemeSettings from "./components/ThemeSettings";
import LanguageSettings from "./components/LanguageSettings";
import Tracking from "./components/Tracking";
import Status from "./components/Status";
import Planet from "./components/Planet";
import SystemLocked from "./components/system/SystemLocked";
import BuildingLocked from "./components/BuildingLocked";
import { useUser } from "./stores/userStore";
import DataBackup from "./components/DataBackup";
import Sidebar from "./components/layouts/Sidebar";
import { useSectionRoute } from "./hooks/useSectionRoute";
import { trackSection } from "./services/analytics";
import AnalyticsSettings from "./components/AnalyticsSettings";
import InstallGuide from "./components/install/InstallGuide";
import InstallBanner from "./components/install/InstallBanner";
import BackupReminder from "./components/BackupReminder";
import { useBackup } from "./stores/backupStore";
import UnobservedGapPrompt from "./components/UnobservedGapPrompt";
import { useInstall } from "./stores/installStore";
import WhatsNewModal from "./components/WhatsNewModal";
import AbsenceReportModal from "./components/AbsenceReportModal";
import {
  hasDismissedWelcome,
  rememberWelcomeDismissed,
} from "./services/welcome";
import { useTranslation } from "react-i18next";

// Screens opened on demand: kept out of the initial bundle. They are still
// precached by the service worker, so they work offline.
const Empire = lazy(() => import("./components/Empire"));
const NationSection = lazy(() => import("./components/nation/NationSection"));
const Help = lazy(() => import("./components/Help"));
const Inhabitants = lazy(() => import("./components/inhabitants/Inhabitants"));
const StarSystemView = lazy(() => import("./components/system/StarSystemView"));
const RadarSection = lazy(() => import("./components/radar/RadarSection"));
const Achievements = lazy(() => import("./components/Achievements"));
const Support = lazy(() => import("./components/Support"));

function AppContent() {
  const { t } = useTranslation("layout");
  const isOnline = useOnlineStatus((state) => state.isOnline);
  // The open tab lives in the address, so that "back" returns to the last one.
  const [activeSection, setActiveSection] = useSectionRoute();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isSystemUnlocked = useUser((state) => state.user.isSystemUnlocked);
  const isRadarBuilt = useUser((state) => state.user.isRadarBuilt);
  // Forms of the planet screen start again from the planet shown.
  const activeColonyId = useUser((state) => state.user.activeColonyId);

  const hasBuilt = useUser((state) =>
    state.user.colonies.some((colony) => colony.planet.usedFields > 0),
  );

  useEffect(() => useOnlineStatus.getState().initialize(), []);

  // The backup reminder leads to the export block, low on the account tab.
  const dataBackupRef = useRef<HTMLDivElement>(null);
  const isBackupRequested = useRef(false);
  useEffect(() => {
    if (activeSection !== "account" || !isBackupRequested.current) return;
    isBackupRequested.current = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dataBackupRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [activeSection]);

  // Anonymous audience measurement: which tab is opened, nothing else.
  useEffect(() => trackSection(activeSection), [activeSection]);

  // A game under way is worth keeping: ask the browser not to evict it.
  useEffect(() => {
    if (hasBuilt) void useBackup.getState().requestProtection();
  }, [hasBuilt]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const renderSection = () => {
    switch (activeSection) {
      case "planet":
        return (
          <Planet
            key={activeColonyId}
            onOpenInhabitants={() => setActiveSection("inhabitants")}
          />
        );
      case "empire":
        return (
          <Empire
            onOpenPlanet={(colonyId) => {
              useUser.getState().setActiveColony(colonyId);
              setActiveSection("planet");
            }}
          />
        );
      case "nation":
        return <NationSection onGoToPlanet={() => setActiveSection("planet")} />;
      case "inhabitants":
        return <Inhabitants />;
      case "system":
        return isSystemUnlocked ? (
          <StarSystemView
            onOpenPlanet={(colonyId) => {
              useUser.getState().setActiveColony(colonyId);
              setActiveSection("planet");
            }}
          />
        ) : (
          <SystemLocked onGoToPlanet={() => setActiveSection("planet")} />
        );
      case "radar":
        return isRadarBuilt ? (
          <RadarSection />
        ) : (
          <BuildingLocked
            type="radar"
            title={t("sections.radar.label")}
            subtitle={t("radarLocked.subtitle")}
            purpose={t("radarLocked.purpose")}
            onGoToPlanet={() => setActiveSection("planet")}
          />
        );
      case "help":
        return <Help />;
      case "support":
        return <Support />;
      case "account":
      default:
        return (
          <>
            <Profile />
            <LanguageSettings />
            <ThemeSettings />
            <Status />
            <Tracking />
            <div ref={dataBackupRef}>
              <DataBackup />
            </div>
            <AnalyticsSettings />
          </>
        );
      case "achievements":
        return <Achievements />;
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-[background-color] duration-400 ease-[ease] p-0 m-0 ${
        isOnline
          ? "bg-[linear-gradient(180deg,var(--accent-bg)_0%,var(--page-bg)_40%)]"
          : "bg-[linear-gradient(180deg,var(--green-bg)_0%,var(--page-bg)_40%)]"
      }`}
    >
      <Header isMenuOpen={isMenuOpen} onMenuOpen={() => setIsMenuOpen(true)} />
      <InstallBanner />
      <BackupReminder
        onOpenAccount={
          activeSection === "account"
            ? undefined
            : () => {
                isBackupRequested.current = true;
                setActiveSection("account");
              }
        }
      />
      <div className="flex items-start gap-5 w-[min(calc(100%-32px),1080px)] mx-auto flex-1 max-md:block max-md:w-full">
        <Sidebar
          activeSection={activeSection}
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          onSelect={setActiveSection}
        />
        <main className="flex-[1_1_720px] flex flex-col gap-5 min-w-0 max-w-180 pb-6 w-full max-md:max-w-140 max-md:px-4 max-md:mx-auto">
          <Suspense
            fallback={
              <div className="loading-screen">
                <LoadingLogo delayed />
              </div>
            }
          >
            {renderSection()}
          </Suspense>
        </main>
      </div>
      <Footer
        onOpenSupport={() => {
          setActiveSection("support");
          window.scrollTo({ top: 0 });
        }}
      />
      <UnobservedGapPrompt />
      <AbsenceReportModal />
      <WhatsNewModal />
    </div>
  );
}

const INSTALL_GUIDE_SEEN_KEY = "offliner:install-guide-seen";

type Stage = "welcome" | "install" | "app";

function App() {
  const isStandalone = useInstall((state) => state.isStandalone);
  const [stage, setStage] = useState<Stage>(() => {
    if (!hasDismissedWelcome()) return "welcome";
    if (!sessionStorage.getItem(INSTALL_GUIDE_SEEN_KEY)) return "install";
    return "app";
  });

  // The welcome page shows until the player presses "Jouer" once. In a
  // browser tab, every new session goes through the install guide; once
  // installed, the app opens directly.
  if (stage === "welcome") {
    return (
      <HomePage
        onPlay={() => {
          rememberWelcomeDismissed();
          setStage("install");
        }}
      />
    );
  }

  if (stage === "install" && !isStandalone) {
    return (
      <InstallGuide
        onContinue={() => {
          sessionStorage.setItem(INSTALL_GUIDE_SEEN_KEY, "1");
          setStage("app");
        }}
      />
    );
  }

  return <AppContent />;
}

export default App;
