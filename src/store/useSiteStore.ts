"use client";

import { create } from "zustand";
import type { ProjectCategory, ProjectItem } from "@/data/profile";

const STORAGE_KEY = "whaleray_signal_count_v1";

interface SiteState {
  motionEnabled: boolean;
  activeCategory: ProjectCategory;
  selectedProject: ProjectItem | null;
  sonarCount: number;
  sonarHydrated: boolean;
  toggleMotion: () => void;
  setActiveCategory: (cat: ProjectCategory) => void;
  setSelectedProject: (project: ProjectItem | null) => void;
  hydrateSonar: () => void;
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

  toggleMotion: () => set((s) => ({ motionEnabled: !s.motionEnabled })),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSelectedProject: (selectedProject) => set({ selectedProject }),

  hydrateSonar: () => {
    if (get().sonarHydrated) return;
    const local = readLocalCount();
    set({ sonarCount: local ?? 0, sonarHydrated: true });
  },

  incrementSonar: () => {
    const next = get().sonarCount + 1;
    writeLocalCount(next);
    set({ sonarCount: next });
  },
}));
