import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_SECTION,
  sectionFromHash,
  sectionToHash,
  type AppSection,
} from "../utils/sectionRoute";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const getHash = () => window.location.hash;
const getServerHash = () => "";

/**
 * The open tab, kept in the address of the page. Opening a tab adds an entry
 * to the browser history, so "back" returns to the tab before; an address that
 * names no tab opens the planet.
 */
export function useSectionRoute(): [AppSection, (section: AppSection) => void] {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const section = sectionFromHash(hash) ?? DEFAULT_SECTION;

  const openSection = useCallback((next: AppSection) => {
    // Same tab: no new history entry.
    const current = sectionFromHash(window.location.hash) ?? DEFAULT_SECTION;
    if (current === next) return;
    window.location.hash = sectionToHash(next);
  }, []);

  return [section, openSection];
}
