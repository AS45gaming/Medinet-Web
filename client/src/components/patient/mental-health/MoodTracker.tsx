import React, { useState } from "react";
import { Button } from "../../../ui/button";
import { Textarea } from "../../../ui/textarea";
import { Label } from "@radix-ui/react-label";
import { Slider } from "@radix-ui/react-slider";
import { useToast } from "../../../hooks/use-toast";
import { Brain, Save, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMoodStore } from "./mental-mood-store";
import { MoodEntry, moodEmojis, moodTags } from "./mental-types";
import { useTheme } from "./Mood-themeContext";

export default function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const { addMoodEntry } = useMoodStore();
  const { theme, toggleTheme } = useTheme();

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    const selectedMoodData = moodEmojis.find((m) => m.value === selectedMood);
    if (!selectedMoodData) return;

    const newEntry: MoodEntry = {
      id: crypto.randomUUID(),
      mood: selectedMood,
      tags: selectedTags,
      notes,
      date: new Date().toISOString(), // Automatically use current date
      emoji: selectedMoodData.emoji,
      label: selectedMoodData.label,
      energyLevel: Math.floor(Math.random() * 5) + 1,
    };

    addMoodEntry(newEntry);
    toast({
      title: "Mood Saved!",
      description: `Logged ${selectedMoodData.label} mood for ${new Date().toLocaleDateString()}.`,
      duration: 3000,
    });

    // Reset form
    setSelectedMood(3);
    setSelectedTags([]);
    setNotes("");
  };

  const selectedMoodData = moodEmojis.find((m) => m.value === selectedMood);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="p-6 max-w-3xl mx-auto space-y-8"
    >
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold flex items-center gap-3">
            <Brain className="h-10 w-10 text-blue-500 animate-pulse" />
            Mood Tracker
          </h1>
          <p className="text-gray-600 text-lg">Capture your daily emotional journey</p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          className="border-gray-300"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      <motion.div
        className="space-y-6"
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="card p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-2">How are you feeling today?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Express your current emotional state</p>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-base font-medium">Select your mood</Label>
              <motion.div className="flex justify-between items-center gap-4" layout>
                <AnimatePresence>
                  {moodEmojis.map((mood) => (
                    <motion.button
                      key={mood.value}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedMood(mood.value)}
                      className={`flex flex-col items-center p-3 rounded-xl transition-all duration-300 flex-1 ${
                        selectedMood === mood.value
                          ? "bg-blue-100 dark:bg-blue-900/30 shadow-md ring-2 ring-blue-500"
                          : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                      }`}
                    >
                      <span className="text-4xl mb-2">{mood.emoji}</span>
                      <span className="text-sm font-medium">{mood.label}</span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>

            <motion.div
              key={selectedMood}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
            >
              <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                {selectedMoodData?.label} ({selectedMood}/5)
              </p>
            </motion.div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label className="text-base font-medium">Mood Intensity</Label>
                <span className="text-blue-600 dark:text-blue-400 font-medium">{selectedMood}/5</span>
              </div>
              <Slider
                value={[selectedMood]}
                onValueChange={(value) => setSelectedMood(value[0])}
                max={5}
                min={1}
                step={1}
                className="slider"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
                <span>Very Low</span>
                <span>Neutral</span>
                <span>Very High</span>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">What's influencing your mood?</Label>
              <motion.div
                className="flex flex-wrap gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {moodTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedTags.includes(tag)
                        ? "bg-blue-500 text-white shadow-sm"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </motion.div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="notes" className="text-base font-medium">Journal your thoughts</Label>
              <Textarea
                id="notes"
                placeholder="Share what's influencing your mood today..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            <motion.div 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <Button 
                onClick={handleSave} 
                className="w-full py-3 text-lg bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                size="lg"
              >
                <Save className="h-5 w-5 mr-3" />
                Log My Mood
              </Button>
            </motion.div>
            
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              Your mood will be saved with today's date: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}