import React, { useState } from 'react';
import { Layout } from '../pages/Layout';
import { Bell, Zap, Heart, Apple, Moon, Dumbbell, Brain, Shield, Umbrella, Calendar, User, ArrowRight, TrendingUp, Clock, Bookmark, Share2, X, Play, ExternalLink, ThumbsUp, Eye, MessageCircle, Star, ChevronRight, Download, Printer, File, Sparkles, Target, Activity, Leaf, Droplets } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../ui/card';
import { Button } from '../../../ui/button';

type HealthCategory = "Nutrition" | "Sleep" | "Exercise" | "Mental Health" | "Prevention" | "Hydration";

type VideoResource = {
  id: string;
  title: string;
  duration: string;
};

type ResourceType =
  | "PDF"
  | "Article"
  | "Recipe"
  | "Audio"
  | "Tool"
  | "Video"
  | "Chart"
  | "Checklist"
  | "Guide"
  | "Tracker"
  | "Journal";

type HealthResource = {
  type: ResourceType;
  title: string;
  description: string;
  url: string;
};

type HealthTip = {
  id: number;
  category: HealthCategory;
  title: string;
  description: string;
  fullContent: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  borderColor: string;
  readTime: string;
  trending: boolean;
  featured: boolean;
  videos: VideoResource[];
  resources: HealthResource[];
  stats: {
    likes: number;
    views: number;
    shares: number;
    rating: number;
  };
};

type CategoryFilter = {
  id: string;
  name: string;
  icon: LucideIcon;
  count: number;
};

const HealthTips = () => {
  const [savedTips, setSavedTips] = useState<number[]>([]);
  const [likedTips, setLikedTips] = useState<number[]>([]);
  const [selectedTip, setSelectedTip] = useState<HealthTip | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // YouTube video IDs
  const videoMap: Record<HealthCategory, VideoResource[]> = {
    "Nutrition": [
      { id: "17s5Ocsp7ko", title: "How to make healthy eating unbelievably easy", duration: "13:37" },
      { id: "UcNyFqMb1Qc", title: "BEGINNER'S GUIDE TO HEALTHY EATING", duration: "9:18" }
    ],
    "Sleep": [
      { id: "nm1Tx6t92bI", title: "The brain benefits of deep sleep", duration: "5:55" },
      { id: "aXflBZXAucQ", title: "Sleep Better with These Simple Tips", duration: "8:45" }
    ],
    "Exercise": [
      { id: "cHqPh_FyP54", title: "Full Body Strength Workout for Beginners", duration: "14:22" },
      { id: "mlV1M6_ufoY", title: "The Scientific Benefits of Strength Training", duration: "11:34" }
    ],
    "Mental Health": [
      { id: "ssss7V1_eyA", title: "Mindfulness for Anxiety and Stress", duration: "16:28" },
      { id: "e9dZQelULDk", title: "5 Minute Mindfulness Meditation", duration: "5:00" }
    ],
    "Prevention": [
      { id: "B1xdGxSMRno", title: "Preventive Healthcare - Why It Matters", duration: "7:22" },
      { id: "7V-5T7VQQs4", title: "Health Screenings You Shouldn't Skip", duration: "9:15" }
    ],
    "Hydration": [
      { id: "tH6g2kq7lpw", title: "Why Drinking Water Is So Important", duration: "10:08" },
      { id: "QIN5zeCQOWQ", title: "The Benefits of Proper Hydration", duration: "7:52" }
    ]
  };

  // Additional resources for each category
  const additionalResources: Record<HealthCategory, HealthResource[]> = {
    "Nutrition": [
      { type: "PDF", title: "Plant-Based Diet Guide", description: "Complete guide to transitioning to plant-based eating", url: "#" },
      { type: "Article", title: "Superfoods List", description: "Top 25 superfoods for optimal health", url: "#" },
      { type: "Recipe", title: "Healthy Meal Plans", description: "7-day healthy eating plan", url: "#" }
    ],
    "Sleep": [
      { type: "PDF", title: "Sleep Hygiene Checklist", description: "Complete checklist for better sleep", url: "#" },
      { type: "Audio", title: "Sleep Meditation", description: "Guided meditation for better sleep", url: "#" },
      { type: "Tool", title: "Sleep Tracker", description: "Downloadable sleep tracking sheet", url: "#" }
    ],
    "Exercise": [
      { type: "PDF", title: "Workout Plans", description: "Beginner to advanced workout routines", url: "#" },
      { type: "Video", title: "Form Guide", description: "Proper exercise form techniques", url: "#" },
      { type: "Chart", title: "Progress Tracker", description: "Track your fitness journey", url: "#" }
    ],
    "Mental Health": [
      { type: "PDF", title: "Mindfulness Exercises", description: "Daily mindfulness practices", url: "#" },
      { type: "Audio", title: "Guided Meditations", description: "Collection of meditation sessions", url: "#" },
      { type: "Journal", title: "Mental Health Tracker", description: "Daily mood and wellness journal", url: "#" }
    ],
    "Prevention": [
      { type: "PDF", title: "Screening Schedule", description: "Age-appropriate health screenings", url: "#" },
      { type: "Checklist", title: "Preventive Care Checklist", description: "Annual health maintenance tasks", url: "#" },
      { type: "Guide", title: "Vaccination Schedule", description: "Recommended immunization timeline", url: "#" }
    ],
    "Hydration": [
      { type: "PDF", title: "Hydration Guide", description: "Complete water intake calculator", url: "#" },
      { type: "Tracker", title: "Water Intake Tracker", description: "Daily hydration monitoring sheet", url: "#" },
      { type: "Recipe", title: "Infused Water Recipes", description: "Healthy flavored water ideas", url: "#" }
    ]
  };

  const healthTips: HealthTip[] = [
    {
      id: 1,
      category: "Nutrition",
      title: "Incorporate more plant-based foods into your diet",
      description: "Aim to fill half your plate with fruits and vegetables at each meal. Plant foods are rich in fiber, vitamins, and antioxidants that help reduce inflammation and prevent chronic disease.",
      fullContent: `Eating a plant-based diet is one of the most powerful steps you can take for your health...`,
      icon: Apple,
      color: "from-emerald-400 to-green-500",
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-100",
      borderColor: "border-emerald-200",
      readTime: "8 min read",
      trending: true,
      featured: true,
      videos: videoMap.Nutrition,
      resources: additionalResources.Nutrition,
      stats: {
        likes: 1247,
        views: 15432,
        shares: 423,
        rating: 4.8
      }
    },
    {
      id: 2,
      category: "Sleep",
      title: "Establish a consistent sleep schedule",
      description: "Try to go to bed and wake up at the same time every day, even on weekends. This helps regulate your body's internal clock and improves sleep quality.",
      fullContent: `Maintaining a consistent sleep schedule is crucial for optimal health and well-being...`,
      icon: Moon,
      color: "from-indigo-400 to-purple-500",
      bgColor: "bg-gradient-to-br from-indigo-50 to-purple-100",
      borderColor: "border-indigo-200",
      readTime: "10 min read",
      trending: false,
      featured: false,
      videos: videoMap.Sleep,
      resources: additionalResources.Sleep,
      stats: {
        likes: 892,
        views: 11245,
        shares: 287,
        rating: 4.6
      }
    },
    {
      id: 3,
      category: "Exercise",
      title: "Incorporate strength training twice weekly",
      description: "Building muscle mass helps increase metabolism, improve bone density, and maintain functional independence as you age.",
      fullContent: `Strength training is not just for athletes or bodybuilders...`,
      icon: Dumbbell,
      color: "from-amber-400 to-orange-500",
      bgColor: "bg-gradient-to-br from-amber-50 to-orange-100",
      borderColor: "border-amber-200",
      readTime: "12 min read",
      trending: true,
      featured: false,
      videos: videoMap.Exercise,
      resources: additionalResources.Exercise,
      stats: {
        likes: 1567,
        views: 18923,
        shares: 512,
        rating: 4.7
      }
    },
    {
      id: 4,
      category: "Mental Health",
      title: "Practice mindfulness for 10 minutes daily",
      description: "Regular mindfulness meditation can reduce stress, improve focus, and help manage anxiety and depression symptoms.",
      fullContent: `Mindfulness is the practice of being fully present and engaged in the current moment...`,
      icon: Brain,
      color: "from-blue-400 to-cyan-500",
      bgColor: "bg-gradient-to-br from-blue-50 to-cyan-100",
      borderColor: "border-blue-200",
      readTime: "9 min read",
      trending: false,
      featured: true,
      videos: videoMap["Mental Health"],
      resources: additionalResources["Mental Health"],
      stats: {
        likes: 2034,
        views: 24567,
        shares: 678,
        rating: 4.9
      }
    },
    {
      id: 5,
      category: "Prevention",
      title: "Stay up-to-date with preventive screenings",
      description: "Regular check-ups and age-appropriate screenings can detect health issues before they become serious problems.",
      fullContent: `Preventive healthcare is the cornerstone of long-term wellness...`,
      icon: Shield,
      color: "from-rose-400 to-red-500",
      bgColor: "bg-gradient-to-br from-rose-50 to-red-100",
      borderColor: "border-rose-200",
      readTime: "11 min read",
      trending: true,
      featured: false,
      videos: videoMap.Prevention,
      resources: additionalResources.Prevention,
      stats: {
        likes: 987,
        views: 13456,
        shares: 345,
        rating: 4.5
      }
    },
    {
      id: 6,
      category: "Hydration",
      title: "Drink water throughout the day",
      description: "Proper hydration supports all bodily functions, helps maintain energy levels, and improves skin health.",
      fullContent: `Water is the essence of life, and proper hydration is fundamental to every function...`,
      icon: Umbrella,
      color: "from-sky-400 to-blue-500",
      bgColor: "bg-gradient-to-br from-sky-50 to-blue-100",
      borderColor: "border-sky-200",
      readTime: "7 min read",
      trending: false,
      featured: false,
      videos: videoMap.Hydration,
      resources: additionalResources.Hydration,
      stats: {
        likes: 765,
        views: 9876,
        shares: 234,
        rating: 4.4
      }
    },
  ];

  const categories: CategoryFilter[] = [
    { id: 'all', name: 'All Tips', icon: Sparkles, count: healthTips.length },
    { id: 'Nutrition', name: 'Nutrition', icon: Leaf, count: healthTips.filter(tip => tip.category === 'Nutrition').length },
    { id: 'Sleep', name: 'Sleep', icon: Moon, count: healthTips.filter(tip => tip.category === 'Sleep').length },
    { id: 'Exercise', name: 'Exercise', icon: Activity, count: healthTips.filter(tip => tip.category === 'Exercise').length },
    { id: 'Mental Health', name: 'Mental Health', icon: Brain, count: healthTips.filter(tip => tip.category === 'Mental Health').length },
    { id: 'Prevention', name: 'Prevention', icon: Shield, count: healthTips.filter(tip => tip.category === 'Prevention').length },
    { id: 'Hydration', name: 'Hydration', icon: Droplets, count: healthTips.filter(tip => tip.category === 'Hydration').length },
  ];

  const notifications = [
    {
      id: 1,
      title: "Flu Season Alert",
      message: "Flu season is approaching. Remember to schedule your annual flu shot to stay protected.",
      date: "2 days ago",
      priority: "high",
      icon: "🦠"
    },
    {
      id: 2,
      title: "Heat Wave Safety",
      message: "A heat wave is expected this weekend. Stay hydrated and avoid outdoor activities during peak hours.",
      date: "Yesterday",
      priority: "medium",
      icon: "🌡️"
    },
    {
      id: 3,
      title: "New Health Guideline",
      message: "Updated guidelines for blood pressure management have been released. Check if these changes affect your care.",
      date: "Just now",
      priority: "low",
      icon: "📋"
    },
  ];

  const healthCalendar = [
    {
      id: 1,
      month: "MAY",
      day: "15",
      title: "Annual Check-up",
      description: "Dr. Johnson - 10:00 AM",
      type: "checkup"
    },
    {
      id: 2,
      month: "MAY",
      day: "22",
      title: "Dental Cleaning",
      description: "Dr. Smith - 2:30 PM",
      type: "dental"
    },
    {
      id: 3,
      month: "JUN",
      day: "05",
      title: "Vaccination Due",
      description: "COVID Booster",
      type: "vaccination"
    },
  ];

  const filteredTips = activeCategory === 'all' 
    ? healthTips 
    : healthTips.filter(tip => tip.category === activeCategory);

  const trendingTips = healthTips.filter(tip => tip.trending);
  const featuredTips = healthTips.filter(tip => tip.featured);

  const toggleSaveTip = (tipId: number) => {
    setSavedTips(prev => 
      prev.includes(tipId) 
        ? prev.filter(id => id !== tipId)
        : [...prev, tipId]
    );
  };

  const toggleLikeTip = (tipId: number) => {
    setLikedTips(prev => 
      prev.includes(tipId) 
        ? prev.filter(id => id !== tipId)
        : [...prev, tipId]
    );
  };

  const openTipModal = (tip: HealthTip) => {
    setSelectedTip(tip);
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeTipModal = () => {
    setIsModalOpen(false);
    setSelectedTip(null);
    document.body.style.overflow = 'unset';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-400 bg-gradient-to-r from-red-50 to-red-100';
      case 'medium': return 'border-l-amber-400 bg-gradient-to-r from-amber-50 to-amber-100';
      case 'low': return 'border-l-blue-400 bg-gradient-to-r from-blue-50 to-blue-100';
      default: return 'border-l-gray-400 bg-gradient-to-r from-gray-50 to-gray-100';
    }
  };

  const getCalendarColor = (type: string) => {
    switch (type) {
      case 'checkup': return 'bg-gradient-to-br from-emerald-400 to-green-500';
      case 'dental': return 'bg-gradient-to-br from-blue-400 to-cyan-500';
      case 'vaccination': return 'bg-gradient-to-br from-purple-400 to-pink-500';
      case 'lab': return 'bg-gradient-to-br from-amber-400 to-orange-500';
      default: return 'bg-gradient-to-br from-gray-400 to-gray-500';
    }
  };

  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case 'PDF': return <Download className="h-4 w-4" />;
      case 'Article': return <Bookmark className="h-4 w-4" />;
      case 'Recipe': return <Heart className="h-4 w-4" />;
      case 'Audio': return <Play className="h-4 w-4" />;
      case 'Video': return <Play className="h-4 w-4" />;
      case 'Tool': return <Dumbbell className="h-4 w-4" />;
      case 'Chart': return <TrendingUp className="h-4 w-4" />;
      case 'Checklist': return <Calendar className="h-4 w-4" />;
      case 'Guide': return <Bookmark className="h-4 w-4" />;
      case 'Tracker': return <TrendingUp className="h-4 w-4" />;
      case 'Journal': return <Bookmark className="h-4 w-4" />;
      default: return <File className="h-4 w-4" />;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/30 mt-8">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-200/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200/10 rounded-full blur-3xl"></div>
        </div>

        {/* Hero Section */}
        <div className="relative py-20">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-emerald-600/10 backdrop-blur-sm"></div>
          <div className="relative container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-2xl px-4 py-2 mb-6 border border-white/50 shadow-lg">
              <Zap className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Daily Wellness Guidance
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
              Transform Your{' '}
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 bg-clip-text text-transparent">
                Health Journey
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Discover personalized health recommendations, expert tips, and wellness guidance 
              to help you achieve your best self.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              {[
                { number: "50+", label: "Expert Tips", icon: Sparkles },
                { number: "24/7", label: "Alerts", icon: Bell },
                { number: "100%", label: "Personalized", icon: Target },
                { number: "Free", label: "Forever", icon: Heart }
              ].map((stat, index) => (
                <div key={index} className="text-center group">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-white/80 backdrop-blur-md rounded-xl shadow-lg mb-3 group-hover:scale-110 transition-transform duration-300">
                    <stat.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{stat.number}</div>
                  <div className="text-gray-600 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Categories Sidebar */}
            <div className="lg:col-span-1">
              <Card className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 sticky top-24">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl">
                    <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
                    Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setActiveCategory(category.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-300 group ${
                        activeCategory === category.id
                          ? 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 shadow-md'
                          : 'hover:bg-gray-50/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          activeCategory === category.id 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          <category.icon className="h-4 w-4" />
                        </div>
                        <span className={`font-medium ${
                          activeCategory === category.id ? 'text-blue-700' : 'text-gray-700'
                        }`}>
                          {category.name}
                        </span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        activeCategory === category.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {category.count}
                      </span>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Search & Filter */}
              <div className="mb-8">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 p-2">
                  <div className="flex items-center">
                    <input
                      type="text"
                      placeholder="🔍 Search health tips, categories, or topics..."
                      className="w-full pl-4 pr-6 py-4 bg-transparent border-none focus:ring-0 text-gray-900 placeholder-gray-500 outline-none text-lg"
                    />
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:scale-105">
                      Search
                    </Button>
                  </div>
                </div>
              </div>

              {/* Featured Tips */}
              {featuredTips.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg">
                      <Zap className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900">Featured Health Tips</h2>
                  </div>
                  
                  <div className="grid gap-6">
                    {featuredTips.map((tip) => (
                      <Card key={tip.id} className={`${tip.bgColor} backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border ${tip.borderColor} hover:shadow-3xl transition-all duration-500 group`}>
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className={`p-3 rounded-xl bg-gradient-to-r ${tip.color} shadow-lg`}>
                                <tip.icon className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                  {tip.category}
                                </span>
                                <CardTitle className="text-xl mt-1 text-gray-900 group-hover:text-blue-600 transition-colors">
                                  {tip.title}
                                </CardTitle>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => toggleLikeTip(tip.id)}
                                className={`rounded-xl ${likedTips.includes(tip.id) ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500'}`}
                              >
                                <Heart className="h-4 w-4" fill={likedTips.includes(tip.id) ? "currentColor" : "none"} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => toggleSaveTip(tip.id)}
                                className={`rounded-xl ${savedTips.includes(tip.id) ? 'text-blue-500 bg-blue-50' : 'text-gray-400 hover:text-blue-500'}`}
                              >
                                <Bookmark className="h-4 w-4" fill={savedTips.includes(tip.id) ? "currentColor" : "none"} />
                              </Button>
                            </div>
                          </div>
                          
                          <CardContent className="p-0">
                            <p className="text-gray-700 text-lg leading-relaxed mb-4">
                              {tip.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center bg-white/80 px-3 py-1 rounded-full">
                                  <Clock className="h-4 w-4 mr-1" />
                                  <span>{tip.readTime}</span>
                                </div>
                                <div className="flex items-center bg-white/80 px-3 py-1 rounded-full">
                                  <Heart className="h-3 w-3 mr-1" />
                                  <span>{tip.stats.likes}</span>
                                </div>
                                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-xs font-bold">
                                  ⭐ Featured
                                </span>
                              </div>
                              <Button 
                                onClick={() => openTipModal(tip)}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl font-bold hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                              >
                                Learn More
                                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                              </Button>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Tips */}
              {trendingTips.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-r from-orange-400 to-red-400 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900">Trending Now</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {trendingTips.map((tip) => (
                      <Card key={tip.id} className={`${tip.bgColor} backdrop-blur-sm rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border ${tip.borderColor} group hover:scale-105`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between mb-3">
                            <span className="bg-gradient-to-r from-orange-400 to-red-400 text-white px-3 py-1 rounded-full text-xs font-bold">
                              🔥 Trending
                            </span>
                            <div className="flex items-center gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => toggleLikeTip(tip.id)}
                                className={`rounded-xl ${likedTips.includes(tip.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                              >
                                <Heart className="h-4 w-4" fill={likedTips.includes(tip.id) ? "currentColor" : "none"} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => toggleSaveTip(tip.id)}
                                className={`rounded-xl ${savedTips.includes(tip.id) ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}
                              >
                                <Bookmark className="h-4 w-4" fill={savedTips.includes(tip.id) ? "currentColor" : "none"} />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r ${tip.color}`}>
                              <tip.icon className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">
                              {tip.category}
                            </span>
                          </div>
                          <CardTitle className="text-lg leading-tight text-gray-900 group-hover:text-blue-600 transition-colors">
                            {tip.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pb-4">
                          <p className="text-gray-600 text-sm">{tip.description}</p>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center pt-0">
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>{tip.readTime}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Heart className="h-3 w-3" />
                              <span>{tip.stats.likes}</span>
                            </div>
                          </div>
                          <Button 
                            onClick={() => openTipModal(tip)}
                            variant="ghost" 
                            className="text-blue-600 hover:text-blue-700 p-0 hover:bg-transparent group text-sm font-medium"
                          >
                            Read More
                            <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* All Health Tips Grid */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-black text-gray-900">Health Tips</h3>
                  <span className="text-sm text-gray-500">
                    {filteredTips.length} tips found
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredTips.map((tip) => (
                    <Card key={tip.id} className={`${tip.bgColor} backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden border ${tip.borderColor} group hover:scale-105`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r ${tip.color}`}>
                              <tip.icon className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">
                              {tip.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => toggleLikeTip(tip.id)}
                              className={`rounded-xl ${likedTips.includes(tip.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                            >
                              <Heart className="h-4 w-4" fill={likedTips.includes(tip.id) ? "currentColor" : "none"} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => toggleSaveTip(tip.id)}
                              className={`rounded-xl ${savedTips.includes(tip.id) ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}
                            >
                              <Bookmark className="h-4 w-4" fill={savedTips.includes(tip.id) ? "currentColor" : "none"} />
                            </Button>
                          </div>
                        </div>
                        <CardTitle className="text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                          {tip.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pb-4">
                        <p className="text-gray-600 text-sm">{tip.description}</p>
                      </CardContent>
                      <CardFooter className="flex justify-between items-center pt-0">
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            <span>{tip.readTime}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            <span>{tip.stats.likes}</span>
                          </div>
                        </div>
                        <Button 
                          onClick={() => openTipModal(tip)}
                          variant="ghost" 
                          className="text-blue-600 hover:text-blue-700 p-0 hover:bg-transparent group text-sm font-medium"
                        >
                          Read More
                          <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Load More */}
              <div className="text-center">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                  Load More Tips
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Modal for Health Tip Details */}
        {isModalOpen && selectedTip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="relative bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className={`bg-gradient-to-r ${selectedTip.color} p-8 text-white relative flex-shrink-0`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
                
                <div className="relative flex items-start justify-between mb-6">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-4 rounded-2xl bg-white/20 backdrop-blur-sm mt-1">
                      <selectedTip.icon className="h-8 w-8" />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-semibold uppercase tracking-wider opacity-90">
                        {selectedTip.category}
                      </span>
                      <h2 className="text-3xl font-bold mt-2 leading-tight">{selectedTip.title}</h2>
                      <p className="text-white/90 mt-3 text-lg leading-relaxed">{selectedTip.description}</p>
                    </div>
                  </div>
                  <Button
                    onClick={closeTipModal}
                    variant="ghost"
                    size="lg"
                    className="text-white hover:bg-white/20 rounded-xl p-3 flex-shrink-0 ml-4"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                </div>
                
                <div className="relative flex items-center gap-6 flex-wrap">
                  <div className="flex items-center text-lg bg-white/20 px-3 py-1 rounded-full">
                    <Clock className="h-5 w-5 mr-2" />
                    <span>{selectedTip.readTime}</span>
                  </div>
                  {selectedTip.trending && (
                    <span className="bg-white/20 px-4 py-2 rounded-full text-sm font-bold">
                      🔥 Trending
                    </span>
                  )}
                  {selectedTip.featured && (
                    <span className="bg-white/20 px-4 py-2 rounded-full text-sm font-bold">
                      ⭐ Featured
                    </span>
                  )}
                  <div className="flex items-center gap-4 ml-auto">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => toggleLikeTip(selectedTip.id)}
                      className={`text-white hover:bg-white/20 rounded-xl ${likedTips.includes(selectedTip.id) ? 'bg-white/30' : ''}`}
                    >
                      <Heart className="h-5 w-5 mr-2" fill={likedTips.includes(selectedTip.id) ? "currentColor" : "none"} />
                      {selectedTip.stats.likes + (likedTips.includes(selectedTip.id) ? 1 : 0)}
                    </Button>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                      <Eye className="h-4 w-4" />
                      <span>{selectedTip.stats.views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                      <Star className="h-4 w-4" />
                      <span>{selectedTip.stats.rating}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-8">
                  {/* Video Section */}
                  <div className="mb-12">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Play className="h-6 w-6 text-blue-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">Educational Videos</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      {selectedTip.videos.map((video, index) => (
                        <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg">
                          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 mb-4 shadow-lg">
                            <iframe
                              src={`https://www.youtube.com/embed/${video.id}`}
                              title={video.title}
                              className="absolute inset-0 w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">{video.title}</h4>
                              <p className="text-sm text-gray-500">Duration: {video.duration}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700 ml-2"
                              onClick={() => window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Detailed Content */}
                  <div className="mb-12">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Bookmark className="h-6 w-6 text-green-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">Detailed Guide</h3>
                    </div>
                    <div className="prose prose-lg max-w-none text-gray-700">
                      <p className="text-gray-700 leading-relaxed mb-6 text-lg">
                        {selectedTip.fullContent}
                      </p>
                    </div>
                  </div>

                  {/* Additional Resources */}
                  {selectedTip.resources && (
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Download className="h-6 w-6 text-purple-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Additional Resources</h3>
                      </div>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {selectedTip.resources.map((resource, index) => (
                          <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg group">
                            <div className="flex items-start gap-3">
                              <div className="p-2 rounded-xl bg-blue-100 text-blue-600 group-hover:scale-110 transition-transform">
                                {getResourceIcon(resource.type)}
                              </div>
                              <div className="flex-1">
                                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                                  {resource.type}
                                </span>
                                <h4 className="font-semibold text-gray-900 mt-1 mb-2">{resource.title}</h4>
                                <p className="text-sm text-gray-600 mb-3">{resource.description}</p>
                                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 p-0 text-sm group-hover:underline">
                                  Download
                                  <Download className="ml-1 h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-gray-200 p-6 bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="ghost" 
                      onClick={() => toggleLikeTip(selectedTip.id)}
                      className={`rounded-xl ${likedTips.includes(selectedTip.id) ? 'text-red-500 bg-red-50' : 'text-gray-600 hover:text-red-500'}`}
                    >
                      <Heart className="h-5 w-5 mr-2" fill={likedTips.includes(selectedTip.id) ? "currentColor" : "none"} />
                      {likedTips.includes(selectedTip.id) ? 'Liked' : 'Like Tip'}
                    </Button>
                    <Button 
                      variant="ghost" 
                      onClick={() => toggleSaveTip(selectedTip.id)}
                      className={`rounded-xl ${savedTips.includes(selectedTip.id) ? 'text-blue-500 bg-blue-50' : 'text-gray-600 hover:text-blue-500'}`}
                    >
                      <Bookmark className="h-5 w-5 mr-2" fill={savedTips.includes(selectedTip.id) ? "currentColor" : "none"} />
                      {savedTips.includes(selectedTip.id) ? 'Saved' : 'Save Tip'}
                    </Button>
                    <Button variant="ghost" className="rounded-xl text-gray-600 hover:text-gray-700">
                      <Share2 className="h-5 w-5 mr-2" />
                      Share
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline" 
                      className="rounded-xl border-gray-300 hover:border-gray-400"
                      onClick={closeTipModal}
                    >
                      Close
                    </Button>
                    <Button 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl font-bold hover:shadow-lg transition-all duration-300"
                    >
                      Mark as Read
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HealthTips;