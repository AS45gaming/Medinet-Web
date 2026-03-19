// mental-mood-history.tsx
import React from "react";
import { Button } from "../../../ui/button";
import { useMoodStore } from "./mental-mood-store";
import { MoodEntry, moodEmojis } from "./mental-types";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Filter, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "./Mood-themeContext";
import { Input } from "../../../ui/input";

const MoodHistory: React.FC = () => {
  const { moodEntries } = useMoodStore();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filteredEntries, setFilteredEntries] = React.useState<MoodEntry[]>(moodEntries);
  const [selectedMood, setSelectedMood] = React.useState<number | null>(null);

  // Filter entries based on search term and selected mood
  React.useEffect(() => {
    let results = moodEntries;
    
    if (searchTerm) {
      results = results.filter(entry => 
        entry.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (selectedMood !== null) {
      results = results.filter(entry => entry.mood === selectedMood);
    }
    
    setFilteredEntries(results);
  }, [searchTerm, selectedMood, moodEntries]);

  // Get mood color based on value
  const getMoodColor = (value: number) => {
    if (value <= 1) return "bg-red-500";
    if (value <= 2) return "bg-orange-500";
    if (value <= 3) return "bg-yellow-500";
    if (value <= 4) return "bg-lime-500";
    return "bg-green-500";
  };

  // Group entries by date
  const groupedEntries = filteredEntries.reduce((groups, entry) => {
    const date = format(parseISO(entry.date), "yyyy-MM-dd");
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(entry);
    return groups;
  }, {} as Record<string, MoodEntry[]>);

  const sortedDates = Object.keys(groupedEntries).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-6 max-w-4xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(-1)}
              className="border-gray-300 dark:border-gray-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold">Mood History</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              All your mood entries in one place
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search notes or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={selectedMood === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedMood(null)}
            className="whitespace-nowrap"
          >
            <Filter className="h-4 w-4 mr-1" />
            All Moods
          </Button>
          {moodEmojis.map((mood) => (
            <Button
              key={mood.value}
              variant={selectedMood === mood.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedMood(selectedMood === mood.value ? null : mood.value)}
              className="whitespace-nowrap"
            >
              {mood.emoji} {mood.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"} found
        {selectedMood !== null && ` for ${moodEmojis.find(m => m.value === selectedMood)?.label}`}
        {searchTerm && ` containing "${searchTerm}"`}
      </div>

      {/* Mood Entries */}
      <div className="space-y-8">
        {sortedDates.length > 0 ? (
          sortedDates.map((date) => (
            <motion.div 
              key={date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-center gap-2 mb-4 text-gray-500 dark:text-gray-400">
                <Calendar className="h-4 w-4" />
                <h2 className="font-semibold">{format(parseISO(date), "EEEE, MMMM d, yyyy")}</h2>
              </div>
              
              <div className="space-y-4">
                {groupedEntries[date]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="p-4 border border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl">{entry.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-semibold">{entry.label}</p>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {format(parseISO(entry.date), "h:mm a")}
                            </span>
                            <div className={`h-3 w-3 rounded-full ${getMoodColor(entry.mood)}`}></div>
                          </div>
                          
                          {entry.notes && (
                            <p className="text-gray-700 dark:text-gray-300 mb-3">{entry.notes}</p>
                          )}
                          
                          {entry.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {entry.tags.map(tag => (
                                <span 
                                  key={tag} 
                                  className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          {entry.energyLevel && (
                            <div className="mt-3 flex items-center gap-2">
                              <span className="text-xs text-gray-500 dark:text-gray-400">Energy level:</span>
                              <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`h-2 w-2 rounded-full ${
                                      i < entry.energyLevel!
                                        ? "bg-yellow-500"
                                        : "bg-gray-200 dark:bg-gray-700"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </motion.div>
          ))
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-12"
          >
            <div className="text-gray-400 dark:text-gray-500 text-4xl mb-3">
              {searchTerm || selectedMood !== null ? "🔍" : "😴"}
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm || selectedMood !== null 
                ? "No entries match your search criteria" 
                : "No mood entries yet"
              }
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              {searchTerm || selectedMood !== null 
                ? "Try adjusting your search or filters" 
                : "Start tracking to see your history here"
              }
            </p>
            {(searchTerm || selectedMood !== null) ? (
              <motion.div 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                className="mt-4"
              >
                <Button 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedMood(null);
                  }}
                >
                  Clear Filters
                </Button>
              </motion.div>
            ) : (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="mt-4">
                <Button onClick={() => navigate("/mood-tracker")}>
                  Track Your First Mood
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default MoodHistory;