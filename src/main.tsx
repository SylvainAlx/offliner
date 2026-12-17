import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// First: every module below may format text in the chosen language.
import "./i18n";
import LanguageBoundary from "./i18n/LanguageBoundary";
import "./styles/index.css";
import App from "./App.tsx";
import ErrorBoundary from "./components/ErrorBoundary";
import { useUser } from "./stores/userStore";
import { setupServiceWorker } from "./services/serviceWorker";
import { setupInstallTracking } from "./stores/installStore";
import { setupTheme } from "./stores/themeStore";
import { setupAnalytics } from "./services/analytics";

async function bootstrap() {
  // First, so that even the loading and error screens use the right theme.
  setupTheme();
  setupServiceWorker();
  // Before any await: the install prompt event can fire very early.
  setupInstallTracking();
  setupAnalytics();
  const root = createRoot(document.getElementById("root")!);

  try {
    await useUser.getState().hydrate();
  } catch (error) {
    console.error("Unable to load Offliner data:", error);
    // Do not start the app with an empty profile: its first save would
    // overwrite the data that could not be read.
    root.render(<ErrorBoundary initialError={error} />);
    return;
  }

  root.render(
    <StrictMode>
      <ErrorBoundary>
        <LanguageBoundary>
          <App />
        </LanguageBoundary>
      </ErrorBoundary>
    </StrictMode>,
  );
}

void bootstrap();
