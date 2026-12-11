import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  addProject,
  addTask,
  addTx,
  applyPlacement,
  beginCampaign,
  claimQuest,
  creditSkipped,
  fitQuests,
  freshState,
  noteFocus,
  noteShare,
  removeProject,
  removeTx,
  rename,
  sealDay,
  startCampaign,
  toggleHabit,
  toggleStep,
  toggleTask,
  type MoneyTx,
  type NexusData,
  type Placement,
} from "@/game/engine";
import { campaignStorage } from "@/stores/cloud-storage";

export const CAMPAIGN_STORAGE_KEY = "nexus-campaign-v1";

type Actions = {
  start: () => void;
  begin: (fromDay: number, placement: Placement) => void;
  apply: (fromDay: number, placement: Placement) => void;
  toggleStep: (id: string, index: number) => void;
  claim: (id: string) => void;
  seal: () => void;
  setName: (name: string) => void;
  markFocus: () => void;
  markShare: () => void;
  addProject: (project: { title: string; link: string; status: string; deadline: string; note: string }) => void;
  removeProject: (id: string) => void;
  addTx: (tx: Omit<MoneyTx, "id">) => void;
  removeTx: (id: string) => void;
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  addHabit: (title: string) => void;
  toggleHabit: (id: string) => void;
  setReminder: (on: boolean) => void;
  markNotified: (date: string) => void;
  reset: () => void;
};

export const useNexus = create<NexusData & Actions>()(
  persist(
    (set) => ({
      ...freshState(),
      start: () => set((state) => startCampaign(state)),
      begin: (fromDay, placement) => set((state) => beginCampaign(state, fromDay, placement)),
      apply: (fromDay, placement) => set((state) => applyPlacement(state, fromDay, placement)),
      toggleStep: (id, index) => set((state) => toggleStep(state, id, index)),
      claim: (id) => set((state) => claimQuest(state, id)),
      seal: () => set((state) => sealDay(state)),
      setName: (name) => set((state) => rename(state, name)),
      markFocus: () => set((state) => noteFocus(state)),
      markShare: () => set((state) => noteShare(state)),
      addProject: (project) => set((state) => addProject(state, { ...project, id: crypto.randomUUID() })),
      removeProject: (id) => set((state) => removeProject(state, id)),
      addTx: (tx) => set((state) => addTx(state, { ...tx, id: crypto.randomUUID() })),
      removeTx: (id) => set((state) => removeTx(state, id)),
      addTask: (title) => set((state) => addTask(state, title)),
      toggleTask: (id) => set((state) => toggleTask(state, id)),
      addHabit: (title) =>
        set((state) => {
          const clean = title.trim();
          if (!clean) return state;
          return { ...state, habits: [...state.habits, { id: crypto.randomUUID(), title: clean, dates: [] }] };
        }),
      toggleHabit: (id) => set((state) => toggleHabit(state, id)),
      setReminder: (on) => set({ reminder: on }),
      markNotified: (date) => set({ lastNotifyDate: date }),
      reset: () => {
        if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("nexus-focus-end");
        set(freshState());
      },
    }),
    {
      name: CAMPAIGN_STORAGE_KEY,
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") throw new Error("no browser storage on the server");
        return campaignStorage;
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<NexusData>;
        const next = {
          ...current,
          ...saved,
          quests: fitQuests(saved.quests),
          skippedDays: saved.skippedDays ?? [],
          projects: saved.projects ?? [],
          focusRuns: saved.focusRuns ?? 0,
          shares: saved.shares ?? 0,
          skipXpGranted: saved.skipXpGranted ?? 0,
          placement: saved.placement ?? null,
          habits: saved.habits && saved.habits.length > 0 ? saved.habits : current.habits,
        };
        return { ...next, ...creditSkipped(next) };
      },
    },
  ),
);

export function useCampaignReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const done = () => setReady(true);
    if (useNexus.persist.hasHydrated()) done();
    return useNexus.persist.onFinishHydration(done);
  }, []);
  return ready;
}
