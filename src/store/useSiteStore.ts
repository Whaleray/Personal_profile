"use client";

import { create } from "zustand";
import type { ProjectCategory, ProjectItem } from "@/data/profile";

const STORAGE_KEY = "whaleray_signal_count_v1";
const SIGNAL_API = (process.env.NEXT_PUBLIC_SIGNAL_API ?? "").replace(/\/+$/, "");

interface SiteState {
  motionEnabled: boolean;
  activeCategory: ProjectCategory;
  selectedProject: ProjectItem | null;
  sonarCount: number;
  sonarHydrated: boolean;
  sonarRemote: boolean;
  toggleMotion: () => void;
  setActiveCategory: (cat: ProjectCategory) => void;
  setSelectedProject: (project: ProjectItem | null) => void;
  hydrateSonar: () => Promise<void>;
  incrementSonar: () => void;
}

function readLocalCount(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function writeLocalCount(val: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(val));
  } catch {
    // ignore storage quota/privacy errors
  }
}

export const useSiteStore = create<SiteState>((set, get) => ({
  motionEnabled: true,
  activeCategory: "All",
  selectedProject: null,
  sonarCount: 0,
  sonarHydrated: false,
  sonarRemote: Boolean(SIGNAL_API),

  toggleMotion: () => set((s) => ({ motionEnabled: !s.motionEnabled })),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSelectedProject: (selectedProject) => set({ selectedProject }),

  hydrateSonar: async () => {
    if (get().sonarHydrated) return;
    const local = readLocalCount();
    set({ sonarCount: local ?? 0, sonarHydrated: true });

    if (!SIGNAL_API) return;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(`${SIGNAL_API}/`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === "number" && data.count >= 0) {
          const merged = Math.max(get().sonarCount, data.count);
          writeLocalCount(merged);
          set({ sonarCount: merged, sonarRemote: true });
        }
      }
    } catch {
      // offline or unreachable: keep localStorage value
    }
  },

  incrementSonar: () => {
    const next = get().sonarCount + 1;
    writeLocalCount(next);
    set({ sonarCount: next });

    if (!SIGNAL_API) return;
    void (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(`${SIGNAL_API}/hit`, {
          method: "POST",
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = (await res.json()) as { count?: number };
          if (typeof data.count === "number" && data.count >= get().sonarCount) {
            writeLocalCount(data.count);
            set({ sonarCount: data.count, sonarRemote: true });
          }
        }
      } catch {
        // ignore network failure; local count already saved
      }
    })();
  },
}));
