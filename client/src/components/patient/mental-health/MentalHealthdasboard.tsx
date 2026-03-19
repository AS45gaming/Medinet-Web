import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Brain, 
  Users, 
  Calendar, 
  FileText, 
  BookOpen, 
  Mic, 
  Home, 
  Heart,
  Moon,
  TrendingUp,
  Activity,
  Smile,
  ChevronRight,
  Sparkles,
  Menu,
  X,
  Zap,
  Target,
  Shield,
  Leaf,
  BarChart3,
  History,
  Lightbulb,
  TrendingDown,
  Clock,
  Calendar as CalendarIcon,
  Star,
  Award,
  TargetIcon,
  Frown,
  Meh,
  Laugh,
  CheckCircle,
  RotateCcw,
  Play,
  MessageCircle,
  Sun,
  ArrowLeft,
  Activity as ActivityIcon
} from "lucide-react";
import { Layout } from "../pages/Layout";
import { Card, CardHeader, CardTitle, CardContent } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Progress } from "@radix-ui/react-progress";
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useToast } from "../../../hooks/use-toast";
import { format, parseISO, differenceInDays } from "date-fns";

// Enhanced interfaces
interface MenuItem {
  title: string;
  url: string;
  icon: React.ComponentType<any>;
  component: React.FC<any>;
  description: string;
  badge?: string;
}

interface TherapyTool {
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  gradient: string;
  duration: string;
  intensity: 'Low' | 'Medium' | 'High';
}

interface MoodEntry {
  id: string;
  mood: number;
  emoji: string;
  label: string;
  timestamp: Date;
  notes?: string;
  tags: string[];
  energyLevel: number;
  stressLevel: number;
  date: string;
}

interface MoodStat {
  label: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
  trend?: number;
  description: string;
}

// Mood Store (Zustand implementation)
import { create } from 'zustand';

interface MoodStore {
  moodEntries: MoodEntry[];
  addMoodEntry: (entry: Omit<MoodEntry, 'id'>) => void;
  updateMoodEntry: (id: string, updates: Partial<MoodEntry>) => void;
  deleteMoodEntry: (id: string) => void;
}

export const useMoodStore = create<MoodStore>((set) => ({
  moodEntries: [],
  addMoodEntry: (entry) => 
    set((state) => ({
      moodEntries: [...state.moodEntries, { ...entry, id: Date.now().toString() }]
    })),
  updateMoodEntry: (id, updates) =>
    set((state) => ({
      moodEntries: state.moodEntries.map(entry =>
        entry.id === id ? { ...entry, ...updates } : entry
      )
    })),
  deleteMoodEntry: (id) =>
    set((state) => ({
      moodEntries: state.moodEntries.filter(entry => entry.id !== id)
    }))
}));

// Mood types and emojis
export const moodEmojis = [
  { value: 1, emoji: '😢', label: 'Very Sad' },
  { value: 2, emoji: '😔', label: 'Sad' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '😊', label: 'Happy' },
  { value: 5, emoji: '😄', label: 'Very Happy' },
];

// Theme Context
const ThemeContext = React.createContext({
  theme: 'light',
  toggleTheme: () => {},
});

export const useTheme = () => React.useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Animation variants
const fadeIn: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};

const staggerChildren: Variants = {
  hidden: { opacity: 1 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const overlayFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } }
};

const slideIn: Variants = {
  hidden: { x: -30, opacity: 0 },
  visible: { 
    x: 0, 
    opacity: 1, 
    transition: { 
      type: 'spring', 
      stiffness: 300, 
      damping: 30,
      duration: 0.5
    } 
  },
  exit: { x: -30, opacity: 0, transition: { duration: 0.3 } }
};

const scaleIn: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1, 
    transition: { 
      type: 'spring', 
      stiffness: 400, 
      damping: 25
    } 
  }
};

const pulseAnimation = { 
  scale: [1, 1.03, 1], 
  transition: { 
    duration: 3, 
    repeat: Infinity,
    ease: "easeInOut"
  } 
};

// Enhanced Therapy Tools
const enhancedTherapyTools: TherapyTool[] = [
  {
    name: 'Mindfulness Meditation',
    description: 'Guided sessions to cultivate presence and reduce stress through focused awareness.',
    icon: Heart,
    color: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    gradient: 'bg-gradient-to-r from-indigo-400 to-purple-500',
    duration: '10-20 min',
    intensity: 'Low'
  },
  {
    name: 'Journaling Prompts',
    description: 'Curated writing exercises to explore thoughts and emotions with clarity.',
    icon: FileText,
    color: 'bg-gradient-to-br from-emerald-500 to-green-600',
    gradient: 'bg-gradient-to-r from-emerald-400 to-green-500',
    duration: '5-15 min',
    intensity: 'Medium'
  },
  {
    name: 'Breathing Exercises',
    description: 'Techniques to regulate your nervous system and find calm in moments of stress.',
    icon: Activity,
    color: 'bg-gradient-to-br from-amber-500 to-orange-600',
    gradient: 'bg-gradient-to-r from-amber-400 to-orange-500',
    duration: '3-10 min',
    intensity: 'Low'
  },
  {
    name: 'Sleep Hygiene',
    description: 'Science-backed routines to improve sleep quality and establish healthy patterns.',
    icon: Moon,
    color: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    gradient: 'bg-gradient-to-r from-blue-400 to-cyan-500',
    duration: 'Varies',
    intensity: 'Medium'
  },
  {
    name: 'Mood Boosters',
    description: 'Quick, effective activities designed to uplift your spirits instantly.',
    icon: TrendingUp,
    color: 'bg-gradient-to-br from-purple-500 to-pink-600',
    gradient: 'bg-gradient-to-r from-purple-400 to-pink-500',
    duration: '2-5 min',
    intensity: 'Low'
  },
  {
    name: 'Anxiety Relief',
    description: 'Immediate tools and techniques to manage anxiety symptoms effectively.',
    icon: Shield,
    color: 'bg-gradient-to-br from-rose-500 to-red-600',
    gradient: 'bg-gradient-to-r from-rose-400 to-red-500',
    duration: '5-15 min',
    intensity: 'Medium'
  },
];

// Enhanced Mood Tracker Component
const MoodTracker: React.FC<{ className?: string }> = ({ className }) => {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [currentStep, setCurrentStep] = useState<'mood' | 'details' | 'completion'>('mood');
  const [notes, setNotes] = useState('');
  const [energyLevel, setEnergyLevel] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const { addMoodEntry, moodEntries } = useMoodStore();
  const { toast } = useToast();

  const moodOptions = [
    { level: 1, emoji: '😢', label: 'Very Sad', color: 'from-blue-400 to-indigo-500', bgColor: 'bg-blue-500/10' },
    { level: 2, emoji: '😔', label: 'Sad', color: 'from-purple-400 to-blue-500', bgColor: 'bg-purple-500/10' },
    { level: 3, emoji: '😐', label: 'Neutral', color: 'from-amber-400 to-orange-500', bgColor: 'bg-amber-500/10' },
    { level: 4, emoji: '😊', label: 'Happy', color: 'from-green-400 to-emerald-500', bgColor: 'bg-green-500/10' },
    { level: 5, emoji: '😄', label: 'Very Happy', color: 'from-yellow-400 to-amber-500', bgColor: 'bg-yellow-500/10' },
  ];

  const tagOptions = [
    'Work', 'Family', 'Friends', 'Exercise', 'Relaxed', 'Stressed', 
    'Creative', 'Productive', 'Tired', 'Energetic', 'Social', 'Alone',
    'Nature', 'Learning', 'Achievement', 'Challenge'
  ];

  const handleMoodSelect = (moodLevel: number) => {
    setSelectedMood(moodLevel);
    setTimeout(() => setCurrentStep('details'), 600);
  };

  const handleSubmit = async () => {
    if (selectedMood === null) return;
    
    setIsSubmitting(true);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEntry: Omit<MoodEntry, 'id'> = {
      mood: selectedMood,
      emoji: moodOptions.find(m => m.level === selectedMood)?.emoji || '😐',
      label: moodOptions.find(m => m.level === selectedMood)?.label || 'Neutral',
      timestamp: new Date(),
      notes: notes.trim() || undefined,
      tags: selectedTags,
      energyLevel,
      stressLevel,
      date: new Date().toISOString()
    };
    
    addMoodEntry(newEntry);
    setRecentMoods(prev => [{ ...newEntry, id: Date.now().toString() }, ...prev.slice(0, 4)]);
    setShowCelebration(true);
    setCurrentStep('completion');
    setIsSubmitting(false);
    
    toast({
      title: "Mood Recorded!",
      description: `Successfully logged your ${moodOptions.find(m => m.level === selectedMood)?.label} mood.`,
      duration: 3000,
    });
    
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const resetTracker = () => {
    setSelectedMood(null);
    setNotes('');
    setEnergyLevel(3);
    setStressLevel(3);
    setSelectedTags([]);
    setCurrentStep('mood');
  };

  const getMoodColor = (level: number) => {
    return moodOptions.find(m => m.level === level)?.color || 'from-gray-400 to-gray-500';
  };

  const getMoodStats = () => {
    if (moodEntries.length === 0) return null;
    
    const avgMood = moodEntries.reduce((sum, mood) => sum + mood.mood, 0) / moodEntries.length;
    const moodCounts = moodEntries.reduce((acc, mood) => {
      acc[mood.label] = (acc[mood.label] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostFrequentMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    
    return { avgMood, mostFrequentMood };
  };

  const stats = getMoodStats();

  return (
    <div className={`w-full max-w-6xl mx-auto ${className}`}>
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="relative z-10 text-center"
            >
              <div className="text-6xl mb-4">🎉</div>
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 rounded-2xl shadow-2xl"
              >
                Mood Recorded Successfully!
              </motion.h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
          >
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-bold font-sans">How are you feeling today?</h2>
                  <motion.div
                    animate={{ rotate: [0, 10, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Sparkles className="h-6 w-6 text-yellow-300" />
                  </motion.div>
                </div>
                <p className="text-indigo-100">Take a moment to check in with yourself</p>
              </div>
            </div>

            <div className="px-6 pt-6">
              <div className="flex items-center justify-between mb-8">
                {['mood', 'details', 'completion'].map((step, index) => (
                  <div key={step} className="flex items-center flex-1">
                    <motion.div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm border-2 ${
                        currentStep === step
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent'
                          : index < ['mood', 'details', 'completion'].indexOf(currentStep)
                          ? 'bg-green-500 text-white border-transparent'
                          : 'bg-gray-100 text-gray-400 border-gray-200'
                      }`}
                      whileHover={{ scale: 1.1 }}
                    >
                      {index < ['mood', 'details', 'completion'].indexOf(currentStep) ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        index + 1
                      )}
                    </motion.div>
                    {index < 2 && (
                      <div
                        className={`flex-1 h-1 mx-2 ${
                          index < ['mood', 'details', 'completion'].indexOf(currentStep)
                            ? 'bg-green-500'
                            : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6">
              <AnimatePresence mode="wait">
                {currentStep === 'mood' && (
                  <motion.div
                    key="mood"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="text-center"
                  >
                    <h3 className="text-xl font-semibold text-gray-800 mb-8">Select your current mood</h3>
                    
                    <div className="grid grid-cols-5 gap-4 mb-8">
                      {moodOptions.map((mood) => (
                        <motion.button
                          key={mood.level}
                          whileHover={{ 
                            scale: 1.1, 
                            y: -5,
                            transition: { type: "spring", stiffness: 400 }
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMoodSelect(mood.level)}
                          className={`p-4 rounded-2xl transition-all ${
                            selectedMood === mood.level
                              ? `bg-gradient-to-br ${mood.color} text-white shadow-2xl scale-110`
                              : `${mood.bgColor} text-gray-700 shadow-lg hover:shadow-xl`
                          }`}
                        >
                          <div className="text-3xl mb-2">{mood.emoji}</div>
                          <div className="text-sm font-medium">{mood.label}</div>
                        </motion.button>
                      ))}
                    </div>
                    
                    <p className="text-gray-500 text-sm">
                      Choose the face that best represents how you're feeling right now
                    </p>
                  </motion.div>
                )}

                {currentStep === 'details' && selectedMood && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h3 className="text-xl font-semibold text-gray-800 mb-6">Tell us more about your day</h3>
                    
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="flex items-center justify-center mb-8"
                    >
                      <div className={`bg-gradient-to-br ${getMoodColor(selectedMood)} text-white px-6 py-3 rounded-2xl shadow-lg`}>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {moodOptions.find(m => m.level === selectedMood)?.emoji}
                          </span>
                          <span className="font-semibold">
                            {moodOptions.find(m => m.level === selectedMood)?.label}
                          </span>
                        </div>
                      </div>
                    </motion.div>

                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div className="bg-gray-50 rounded-2xl p-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          💪 Energy Level
                        </label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <button
                              key={level}
                              onClick={() => setEnergyLevel(level)}
                              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                                energyLevel >= level
                                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md'
                                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-2xl p-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          🌀 Stress Level
                        </label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <button
                              key={level}
                              onClick={() => setStressLevel(level)}
                              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                                stressLevel >= level
                                  ? 'bg-gradient-to-br from-red-400 to-pink-500 text-white shadow-md'
                                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        🏷️ What influenced your mood today?
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {tagOptions.map((tag) => (
                          <motion.button
                            key={tag}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setSelectedTags(prev =>
                                prev.includes(tag)
                                  ? prev.filter(t => t !== tag)
                                  : [...prev, tag]
                              );
                            }}
                            className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                              selectedTags.includes(tag)
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                          >
                            {tag}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        📝 Additional notes (optional)
                      </label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="How was your day? What made you feel this way?"
                        className="w-full h-24 px-4 py-3 rounded-2xl border border-gray-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200 resize-none transition-all"
                      />
                    </div>

                    <div className="flex gap-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCurrentStep('mood')}
                        className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-all"
                      >
                        Back
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="flex-1 py-3 px-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 transition-all"
                      >
                        {isSubmitting ? (
                          <div className="flex items-center justify-center gap-2">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                              <Zap className="h-4 w-4" />
                            </motion.div>
                            Recording...
                          </div>
                        ) : (
                          'Complete Entry'
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 'completion' && (
                  <motion.div
                    key="completion"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                      className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl"
                    >
                      <CheckCircle className="h-10 w-10 text-white" />
                    </motion.div>
                    
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Mood Recorded! 🎉</h3>
                    <p className="text-gray-600 mb-2">Thank you for checking in with yourself today.</p>
                    <p className="text-gray-500 text-sm mb-8">
                      Regular mood tracking helps you understand your emotional patterns.
                    </p>

                    <div className="flex gap-3 justify-center">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={resetTracker}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all"
                      >
                        Track Another Mood
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {/* Navigate to analysis */}}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-all"
                      >
                        View Insights
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              Mood Statistics
            </h3>
            
            {stats ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800 mb-1">{stats.avgMood.toFixed(1)}/5</div>
                  <div className="text-sm text-gray-500">Average Mood</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {stats.mostFrequentMood[0]}
                  </div>
                  <div className="text-sm text-gray-500">Most Frequent</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="text-gray-400 text-sm">No data yet</div>
                <div className="text-gray-300 text-xs mt-1">Start tracking to see insights</div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-500" />
              Recent Entries
            </h3>
            
            <div className="space-y-3">
              {moodEntries.slice(0, 3).map((mood, index) => (
                <motion.div
                  key={mood.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="text-2xl">{mood.emoji}</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{mood.label}</div>
                    <div className="text-xs text-gray-500">
                      {format(parseISO(mood.date), "MMM d, h:mm a")}
                    </div>
                  </div>
                  <div className={`h-3 w-3 rounded-full ${
                    mood.mood >= 4 ? 'bg-green-400' :
                    mood.mood >= 3 ? 'bg-yellow-400' : 'bg-red-400'
                  }`} />
                </motion.div>
              ))}
              
              {moodEntries.length === 0 && (
                <div className="text-center py-4">
                  <div className="text-gray-400 text-sm">No recent entries</div>
                  <div className="text-gray-300 text-xs mt-1">Your mood history will appear here</div>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-xl p-6 text-white"
          >
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-300" />
              Quick Tip
            </h3>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Regular mood tracking helps identify patterns and triggers, giving you valuable insights into your emotional wellbeing.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// AI Counseling Bot Component
const Aicounselingbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState<Array<{ type: 'user' | 'bot'; text: string }>>([]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    
    const userMessage = { type: 'user' as const, text: message };
    setConversation(prev => [...prev, userMessage]);
    setMessage('');
    
    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "I understand how you're feeling. Would you like to talk more about that?",
        "That sounds challenging. Remember to be kind to yourself during difficult times.",
        "Thank you for sharing. It's brave of you to open up about your feelings.",
        "I'm here to listen. What else is on your mind?",
        "That's a common feeling. Many people experience similar emotions."
      ];
      const botMessage = { 
        type: 'bot' as const, 
        text: responses[Math.floor(Math.random() * responses.length)] 
      };
      setConversation(prev => [...prev, botMessage]);
    }, 1000);
  };

  return (
    <>
      <motion.button
        className="fixed bottom-6 right-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 rounded-2xl shadow-2xl z-40"
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
      >
        <Brain className="h-6 w-6" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-24 right-6 w-96 bg-white rounded-2xl shadow-2xl z-50 border border-gray-200"
          >
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 rounded-t-2xl text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Brain className="h-6 w-6" />
                  <div>
                    <h3 className="font-semibold">AI Counseling Assistant</h3>
                    <p className="text-indigo-100 text-sm">Here to listen and support you</p>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="h-80 overflow-y-auto p-4 space-y-4">
              {conversation.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs rounded-2xl p-3 ${
                      msg.type === 'user'
                        ? 'bg-indigo-500 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  className="bg-indigo-500 text-white px-4 py-2 rounded-xl hover:bg-indigo-600 transition-colors"
                >
                  Send
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Placeholder Components for other sections
const TherapistsSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Find Your Therapist</h2>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map(i => (
        <Card key={i} className="rounded-2xl p-6">
          <CardHeader>
            <CardTitle>Professional Therapist {i}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Specialized in various therapeutic approaches to support your mental health journey.</p>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

const SessionsSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Your Sessions</h2>
    <p>Schedule and manage your therapy sessions here.</p>
  </div>
);

const ReportsSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Progress Reports</h2>
    <p>View your mental health progress and insights.</p>
  </div>
);

const ResourcesSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Mental Health Resources</h2>
    <p>Access educational materials and helpful tools.</p>
  </div>
);

const MoodAnalysisSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Mood Analysis</h2>
    <p>Detailed analysis of your mood patterns and trends.</p>
  </div>
);

const VoiceAgentSection: React.FC = () => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-gray-900 mb-6">Voice Support Agent</h2>
    <p>Voice-enabled mental health support and guidance.</p>
  </div>
);

// Enhanced Dashboard Section with Integrated Features
const DashboardSection: React.FC<{
  menuItems: MenuItem[];
  therapyTools: TherapyTool[];
}> = ({ menuItems, therapyTools }) => {
  const [activeTool, setActiveTool] = useState<number | null>(null);
  const [currentTip, setCurrentTip] = useState(0);
  const [isMoodVisible, setIsMoodVisible] = useState(false);
  const { moodEntries } = useMoodStore();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Calculate dashboard metrics from your Dashboard component
  const today = new Date();
  const todayMoodEntry = moodEntries.find(
    (entry) => format(parseISO(entry.date), "yyyy-MM-dd") === format(today, "yyyy-MM-dd")
  );
  const todayMood = todayMoodEntry ? todayMoodEntry.label : "Not logged";
  const yesterdayMoodEntry = moodEntries.find(
    (entry) =>
      format(parseISO(entry.date), "yyyy-MM-dd") === format(new Date(today.getTime() - 86400000), "yyyy-MM-dd")
  );
  const moodChange = todayMoodEntry && yesterdayMoodEntry
    ? todayMoodEntry.mood - yesterdayMoodEntry.mood
    : 0;

  const weeklyProgress = moodEntries.length
    ? Math.round((moodEntries.slice(-7).reduce((sum, entry) => sum + entry.mood, 0) / 7 / 5) * 100)
    : 0;

  const streakDays = moodEntries.length > 0 
    ? Math.max(...moodEntries.map(entry => differenceInDays(new Date(), parseISO(entry.date)))) + 1
    : 0;

  const recentMoods = moodEntries.slice(-7).reverse();
  const currentMood = recentMoods[0];
  
  const averageMood = moodEntries.length > 0 
    ? Math.round(moodEntries.reduce((sum, entry) => sum + entry.mood, 0) / moodEntries.length * 10) / 10
    : 0;

  // Quick mood handler
  const handleQuickMood = (moodValue: number) => {
    const moodData = moodEmojis.find((m) => m.value === moodValue);
    if (!moodData) return;

    const newEntry: Omit<MoodEntry, 'id'> = {
      mood: moodData.value,
      emoji: moodData.emoji,
      label: moodData.label,
      timestamp: new Date(),
      notes: "",
      tags: [],
      energyLevel: Math.floor(Math.random() * 5) + 1,
      stressLevel: Math.floor(Math.random() * 5) + 1,
      date: new Date().toISOString()
    };

    useMoodStore.getState().addMoodEntry(newEntry);
    toast({
      title: "Quick Mood Logged!",
      description: `Logged ${moodData.label} mood.`,
      duration: 3000,
    });
  };

  // Get mood color
  const getMoodColor = (value: number) => {
    if (value <= 1) return "bg-red-500";
    if (value <= 2) return "bg-orange-500";
    if (value <= 3) return "bg-yellow-500";
    if (value <= 4) return "bg-lime-500";
    return "bg-green-500";
  };

  // Get progress color
  const getProgressColor = (value: number) => {
    if (value <= 20) return "bg-red-500";
    if (value <= 40) return "bg-orange-500";
    if (value <= 60) return "bg-yellow-500";
    if (value <= 80) return "bg-lime-500";
    return "bg-green-500";
  };

  const getHealthTips = (mood: number) => {
    const tips = [
      { 
        text: "Practice deep breathing exercises for 5 minutes to center yourself", 
        icon: "🧘‍♂️",
        category: "Mindfulness"
      },
      { 
        text: "Take a short walk in nature to refresh your mind and body", 
        icon: "🌳",
        category: "Movement"
      },
      { 
        text: "Listen to uplifting music or your favorite podcast episode", 
        icon: "🎵",
        category: "Audio Therapy"
      },
      { 
        text: "Reach out to a friend or loved one for meaningful connection", 
        icon: "💬",
        category: "Social"
      },
      { 
        text: "Try a quick gratitude journaling session to shift perspective", 
        icon: "📝",
        category: "Journaling"
      }
    ];
    return tips;
  };

  const healthTips = getHealthTips(currentMood?.mood || 3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % healthTips.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [healthTips.length]);

  useEffect(() => {
    const timer = setTimeout(() => setIsMoodVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const moodStats: MoodStat[] = [
    { 
      label: "Current Mood", 
      value: currentMood ? `${currentMood.mood}/5` : "Not set", 
      icon: currentMood ? Smile : Clock, 
      color: "from-green-400 to-emerald-500",
      trend: moodChange,
      description: "How you're feeling today"
    },
    { 
      label: "Average Mood", 
      value: moodEntries.length > 0 ? `${averageMood}/5` : "No data", 
      icon: BarChart3, 
      color: "from-blue-400 to-cyan-500",
      description: "Your 7-day average"
    },
    { 
      label: "Mood Entries", 
      value: moodEntries.length.toString(), 
      icon: History, 
      color: "from-purple-400 to-pink-500",
      description: "Total tracked days"
    },
    { 
      label: "Consistency", 
      value: moodEntries.length > 7 ? `${Math.min(100, Math.round((moodEntries.length / 7) * 100))}%` : "New", 
      icon: Award, 
      color: "from-orange-400 to-red-500",
      description: "Tracking streak"
    }
  ];

  // Animation variants from your Dashboard
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Enhanced Hero Section */}
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="relative mb-8 py-24 px-6 rounded-3xl overflow-hidden"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ 
            backgroundImage: 'url(https://images.unsplash.com/photo-1593811167562-9cef47bf5a07?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)',
            filter: 'brightness(0.8) contrast(1.2) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-purple-900/80 to-pink-800/70 z-1"></div>
        
        <motion.div 
          className="absolute top-10 left-10 text-yellow-300/80"
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 10, -5, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 8, repeat: Infinity }}
        >
          <Sparkles size={32} />
        </motion.div>
        <motion.div 
          className="absolute bottom-12 right-12 text-pink-300/80"
          animate={{ 
            y: [0, 15, 0],
            rotate: [0, -8, 5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 7, repeat: Infinity, delay: 2 }}
        >
          <Sparkles size={28} />
        </motion.div>
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.h1 
            className="text-6xl font-bold text-white mb-6 font-sans drop-shadow-2xl"
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, type: "spring", stiffness: 100 }}
          >
            Welcome to Your
            <motion.span 
              className="block bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent mt-2"
              animate={{ 
                backgroundPosition: ['0%', '100%'],
                scale: [1, 1.02, 1]
              }}
              transition={{ 
                backgroundPosition: { duration: 4, repeat: Infinity, repeatType: "reverse" },
                scale: { duration: 3, repeat: Infinity }
              }}
              style={{ backgroundSize: '300%' }}
            >
              Mental Wellness Sanctuary
            </motion.span>
          </motion.h1>
          
          <motion.p
            className="text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Your personalized journey to mental clarity and emotional balance starts here
          </motion.p>

          {currentMood && (
            <motion.div 
              className="inline-flex items-center gap-4 bg-white/20 backdrop-blur-xl rounded-2xl px-8 py-5 mb-6 border border-white/30 shadow-2xl"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.7, type: "spring" }}
              whileHover={{ scale: 1.05, y: -2 }}
            >
              <motion.span 
                className="text-4xl"
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                {currentMood.emoji}
              </motion.span>
              <div className="text-left">
                <p className="text-white font-semibold text-lg">Today's Mood</p>
                <p className="text-white/80 text-sm">{currentMood.label}</p>
              </div>
              <motion.div 
                className="w-2 h-12 bg-gradient-to-b from-green-400 to-blue-400 rounded-full"
                animate={{ scaleY: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* MOOD TRACKER SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, type: "spring" }}
        className="mb-12"
      >
        <MoodTracker />
      </motion.div>

      {/* Quick Stats from Dashboard Component */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full -translate-y-8 translate-x-8"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Mood</h3>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Heart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold">{todayMoodEntry ? todayMoodEntry.emoji : "—"}</span>
              <span className="text-xl font-semibold">{todayMood}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {moodChange !== 0 ? (
                <span className={moodChange > 0 ? "text-green-600" : "text-red-600"}>
                  {moodChange > 0 ? "↗" : "↘"} {Math.abs(moodChange)} point{moodChange !== 1 ? "s" : ""} from yesterday
                </span>
              ) : "No change from yesterday"}
            </p>
          </div>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full -translate-y-8 translate-x-8"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Weekly Progress</h3>
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="text-2xl font-bold">{weeklyProgress}%</div>
            <div className="mt-2">
              <Progress value={weeklyProgress} className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full ${getProgressColor(weeklyProgress)} transition-all duration-500`}
                  initial={{ width: 0 }}
                  animate={{ width: `${weeklyProgress}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </Progress>
            </div>
          </div>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-100 dark:bg-purple-900/20 rounded-full -translate-y-8 translate-x-8"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Tracking Streak</h3>
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="text-2xl font-bold">{streakDays}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Days logged consecutively</p>
          </div>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-100 dark:bg-amber-900/20 rounded-full -translate-y-8 translate-x-8"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Entries</h3>
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="text-2xl font-bold">{moodEntries.length}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Mood entries recorded</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Quick Actions and Suggestions from Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Left Column - Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 5 }}
                >
                  <Zap className="h-5 w-5 text-amber-500" />
                </motion.div>
                Quick Mood Check
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">How are you feeling right now?</p>
              <div className="flex justify-between gap-2 mb-6">
                {moodEmojis.map((mood) => (
                  <motion.button
                    key={mood.value}
                    whileHover={{ scale: 1.1, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickMood(mood.value)}
                    className="flex flex-col items-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-xs mt-1">{mood.label}</span>
                  </motion.button>
                ))}
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button asChild className="w-full">
                  <Link to="/mood-tracker" className="flex items-center justify-center">
                    Detailed Mood Entry <ChevronRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-green-500" />
                Today's Suggestions
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Personalized activities for you</p>
              <div className="space-y-3">
                {[
                  { text: "5-minute breathing exercise", time: "5 min", bg: "bg-blue-50 dark:bg-blue-900/20", icon: <ActivityIcon className="h-4 w-4 text-blue-500" /> },
                  { text: "Gratitude journaling", time: "10 min", bg: "bg-green-50 dark:bg-green-900/20", icon: <MessageCircle className="h-4 w-4 text-green-500" /> },
                  { text: "Mindful walking", time: "15 min", bg: "bg-purple-50 dark:bg-purple-900/20", icon: <BarChart3 className="h-4 w-4 text-purple-500" /> },
                ].map((rec, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className={`flex items-center justify-between p-3 ${rec.bg} rounded-lg`}
                  >
                    <div className="flex items-center gap-2">
                      {rec.icon}
                      <span className="text-sm font-medium">{rec.text}</span>
                    </div>
                    <span className="text-xs py-1 px-2 bg-gray-200 dark:bg-gray-700 rounded-md">{rec.time}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Weekly Mood Chart Placeholder */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-500" />
              Weekly Mood Trend
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Your mood patterns over the past week</p>
            <div className="h-40 flex items-end justify-between gap-2 p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              {[30, 50, 70, 90, 60, 40, 80].map((height, index) => (
                <motion.div
                  key={index}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                  className="w-8 bg-indigo-500 rounded-t-lg relative"
                >
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs">
                    {["M", "T", "W", "T", "F", "S", "S"][index]}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column - Recent Activity */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-gray-500" />
            Recent Mood Entries
          </h2>
          <div className="space-y-4">
            {moodEntries.slice(0, 5).map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="p-3 border border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{entry.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{entry.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {format(parseISO(entry.date), "MMM d, h:mm a")}
                    </p>
                  </div>
                  <div className={`h-3 w-3 rounded-full ${getMoodColor(entry.mood)}`}></div>
                </div>
                {entry.notes && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 truncate">{entry.notes}</p>
                )}
                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {entry.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                    {entry.tags.length > 3 && (
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        +{entry.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
            {moodEntries.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-8"
              >
                <div className="text-gray-400 dark:text-gray-500 text-4xl mb-3">😴</div>
                <p className="text-gray-500 dark:text-gray-400">No mood entries yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Start tracking to see your history here</p>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="mt-4">
                  <Button asChild>
                    <Link to="/mood-tracker">Track Your First Mood</Link>
                  </Button>
                </motion.div>
              </motion.div>
            )}
            {moodEntries.length > 5 && (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link to="/mood-history">View All Entries</Link>
                </Button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Enhanced Health Tips */}
      <motion.div 
        className="bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600 rounded-3xl p-8 text-white mb-12 shadow-2xl relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <motion.div
              animate={{ rotate: [0, 10, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity }}
            >
              <Lightbulb className="h-8 w-8 text-yellow-300" />
            </motion.div>
            <div>
              <h3 className="text-2xl font-bold font-sans">Personalized Wellness Tips</h3>
              <p className="text-green-100 text-sm">Curated suggestions based on your mood patterns</p>
            </div>
          </div>
          
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentTip}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl flex-shrink-0">{healthTips[currentTip].icon}</span>
                <div className="flex-1">
                  <p className="text-lg font-medium mb-2">{healthTips[currentTip].text}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-green-200 text-sm font-medium px-3 py-1 bg-white/10 rounded-full">
                      {healthTips[currentTip].category}
                    </span>
                    <div className="flex gap-1">
                      {healthTips.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentTip(index)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            index === currentTip ? 'bg-yellow-300' : 'bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Enhanced Menu Items Grid */}
      <motion.div 
        className="mb-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 font-sans flex items-center">
              <TargetIcon className="mr-3 text-blue-500" size={28} />
              Wellness Features
            </h2>
            <p className="text-gray-600 mt-2">Explore tools and resources for your mental health journey</p>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems
            .filter(item => item.url !== '/Mental-Health-dasboard')
            .map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.url}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  y: -6, 
                  scale: 1.02,
                  transition: { type: "spring", stiffness: 400 }
                }}
                className="group relative"
              >
                <Link to={item.url}>
                  <Card className="h-full rounded-2xl shadow-xl hover:shadow-2xl transition-all bg-white overflow-hidden border-0 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    <CardHeader className="flex flex-row items-center gap-4 pb-4 relative z-10">
                      <motion.div 
                        className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg group-hover:scale-110 transition-transform"
                        whileHover={{ rotate: [0, -5, 5, 0] }}
                        transition={{ duration: 0.5 }}
                      >
                        <Icon className="h-6 w-6" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg font-sans text-gray-900 truncate flex items-center gap-2">
                          {item.title}
                          {item.badge && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                              {item.badge}
                            </span>
                          )}
                        </CardTitle>
                        <p className="text-sm text-gray-600 font-sans line-clamp-2 mt-1">{item.description}</p>
                      </div>
                    </CardHeader>
                    
                    <motion.div 
                      className="h-1 bg-gradient-to-r from-blue-400 to-purple-400 transform origin-left"
                      initial={{ scaleX: 0 }}
                      whileHover={{ scaleX: 1 }}
                      transition={{ duration: 0.4 }}
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Enhanced Therapy Tools Section */}
      <motion.div 
        className="mb-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.div 
          className="text-center mb-12"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: [0.42, 0, 0.58, 1]
          }}
        >
          <h2 className="text-4xl font-bold text-gray-900 font-sans mb-4">
            Therapeutic Exercises
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Curated tools and techniques to support your mental wellness journey
          </p>
        </motion.div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {therapyTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                whileHover={{ 
                  y: -8, 
                  scale: 1.03,
                  transition: { type: "spring", stiffness: 400 }
                }}
                onHoverStart={() => setActiveTool(index)}
                onHoverEnd={() => setActiveTool(null)}
                className="group relative"
              >
                <Card className="h-full rounded-3xl shadow-2xl hover:shadow-3xl transition-all bg-white overflow-hidden border-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <CardHeader className="p-6 pb-4 relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <motion.div 
                        className={`p-4 rounded-2xl text-white shadow-xl ${tool.color} group-hover:scale-110 transition-transform`}
                        animate={activeTool === index ? 
                          { rotate: [0, 5, -5, 0], scale: 1.1 } : 
                          { rotate: 0, scale: 1 }
                        }
                        transition={{ duration: 0.5 }}
                      >
                        <Icon className="h-6 w-6" />
                      </motion.div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          tool.intensity === 'Low' ? 'bg-green-100 text-green-700' :
                          tool.intensity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {tool.intensity}
                        </span>
                        <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-full">
                          {tool.duration}
                        </span>
                      </div>
                    </div>
                    
                    <CardTitle className="text-xl font-sans text-gray-900 mb-2">{tool.name}</CardTitle>
                    <p className="text-gray-600 font-sans leading-relaxed">{tool.description}</p>
                  </CardHeader>
                  
                  <CardContent className="p-6 pt-0 relative z-10">
                    <motion.div 
                      className={`h-2 rounded-full ${tool.gradient} shadow-lg`}
                      initial={{ width: 0 }}
                      whileHover={{ width: "100%" }}
                      transition={{ duration: 0.6, type: "spring" }}
                    />
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full mt-4 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:from-gray-200 hover:to-gray-300 transition-all shadow-md hover:shadow-lg"
                    >
                      Start Exercise
                    </motion.button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

// Main Component
const Mentalhealthhome: React.FC = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const menuItems: MenuItem[] = [
    { 
      title: "Dashboard", 
      url: "/Mental-Health-dasboard", 
      icon: Home,
      component: DashboardSection,
      description: "Overview of your mental health journey",
      badge: "Active"
    },
    { 
      title: "Mood Tracker", 
      url: "/Mood-Tracker", 
      icon: Brain,
      component: MoodTracker,
      description: "Track and analyze your daily moods",
      badge: "New"
    },
    { 
      title: "Mood Analysis", 
      url: "/mood-analysis", 
      icon: BarChart3,
      component: MoodAnalysisSection,
      description: "View your mood patterns and insights"
    },
    { 
      title: "Therapists", 
      url: "/Mental-Health-consultaion", 
      icon: Users,
      component: TherapistsSection,
      description: "Connect with licensed professionals"
    },
    { 
      title: "Sessions", 
      url: "/Mental-Health-Professionals", 
      icon: Calendar,
      component: SessionsSection,
      description: "Schedule and manage therapy sessions"
    },
    { 
      title: "Reports", 
      url: "/Mental-Health-Report", 
      icon: FileText,
      component: ReportsSection,
      description: "View your progress reports"
    },
    { 
      title: "Resources", 
      url: "/MentalHealth-Resources", 
      icon: BookOpen,
      component: ResourcesSection,
      description: "Educational materials and tools"
    },
    { 
      title: "Community", 
      url: "/community", 
      icon: Users,
      component: ResourcesSection,
      description: "Connect with others on similar journeys"
    },
    { 
      title: "Voice Agent", 
      url: "/Mental-Health-voice-agent", 
      icon: Mic,
      component: VoiceAgentSection,
      description: "Voice-enabled mental health support",
      badge: "AI"
    },
  ];

  const ActiveSectionComponent = menuItems.find(item => item.url === pathname)?.component || DashboardSection;

  return (
    <ThemeProvider>
      <Layout>
        <div className="flex min-h-screen bg-gradient-to-br from-indigo-25 via-white to-purple-25">
          {/* Enhanced Hamburger Menu Button */}
          <motion.button
            className="fixed top-24 left-6 z-50 bg-gradient-to-br from-white to-gray-50 p-4 rounded-2xl shadow-2xl border border-gray-200/80 hover:shadow-3xl transition-all backdrop-blur-sm"
            onClick={toggleSidebar}
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5 text-gray-700" />
            ) : (
              <Menu className="h-5 w-5 text-gray-700" />
            )}
          </motion.button>

          {/* Enhanced Sidebar Overlay */}
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div
                className="fixed inset-0 bg-black/50 backdrop-blur-md z-40"
                variants={overlayFade}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={toggleSidebar}
              />
            )}
          </AnimatePresence>

          {/* Enhanced Sidebar */}
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                className="fixed top-20 left-6 bg-white z-50 shadow-3xl rounded-3xl overflow-hidden border border-gray-200/80 backdrop-blur-xl"
                variants={slideIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                style={{ 
                  maxHeight: 'calc(100vh - 6rem)',
                  width: '320px'
                }}
              >
                <header className="sidebar-header p-6 border-b border-gray-200/60 bg-gradient-to-r from-indigo-500 to-purple-600 relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="relative z-10 flex items-center gap-4">
                    <motion.div
                      animate={{ 
                        rotate: [0, 10, -5, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ duration: 6, repeat: Infinity }}
                      className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"
                    >
                      <Brain className="h-7 w-7 text-white" />
                    </motion.div>
                    <div>
                      <h2 className="text-2xl font-bold text-white font-sans">MindWell</h2>
                      <p className="text-sm text-white/90 font-sans">Your Mental Wellness Companion</p>
                    </div>
                  </div>
                  
                  <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
                  <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/5 rounded-full" />
                </header>

                <div className="sidebar-content overflow-y-auto py-6 bg-gradient-to-b from-gray-50/80 to-white/50" style={{ maxHeight: 'calc(100vh - 14rem)' }}>
                  <section className="sidebar-group">
                    <h3 className="sidebar-group-label px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider font-sans bg-white/60">
                      Navigation Menu
                    </h3>
                    <div className="sidebar-group-content">
                      <nav className="sidebar-menu">
                        {menuItems.map((item, index) => {
                          const Icon = item.icon;
                          return (
                            <motion.div 
                              key={item.title} 
                              className="sidebar-menu-item"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.08 }}
                              whileHover={{ x: 4 }}
                            >
                              <Link
                                to={item.url}
                                onClick={toggleSidebar}
                                className={`sidebar-menu-button w-full text-left flex items-center px-6 py-4 text-sm font-medium transition-all font-sans group relative ${
                                  pathname === item.url
                                    ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-600 shadow-lg' 
                                    : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-md'
                                }`}
                              >
                                <motion.div
                                  whileHover={{ scale: 1.2, rotate: 5 }}
                                  transition={{ type: "spring", stiffness: 400 }}
                                  className={`p-2 rounded-xl mr-4 ${
                                    pathname === item.url 
                                      ? 'bg-blue-100 text-blue-600 shadow-md' 
                                      : 'bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" />
                                </motion.div>
                                <span className="flex-1 truncate font-semibold">{item.title}</span>
                                
                                {item.badge && (
                                  <span className={`text-xs font-bold px-2 py-1 rounded-full ml-2 ${
                                    item.badge === 'New' ? 'bg-green-100 text-green-700' :
                                    item.badge === 'AI' ? 'bg-purple-100 text-purple-700' :
                                    'bg-blue-100 text-blue-700'
                                  }`}>
                                    {item.badge}
                                  </span>
                                )}
                                
                                {pathname === item.url && (
                                  <motion.div
                                    className="ml-2"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 500 }}
                                  >
                                    <div className="h-2 w-2 rounded-full bg-blue-600 shadow-lg"></div>
                                  </motion.div>
                                )}
                              </Link>
                            </motion.div>
                          );
                        })}
                      </nav>
                    </div>
                  </section>

                  <motion.div 
                    className="px-6 py-6 border-t border-gray-200/60 bg-white/70 mt-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-gray-700">MindWell v2.1</p>
                        <p className="text-gray-500 text-xs">Take care of your mind 🌟</p>
                      </div>
                      <motion.div
                        animate={{ rotate: [0, 10, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                      >
                        <span className="text-2xl">😊</span>
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Enhanced Main Content */}
          <motion.main 
            className="flex-1 overflow-auto p-8 mt-12 ml-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <ActiveSectionComponent 
                  menuItems={menuItems}
                  therapyTools={enhancedTherapyTools}
                />
              </motion.div>
            </AnimatePresence>
          </motion.main>
          
          {/* AI Counseling Bot */}
          <Aicounselingbot />
        </div>
      </Layout>
    </ThemeProvider>
  );
};

export default Mentalhealthhome;