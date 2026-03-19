import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MoodEntry, MoodAnalytics } from "./mental-types";

interface MoodState {
  moodEntries: MoodEntry[];
  addMoodEntry: (entry: MoodEntry) => void;
  getAnalytics: () => MoodAnalytics;
  clearEntries: () => void;
}

export const useMoodStore = create<MoodState>()(
  persist(
    (set, get) => ({
      moodEntries: [],
      addMoodEntry: (entry) =>
        set((state) => ({
          moodEntries: [...state.moodEntries, entry].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          ),
        })),
      getAnalytics: () => {
        const entries = get().moodEntries;
        if (!entries.length) {
          return {
            averageMood: 0,
            moodTrend: "stable",
            streakDays: 0,
            bestDay: { date: "", mood: 0 },
            tagFrequencies: [],
          };
        }

        const averageMood =
          entries.reduce((sum, entry) => sum + entry.mood, 0) / entries.length;

        const tagCounts: { [key: string]: number } = {};
        let totalTags = 0;
        entries.forEach((entry) => {
          entry.tags.forEach((tag) => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            totalTags++;
          });
        });

        const tagFrequencies = Object.entries(tagCounts)
          .map(([tag, count]) => ({
            tag,
            percentage: Math.round((count / totalTags) * 100),
          }))
          .sort((a, b) => b.percentage - a.percentage)
          .slice(0, 5);

        return {
          averageMood: Math.round(averageMood * 10) / 10,
          moodTrend: averageMood > 3 ? "improving" : averageMood < 3 ? "declining" : "stable",
          streakDays: entries.length,
          bestDay: entries.reduce(
            (best, entry) => {
              const mood = entry.mood;
              return mood > best.mood
                ? { date: entry.date, mood }
                : best;
            },
            { date: "", mood: 0 }
          ),
          tagFrequencies,
        };
      },
      clearEntries: () => set({ moodEntries: [] }),
    }),
    {
      name: "mood-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);