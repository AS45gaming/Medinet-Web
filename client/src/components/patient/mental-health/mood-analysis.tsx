




import React, { useMemo } from "react";
import { Button } from "../../../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { Progress } from "@radix-ui/react-progress";
import { BarChart3, TrendingUp, TrendingDown, Download, Calendar, Target, AlertCircle, Lightbulb } from "lucide-react";
import { useMoodStore } from "./mental-mood-store";
import { MoodEntry, TagFrequency } from "./mental-types";
import { motion } from "framer-motion";
import { format, parseISO, eachDayOfInterval, startOfWeek, endOfWeek, subWeeks } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function MoodAnalysis() {
  const { moodEntries } = useMoodStore();

  const weeklyData = useMemo(() => {
    if (!moodEntries.length) return [];

    const today = new Date();
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);

    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
    return weekDays.map((day) => {
      const dayEntries = moodEntries.filter(
        (entry) => format(parseISO(entry.date), "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
      );
      const avgMood = dayEntries.length
        ? dayEntries.reduce((sum, entry) => sum + entry.mood, 0) / dayEntries.length
        : 0;
      const avgEnergy = dayEntries.length
        ? dayEntries.reduce((sum, entry) => sum + (entry.energyLevel || 0), 0) / dayEntries.length
        : 0;

      return {
        date: format(day, "EEE"),
        mood: Math.round(avgMood * 10) / 10,
        energy: Math.round(avgEnergy * 10) / 10,
      };
    });
  }, [moodEntries]);

  const analytics = useMemo(() => {
    const averageMood = weeklyData.length
      ? weeklyData.reduce((sum, day) => sum + day.mood, 0) / weeklyData.length
      : 0;

    const lastWeek = moodEntries.filter((entry) =>
      new Date(entry.date) >= subWeeks(new Date(), 1) &&
      new Date(entry.date) < startOfWeek(new Date())
    );
    const lastWeekAvg = lastWeek.length
      ? lastWeek.reduce((sum, entry) => sum + entry.mood, 0) / lastWeek.length
      : 0;

    const moodTrend = averageMood > lastWeekAvg ? "improving" : averageMood < lastWeekAvg ? "declining" : "stable";
    const streakDays = moodEntries.length;

    const bestDay = weeklyData.reduce(
      (best, day) => (day.mood > best.mood ? day : best),
      { date: "", mood: 0 }
    );

    const tagFrequencies: TagFrequency[] = (() => {
      const tagCounts: { [key: string]: number } = {};
      let totalTags = 0;

      moodEntries.forEach((entry) => {
        entry.tags.forEach((tag) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          totalTags++;
        });
      });

      return Object.entries(tagCounts)
        .map(([tag, count]) => ({
          tag,
          percentage: Math.round((count / totalTags) * 100),
        }))
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 5);
    })();

    return { averageMood, moodTrend, streakDays, bestDay, tagFrequencies };
  }, [moodEntries, weeklyData]);

  // New: Generate Suggestions Based on Analytics
  const suggestions = useMemo(() => {
    const suggestionsList = [];

    // Low Mood Suggestion
    if (analytics.averageMood < 3) {
      suggestionsList.push({
        title: "Boost Your Mood",
        description: "Your average mood is low. Try gratitude journaling for 5 minutes daily or consider professional support if this persists.",
        icon: Lightbulb,
        color: "text-blue-500",
      });
    }

    // Declining Trend Suggestion
    if (analytics.moodTrend === "declining") {
      suggestionsList.push({
        title: "Reverse the Trend",
        description: "Your mood is declining. Add 30 minutes of physical activity (like walking) or try a meditation app for 10 minutes daily.",
        icon: TrendingUp,
        color: "text-green-500",
      });
    }

    // High-Frequency Tag Suggestion
    if (analytics.tagFrequencies[0]?.tag) {
      const topTag = analytics.tagFrequencies[0].tag;
      suggestionsList.push({
        title: "Address Triggers",
        description: `The tag "${topTag}" is frequent. If it’s negative (e.g., stress), set boundaries or try deep breathing to manage it.`,
        icon: AlertCircle,
        color: "text-yellow-500",
      });
    }

    // Best Day Suggestion
    if (analytics.bestDay.date && analytics.bestDay.mood > 3) {
      suggestionsList.push({
        title: "Repeat What Works",
        description: `On ${analytics.bestDay.date}, your mood was ${analytics.bestDay.mood}/5. Reflect on what you did and schedule similar activities.`,
        icon: Calendar,
        color: "text-purple-500",
      });
    }

    // Streak Consistency Suggestion
    if (analytics.streakDays < 7) {
      suggestionsList.push({
        title: "Build Consistency",
        description: "Regular mood logging improves self-awareness. Set a daily reminder to track your mood.",
        icon: Target,
        color: "text-orange-500",
      });
    }

    // Fallback Suggestion if No Specific Issues
    if (suggestionsList.length === 0) {
      suggestionsList.push({
        title: "Stay on Track",
        description: "Your mood is stable or improving. Keep logging and try new activities like yoga or socializing to maintain balance.",
        icon: Lightbulb,
        color: "text-blue-500",
      });
    }

    return suggestionsList;
  }, [analytics]);

  const handleExport = () => {
    const csv = [
      ["Date", "Mood", "Energy", "Tags", "Notes"],
      ...moodEntries.map((entry) => [
        format(parseISO(entry.date), "yyyy-MM-dd"),
        entry.mood,
        entry.energyLevel || 0,
        entry.tags.join(","),
        entry.notes.replace(/,/g, ";"),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mood_data.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-8 max-w-7xl mx-auto space-y-8"
    >
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold flex items-center gap-3">
          <BarChart3 className="h-10 w-10 text-blue-500 animate-pulse" />
          Mood Insights
        </h1>
        <p className="text-gray-600 text-lg">Deep dive into your emotional patterns</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Average Mood",
            value: `${analytics.averageMood.toFixed(1)}/5`,
            icon: TrendingUp,
            color: "text-green-600",
          },
          {
            title: "Mood Trend",
            value: analytics.moodTrend,
            icon: analytics.moodTrend === "improving" ? TrendingUp : TrendingDown,
            color: analytics.moodTrend === "improving" ? "text-green-600" : "text-red-600",
          },
          {
            title: "Tracking Streak",
            value: `${analytics.streakDays} days`,
            icon: Target,
            color: "text-purple-600",
          },
          {
            title: "Best Day",
            value: analytics.bestDay.date || "None",
            icon: Calendar,
            color: "text-yellow-600",
          },
        ].map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: index * 0.2 }}
          >
            <div className="card p-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium">{item.title}</h3>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
              <p className="text-xs text-gray-600 mt-1">
                {item.title === "Best Day" && analytics.bestDay.mood
                  ? `Mood: ${analytics.bestDay.mood}/5`
                  : "Recent data"}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="weekly" className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList className="bg-gray-100 p-1 rounded-xl">
            <TabsTrigger value="weekly" className="px-6 py-2">Weekly</TabsTrigger>
            <TabsTrigger value="monthly" className="px-6 py-2">Monthly</TabsTrigger>
            <TabsTrigger value="patterns" className="px-6 py-2">Patterns</TabsTrigger>
          </TabsList>
          <Button
            variant="outline"
            className="border-gray-300"
            onClick={handleExport}
          >
            <Download className="h-5 w-5 mr-2" />
            Export Data
          </Button>
        </div>

        <TabsContent value="weekly" className="space-y-8">
          <div className="card p-6">
            <h2 className="text-2xl font-bold">Weekly Mood & Energy Trends</h2>
            <p className="text-gray-600">Visualize your emotional journey this week</p>
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3333" />
                  <XAxis dataKey="date" stroke="#888" />
                  <YAxis domain={[0, 5]} stroke="#888" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "none",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="text-xl font-bold">AI-Generated Insights</h2>
              <div className="space-y-5 mt-4">
                <motion.div
                  className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <TrendingUp className="h-6 w-6 text-blue-500 mt-1" />
                  <div>
                    <p className="text-base font-semibold">Mood Pattern</p>
                    <p className="text-sm text-gray-600">
                      Your mood is {analytics.moodTrend} compared to last week.
                    </p>
                  </div>
                </motion.div>
                {analytics.bestDay.date && (
                  <motion.div
                    className="flex items-start gap-4 p-4 bg-green-50 rounded-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Calendar className="h-6 w-6 text-green-500 mt-1" />
                    <div>
                      <p className="text-base font-semibold">Peak Day</p>
                      <p className="text-sm text-gray-600">
                        {analytics.bestDay.date} showed your highest mood score of {analytics.bestDay.mood}/5.
                      </p>
                    </div>
                  </motion.div>
                )}
                <motion.div
                  className="flex items-start gap-4 p-4 bg-yellow-50 rounded-xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <AlertCircle className="h-6 w-6 text-yellow-500 mt-1" />
                  <div>
                    <p className="text-base font-semibold">Mood Trigger</p>
                    <p className="text-sm text-gray-600">
                      {analytics.tagFrequencies[0]?.tag || "No"} tags appear most frequently.
                    </p>
                  </div>
                </motion.div>

                {/* New: Suggested Actions Section */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-3">Suggested Actions</h3>
                  <div className="space-y-4">
                    {suggestions.map((suggestion, index) => (
                      <motion.div
                        key={suggestion.title}
                        className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2 }}
                      >
                        <suggestion.icon className={`h-6 w-6 ${suggestion.color} mt-1`} />
                        <div>
                          <p className="text-base font-semibold">{suggestion.title}</p>
                          <p className="text-sm text-gray-600">{suggestion.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-bold">Mood Tag Distribution</h2>
              <div className="space-y-4 mt-4">
                {analytics.tagFrequencies.map((tag, index) => (
                  <motion.div
                    key={tag.tag}
                    className="flex items-center justify-between"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <span className="badge bg-blue-500 text-white">{tag.tag}</span>
                    <span className="text-sm text-gray-600">{tag.percentage}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-8">
          <div className="card p-6">
            <h2 className="text-2xl font-bold">Monthly Mood Overview</h2>
            <p className="text-gray-600">Track your emotional patterns over the past 30 days</p>
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={moodEntries
                    .slice()
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .map((entry) => ({
                      date: format(parseISO(entry.date), "MMM dd"),
                      mood: entry.mood,
                      energy: entry.energyLevel || 0,
                    }))
                    .slice(-30)}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#3333" />
                  <XAxis dataKey="date" stroke="#888" angle={-45} textAnchor="end" />
                  <YAxis domain={[0, 5]} stroke="#888" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "none",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-8">
          <div className="card p-6">
            <h2 className="text-2xl font-bold">Behavioral Correlations</h2>
            <p className="text-gray-600">Discover what influences your mood</p>
            <div className="space-y-6 mt-4">
              {[
                {
                  title: "Tag Impact",
                  description: `High correlation between "${analytics.tagFrequencies[0]?.tag || "None"}" and mood scores`,
                  value: analytics.tagFrequencies[0]?.percentage || 0,
                },
                {
                  title: "Entry Consistency",
                  description: `Regular logging correlates with ${analytics.moodTrend} mood`,
                  value: analytics.streakDays * 10,
                },
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  className="p-5 border border-gray-200 rounded-xl bg-gray-50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2 }}
                >
                  <h4 className="font-semibold text-lg mb-2">{item.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                  <Progress value={Math.min(item.value, 100)} className="progress">
                    <div className="progress-bar" style={{ width: `${Math.min(item.value, 100)}%` }} />
                  </Progress>
                </motion.div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}