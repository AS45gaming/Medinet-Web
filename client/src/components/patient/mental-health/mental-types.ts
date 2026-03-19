export interface MoodEntry {
  id: string;
  mood: number;
  tags: string[];
  notes: string;
  date: string;
  emoji: string;
  label: string;
  energyLevel: number;
}

export interface MoodEmoji {
  emoji: string;
  label: string;
  value: number;
}

export interface MoodAnalytics {
  averageMood: number;
  moodTrend: MoodTrend;
  streakDays: number;
  bestDay: { date: string; mood: number };
  tagFrequencies: TagFrequency[];
}

export const moodEmojis: MoodEmoji[] = [
  { emoji: "😢", label: "Very Sad", value: 1 },
  { emoji: "😔", label: "Sad", value: 2 },
  { emoji: "😐", label: "Neutral", value: 3 },
  { emoji: "😊", label: "Happy", value: 4 },
  { emoji: "😄", label: "Very Happy", value: 5 },
];

export const moodTags = [
  "Anxious", "Calm", "Energetic", "Tired", "Focused", "Distracted",
  "Motivated", "Overwhelmed", "Peaceful", "Stressed", "Grateful", "Lonely",
  "Creative", "Restless", "Optimistic", "Frustrated",
];

export type MoodTrend = "improving" | "declining" | "stable";

export interface TagFrequency {
  tag: string;
  percentage: number;
}