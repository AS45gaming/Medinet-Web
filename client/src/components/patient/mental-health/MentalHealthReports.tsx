import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../ui/card"
import { Button } from "../../../ui/button"
import { Badge } from "../../../ui/badge"
import { Progress } from "../../../ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs"
import { FileText, Download, Calendar, TrendingUp, Target, Heart, Sparkles, BarChart3, Users, Clock } from "lucide-react"

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("monthly")
  const [selectedReport, setSelectedReport] = useState("comprehensive")
  const [isGenerating, setIsGenerating] = useState(false)

  const reportData = {
    moodAverage: 3.8,
    sessionsCompleted: 8,
    goalsAchieved: 6,
    totalGoals: 10,
    improvementRate: 23,
    consistencyScore: 85,
  }

  const generateReport = () => {
    setIsGenerating(true)
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false)
      console.log("Generating report...")
    }, 2000)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-700 bg-clip-text text-transparent">
                  Mental Health Reports
                </h1>
                <p className="text-gray-600 text-lg mt-1">Track and analyze your mental wellness journey</p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl border border-blue-200">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Last updated: Today</span>
          </div>
        </div>
      </div>

      {/* Report Configuration */}
      <Card className="bg-gradient-to-br from-white to-blue-50/50 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-2xl text-gray-900">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            Generate New Report
          </CardTitle>
          <CardDescription className="text-base">Create customized reports to track your mental health progress</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                Report Type
              </label>
              <Select value={selectedReport} onValueChange={setSelectedReport}>
                <SelectTrigger className="h-12 border-2 border-gray-200 hover:border-blue-300 transition-colors rounded-xl">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2">
                  <SelectItem value="comprehensive" className="rounded-lg py-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Comprehensive Report
                    </div>
                  </SelectItem>
                  <SelectItem value="mood-only" className="rounded-lg py-3">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Mood Analysis Only
                    </div>
                  </SelectItem>
                  <SelectItem value="session-summary" className="rounded-lg py-3">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Session Summary
                    </div>
                  </SelectItem>
                  <SelectItem value="progress-tracking" className="rounded-lg py-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Progress Tracking
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                Time Period
              </label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="h-12 border-2 border-gray-200 hover:border-blue-300 transition-colors rounded-xl">
                  <SelectValue placeholder="Select time period" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2">
                  <SelectItem value="weekly" className="rounded-lg py-3">Last Week</SelectItem>
                  <SelectItem value="monthly" className="rounded-lg py-3">Last Month</SelectItem>
                  <SelectItem value="quarterly" className="rounded-lg py-3">Last 3 Months</SelectItem>
                  <SelectItem value="yearly" className="rounded-lg py-3">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                onClick={generateReport} 
                disabled={isGenerating}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Generate Report
                  </div>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="grid w-full grid-cols-4 p-2 bg-gray-100/80 rounded-2xl border">
          <TabsTrigger 
            value="overview" 
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-700 transition-all"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="mood" 
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-pink-700 transition-all"
          >
            Mood Analysis
          </TabsTrigger>
          <TabsTrigger 
            value="sessions" 
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-green-700 transition-all"
          >
            Session Progress
          </TabsTrigger>
          <TabsTrigger 
            value="goals" 
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-purple-700 transition-all"
          >
            Goals & Achievements
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200 hover:shadow-lg transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-semibold text-pink-800">Average Mood</CardTitle>
                <div className="p-2 bg-pink-100 rounded-lg group-hover:scale-110 transition-transform">
                  <Heart className="h-4 w-4 text-pink-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-pink-700 mb-2">{reportData.moodAverage}/5</div>
                <div className="flex items-center gap-1 text-sm">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 font-medium">+0.3</span>
                  <span className="text-gray-600">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-lg transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-semibold text-blue-800">Sessions Completed</CardTitle>
                <div className="p-2 bg-blue-100 rounded-lg group-hover:scale-110 transition-transform">
                  <Calendar className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-700 mb-2">{reportData.sessionsCompleted}</div>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  This month
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200 hover:shadow-lg transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-semibold text-purple-800">Goals Achieved</CardTitle>
                <div className="p-2 bg-purple-100 rounded-lg group-hover:scale-110 transition-transform">
                  <Target className="h-4 w-4 text-purple-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-700 mb-2">
                  {reportData.goalsAchieved}<span className="text-xl text-gray-600">/{reportData.totalGoals}</span>
                </div>
                <Progress 
                  value={(reportData.goalsAchieved / reportData.totalGoals) * 100} 
                  className="h-2 bg-purple-200 [&>div]:bg-gradient-to-r from-purple-500 to-violet-600"
                />
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-lg transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-semibold text-green-800">Improvement Rate</CardTitle>
                <div className="p-2 bg-green-100 rounded-lg group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-700 mb-2">+{reportData.improvementRate}%</div>
                <p className="text-sm text-gray-600">Overall progress</p>
              </CardContent>
            </Card>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-2 border-gray-100 hover:border-blue-200 transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50/50 rounded-t-lg border-b">
                <CardTitle className="text-xl text-gray-900">Progress Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Heart className="h-4 w-4 text-blue-600" />
                      </div>
                      <span className="font-medium text-gray-700">Mood Consistency</span>
                    </div>
                    <span className="font-semibold text-blue-700">{reportData.consistencyScore}%</span>
                  </div>
                  <Progress 
                    value={reportData.consistencyScore} 
                    className="h-3 [&>div]:bg-gradient-to-r from-blue-500 to-cyan-500"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Calendar className="h-4 w-4 text-green-600" />
                      </div>
                      <span className="font-medium text-gray-700">Session Attendance</span>
                    </div>
                    <span className="font-semibold text-green-700">100%</span>
                  </div>
                  <Progress 
                    value={100} 
                    className="h-3 [&>div]:bg-gradient-to-r from-green-500 to-emerald-500"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Target className="h-4 w-4 text-purple-600" />
                      </div>
                      <span className="font-medium text-gray-700">Goal Completion</span>
                    </div>
                    <span className="font-semibold text-purple-700">60%</span>
                  </div>
                  <Progress 
                    value={60} 
                    className="h-3 [&>div]:bg-gradient-to-r from-purple-500 to-violet-500"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-green-200 transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-green-50/50 rounded-t-lg border-b">
                <CardTitle className="text-xl text-gray-900">Key Insights</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 hover:scale-105 transition-transform duration-200">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-green-900 mb-1">Positive Trend</p>
                    <p className="text-sm text-green-700">Your mood has steadily improved over the past month with consistent progress</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 hover:scale-105 transition-transform duration-200">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-blue-900 mb-1">Consistent Engagement</p>
                    <p className="text-sm text-blue-700">Perfect attendance at therapy sessions shows strong commitment</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border border-purple-200 hover:scale-105 transition-transform duration-200">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Target className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-purple-900 mb-1">Goal Progress</p>
                    <p className="text-sm text-purple-700">60% of therapeutic goals achieved ahead of schedule</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mood" className="space-y-8">
          <Card className="border-2 border-pink-100 bg-gradient-to-br from-pink-50/50 to-rose-50/50">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-pink-100 rounded-lg">
                  <Heart className="h-6 w-6 text-pink-600" />
                </div>
                Mood Analysis Report
              </CardTitle>
              <CardDescription className="text-base">Detailed breakdown of your emotional patterns and trends</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-white rounded-2xl border-2 border-pink-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl font-bold text-green-600 mb-2">{reportData.moodAverage}/5</div>
                  <div className="text-sm text-gray-600 font-medium">Average Mood</div>
                </div>
                <div className="text-center p-6 bg-white rounded-2xl border-2 border-blue-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl font-bold text-blue-600 mb-2">85%</div>
                  <div className="text-sm text-gray-600 font-medium">Positive Days</div>
                </div>
                <div className="text-center p-6 bg-white rounded-2xl border-2 border-purple-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl font-bold text-purple-600 mb-2">7</div>
                  <div className="text-sm text-gray-600 font-medium">Tracking Streak</div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-lg text-gray-900">Most Common Mood Tags</h4>
                <div className="flex flex-wrap gap-3">
                  <Badge className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-sm">
                    Calm (45%)
                  </Badge>
                  <Badge className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-0 shadow-sm">
                    Focused (32%)
                  </Badge>
                  <Badge className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-600 text-white border-0 shadow-sm">
                    Energetic (28%)
                  </Badge>
                  <Badge className="px-4 py-2 bg-gradient-to-r from-purple-500 to-violet-600 text-white border-0 shadow-sm">
                    Grateful (25%)
                  </Badge>
                  <Badge className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white border-0 shadow-sm">
                    Motivated (22%)
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-8">
          <Card className="border-2 border-green-100 bg-gradient-to-br from-green-50/50 to-emerald-50/50">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                Session Progress Report
              </CardTitle>
              <CardDescription className="text-base">Your therapy session attendance and therapeutic outcomes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="font-semibold text-lg text-gray-900">Session Statistics</h4>
                  <div className="space-y-4">
                    {[
                      { label: "Total Sessions", value: "8", icon: Calendar, color: "blue" },
                      { label: "Attendance Rate", value: "100%", icon: TrendingUp, color: "green" },
                      { label: "Average Duration", value: "50 minutes", icon: Clock, color: "purple" },
                      { label: "Preferred Session Type", value: "Video", icon: Users, color: "pink" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white rounded-xl border-2 border-gray-100 hover:border-gray-200 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 bg-${item.color}-100 rounded-lg`}>
                            <item.icon className={`h-4 w-4 text-${item.color}-600`} />
                          </div>
                          <span className="font-medium text-gray-700">{item.label}</span>
                        </div>
                        <span className={`font-semibold text-${item.color}-700`}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="font-semibold text-lg text-gray-900">Therapeutic Progress</h4>
                  <div className="space-y-5">
                    {[
                      { skill: "Anxiety Management", progress: 75, color: "blue" },
                      { skill: "Coping Strategies", progress: 80, color: "green" },
                      { skill: "Communication Skills", progress: 65, color: "purple" }
                    ].map((item, index) => (
                      <div key={index} className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-700">{item.skill}</span>
                          <span className={`font-semibold text-${item.color}-700`}>{item.progress}%</span>
                        </div>
                        <Progress 
                          value={item.progress} 
                          className={`h-3 bg-${item.color}-200 [&>div]:bg-gradient-to-r from-${item.color}-500 to-${item.color}-600`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-8">
          <Card className="border-2 border-purple-100 bg-gradient-to-br from-purple-50/50 to-violet-50/50">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Target className="h-6 w-6 text-purple-600" />
                </div>
                Goals & Achievements Report
              </CardTitle>
              <CardDescription className="text-base">Track your therapeutic goals and celebrate your milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="font-semibold text-lg text-gray-900">Completed Goals</h4>
                  <div className="space-y-4">
                    {[
                      { goal: "Practice daily mindfulness", time: "Completed 3 weeks ago" },
                      { goal: "Establish sleep routine", time: "Completed 2 weeks ago" },
                      { goal: "Learn breathing techniques", time: "Completed 1 week ago" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 hover:shadow-md transition-shadow">
                        <div className="h-3 w-3 bg-green-500 rounded-full flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="font-medium text-green-900">{item.goal}</p>
                          <p className="text-sm text-green-700">{item.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="font-semibold text-lg text-gray-900">In Progress Goals</h4>
                  <div className="space-y-4">
                    {[
                      { goal: "Improve social connections", progress: 60 },
                      { goal: "Manage work stress", progress: 40 }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
                        <div className="h-3 w-3 bg-blue-500 rounded-full flex-shrink-0"></div>
                        <div className="flex-1 space-y-3">
                          <p className="font-medium text-blue-900">{item.goal}</p>
                          <div className="flex items-center gap-3">
                            <Progress 
                              value={item.progress} 
                              className="flex-1 h-2 bg-blue-200 [&>div]:bg-gradient-to-r from-blue-500 to-cyan-500"
                            />
                            <span className="text-sm font-medium text-blue-700 min-w-12">{item.progress}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}