import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  Heart, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Stethoscope, 
  UserCheck, 
  MessageCircle, 
  Sparkles,
  Zap,
  TrendingUp,
  Award,
  Bookmark,
  Share2,
  Clock,
  Eye,
  ChevronRight,
  Crown,
  Shield,
  Users2,
  Video,
  Mic,
  Star
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { Input } from "../../../ui/input";
import { Badge } from "../../../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar";
import { useNavigate } from "react-router-dom";

// Enhanced data structures with more details
const supportGroups = [
  {
    id: 1,
    name: 'Anxiety Support Circle',
    description: 'A safe space to share experiences and coping strategies for anxiety disorders and daily challenges.',
    members: 1247,
    category: 'Anxiety',
    meetingTime: 'Tuesdays 7PM ET',
    moderator: 'Dr. Sarah Johnson',
    active: true,
    tags: ['Support', 'Coping', 'Community'],
    image: '/placeholder.svg?height=200&width=300',
    online: 47,
    rating: 4.8
  },
  {
    id: 2,
    name: 'Depression Recovery Network',
    description: 'Supporting each other through the journey of depression recovery with evidence-based strategies.',
    members: 892,
    category: 'Depression',
    meetingTime: 'Sundays 6PM ET',
    moderator: 'Licensed Therapist',
    active: true,
    tags: ['Recovery', 'Hope', 'Support'],
    image: '/placeholder.svg?height=200&width=300',
    online: 32,
    rating: 4.9
  },
  {
    id: 3,
    name: 'Mindfulness & Meditation Hub',
    description: 'Practice mindfulness together and share meditation techniques for mental wellbeing.',
    members: 2156,
    category: 'Wellness',
    meetingTime: 'Daily 8AM ET',
    moderator: 'Mindfulness Coach',
    active: true,
    tags: ['Meditation', 'Mindfulness', 'Peace'],
    image: '/placeholder.svg?height=200&width=300',
    online: 89,
    rating: 4.7
  },
  {
    id: 4,
    name: 'Young Adults Mental Health',
    description: 'Peer support for adults aged 18-30 navigating mental health challenges in modern life.',
    members: 634,
    category: 'Age-Specific',
    meetingTime: 'Fridays 8PM ET',
    moderator: 'Peer Facilitator',
    active: true,
    tags: ['Young Adults', 'Peers', 'Growth'],
    image: '/placeholder.svg?height=200&width=300',
    online: 23,
    rating: 4.6
  },
  {
    id: 5,
    name: 'Sleep & Wellness Community',
    description: 'Share tips and support for better sleep hygiene and overall wellness improvement.',
    members: 122,
    category: 'Wellness',
    meetingTime: 'Wednesdays 9PM ET',
    moderator: 'Sleep Specialist',
    active: true,
    tags: ['Sleep', 'Wellness', 'Health'],
    image: '/placeholder.svg?height=200&width=300',
    online: 15,
    rating: 4.5
  },
  {
    id: 6,
    name: 'Stress Management Warriors',
    description: 'Learn effective techniques for managing daily stress and building resilience.',
    members: 201,
    category: 'Stress',
    meetingTime: 'Mondays 6PM ET',
    moderator: 'Therapist',
    active: true,
    tags: ['Stress', 'Resilience', 'Coping'],
    image: '/placeholder.svg?height=200&width=300',
    online: 18,
    rating: 4.8
  }
];

const forumPosts = {
  patients: [
    {
      id: 1,
      title: 'Tips for managing work-related anxiety?',
      user: 'Anonymous_User',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 23,
      likes: 45,
      timeAgo: '2 hours ago',
      category: 'Anxiety',
      preview: 'I\'ve been struggling with anxiety at work lately, especially during meetings and presentations...',
      content: 'I\'ve been struggling with anxiety at work lately, especially during meetings and presentations. Any tips for managing this in a professional setting?',
      type: 'question',
      userRole: 'Member',
      verified: true
    },
    {
      id: 2,
      title: 'Celebrating small wins in depression recovery',
      user: 'HopefulJourney',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 18,
      likes: 67,
      timeAgo: '4 hours ago',
      category: 'Depression',
      preview: 'Today I managed to get out of bed before noon and made myself breakfast...',
      content: 'Today I managed to get out of bed before noon and made myself breakfast. Small steps matter! What small wins are you celebrating today?',
      type: 'post',
      userRole: 'Active Member',
      verified: true
    },
    {
      id: 3,
      title: 'Meditation apps vs. guided sessions - what works better?',
      user: 'MindfulMike',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 31,
      likes: 29,
      timeAgo: '6 hours ago',
      category: 'Wellness',
      preview: 'I\'ve been trying different meditation approaches and wanted to share my experience...',
      content: 'I\'ve been trying different meditation approaches and wanted to share my experience with various apps and guided sessions. What has worked best for you?',
      type: 'question',
      userRole: 'Wellness Enthusiast',
      verified: false
    }
  ],
  doctors: [
    {
      id: 1,
      title: 'Understanding Anxiety Disorders: A Professional Perspective',
      user: 'Dr. Jennifer Wilson',
      specialty: 'Clinical Psychologist',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 15,
      likes: 45,
      timeAgo: '1 hour ago',
      category: 'Educational',
      preview: 'Common symptoms include persistent worry, restlessness, and physical manifestations...',
      content: 'Understanding Anxiety Disorders: Common symptoms include persistent worry, restlessness, and physical manifestations like rapid heartbeat. Early intervention and proper treatment can make a significant difference.',
      type: 'educational',
      userRole: 'Verified Professional',
      verified: true
    },
    {
      id: 2,
      title: 'The Science Behind Sleep Hygiene and Mental Health',
      user: 'Dr. Michael Chen',
      specialty: 'Psychiatrist',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 22,
      likes: 67,
      timeAgo: '3 hours ago',
      category: 'Educational',
      preview: 'Establishing a consistent sleep schedule is crucial for mental wellbeing...',
      content: 'The Science Behind Sleep Hygiene: Establishing a consistent sleep schedule, creating a relaxing bedtime routine, and limiting screen time before bed can significantly improve mental health outcomes.',
      type: 'educational',
      userRole: 'Sleep Specialist',
      verified: true
    },
    {
      id: 3,
      title: 'Live Q&A: Cognitive Behavioral Therapy Explained',
      user: 'Dr. Sarah Thompson',
      specialty: 'Therapist',
      avatar: '/placeholder.svg?height=40&width=40',
      replies: 34,
      likes: 89,
      timeAgo: '5 hours ago',
      category: 'Q&A',
      preview: 'I\'m here to answer your questions about CBT techniques and their effectiveness...',
      content: 'Live Q&A: I\'m here to answer your questions about cognitive behavioral therapy techniques and their effectiveness in treating depression and anxiety disorders.',
      type: 'qa',
      userRole: 'CBT Expert',
      verified: true
    }
  ]
};

const upcomingEvents = [
  {
    id: 1,
    title: 'Virtual Mental Health Awareness Workshop',
    date: '2024-01-25',
    time: '7:00 PM ET',
    type: 'Workshop',
    attendees: 145,
    host: 'MindWell Community',
    description: 'Learn about mental health stigma and how to be a supportive ally in your community.',
    location: 'Virtual',
    image: '/placeholder.svg?height=200&width=300',
    duration: '2 hours',
    price: 'Free'
  },
  {
    id: 2,
    title: 'Guided Group Meditation Session',
    date: '2024-01-26',
    time: '8:00 AM ET',
    type: 'Meditation',
    attendees: 78,
    host: 'Mindfulness Hub',
    description: 'Start your day with a peaceful 30-minute guided meditation session for clarity and focus.',
    location: 'Virtual',
    image: '/placeholder.svg?height=200&width=300',
    duration: '30 minutes',
    price: 'Free'
  },
  {
    id: 3,
    title: 'Anxiety Coping Strategies Masterclass',
    date: '2024-01-28',
    time: '6:30 PM ET',
    type: 'Webinar',
    attendees: 203,
    host: 'Dr. Sarah Johnson',
    description: 'Learn evidence-based techniques for managing anxiety in daily life from an expert.',
    location: 'Virtual',
    image: '/placeholder.svg?height=200&width=300',
    duration: '1.5 hours',
    price: 'Free'
  }
];

const Community: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'groups' | 'forums' | 'events' | 'chats'>('groups');
  const [searchTerm, setSearchTerm] = useState('');
  const [joinedGroups, setJoinedGroups] = useState<number[]>([]);
  const [likedPosts, setLikedPosts] = useState<number[]>([]);
  const [savedPosts, setSavedPosts] = useState<number[]>([]);
  const [forumSubTab, setForumSubTab] = useState<'patients' | 'doctors'>('patients');

  const handleJoinGroup = (groupId: number) => {
    if (joinedGroups.includes(groupId)) {
      navigate(`/mental-health/group-chat/${groupId}`);
    } else {
      setJoinedGroups([...joinedGroups, groupId]);
    }
  };

  const handleLike = (postId: number) => {
    setLikedPosts(prev => prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]);
  };

  const handleSave = (postId: number) => {
    setSavedPosts(prev => prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]);
  };

  const filteredGroups = supportGroups.filter(group => 
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    group.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredPosts = (type: 'patients' | 'doctors') => forumPosts[type].filter(post =>
    (post.title?.toLowerCase() || post.content.toLowerCase()).includes(searchTerm.toLowerCase())
  );

  const filteredEvents = upcomingEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const PostCard = ({ post, isProfessional = false }: { post: any, isProfessional?: boolean }) => (
    <Card className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-blue-200 bg-gradient-to-br from-white to-gray-50/50 cursor-pointer transform hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-12 w-12 border-2 border-white shadow-lg">
            <AvatarImage src={post.avatar} />
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
              {post.user.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-gray-900">{post.user}</h4>
                  {post.verified && (
                    <Shield className="h-4 w-4 text-green-600 fill-green-100" />
                  )}
                  <Badge variant="outline" className="text-xs bg-blue-50">
                    {post.userRole}
                  </Badge>
                </div>
                {isProfessional && (
                  <p className="text-sm text-blue-600 font-medium">{post.specialty}</p>
                )}
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.timeAgo}
                </p>
              </div>
              <Badge className={`font-semibold ${
                post.category === 'Anxiety' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                post.category === 'Depression' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                'bg-green-100 text-green-700 border-green-200'
              }`}>
                {post.category}
              </Badge>
            </div>

            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors leading-tight">
              {post.title}
            </h3>
            
            <p className="text-gray-600 leading-relaxed">
              {post.content}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleLike(post.id); }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                    likedPosts.includes(post.id) 
                      ? 'bg-red-50 text-red-600 border border-red-200' 
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${likedPosts.includes(post.id) ? 'fill-current' : ''}`} />
                  <span className="font-semibold">{post.likes + (likedPosts.includes(post.id) ? 1 : 0)}</span>
                </button>
                
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200 transition-all">
                  <MessageSquare className="h-4 w-4" />
                  <span className="font-semibold">{post.replies}</span>
                </button>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleSave(post.id); }}
                  className={`p-2 rounded-lg border transition-all ${
                    savedPosts.includes(post.id)
                      ? 'bg-blue-50 text-blue-600 border-blue-200'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${savedPosts.includes(post.id) ? 'fill-current' : ''}`} />
                </button>
                <button className="p-2 rounded-lg bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-all">
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center gap-4">
            <div className="p-4 bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl shadow-2xl">
              <Users className="h-12 w-12 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-teal-700 bg-clip-text text-transparent">
                Mental Health Community
              </h1>
              <p className="text-xl text-gray-600 mt-4 max-w-2xl mx-auto leading-relaxed">
                Connect, share experiences, find support, and heal together in our safe and compassionate community space
              </p>
            </div>
          </div>
          
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-green-800">Active Members</p>
                    <p className="text-2xl font-bold text-green-900">3,847</p>
                  </div>
                  <Users2 className="h-8 w-8 text-green-600 opacity-60" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-blue-800">Support Groups</p>
                    <p className="text-2xl font-bold text-blue-900">{supportGroups.length}</p>
                  </div>
                  <MessageCircle className="h-8 w-8 text-blue-600 opacity-60" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-purple-800">Live Events</p>
                    <p className="text-2xl font-bold text-purple-900">{upcomingEvents.length}</p>
                  </div>
                  <Video className="h-8 w-8 text-purple-600 opacity-60" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-orange-800">Online Now</p>
                    <p className="text-2xl font-bold text-orange-900">247</p>
                  </div>
                  <Zap className="h-8 w-8 text-orange-600 opacity-60" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <Card className="bg-white/80 backdrop-blur-sm border-2 border-white/20 shadow-2xl rounded-2xl overflow-hidden">
          {/* Navigation Tabs */}
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
            <div className="p-6 border-b border-gray-200/50 bg-gradient-to-r from-white to-gray-50/80">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <TabsList className="grid grid-cols-4 p-2 bg-gray-100/80 rounded-2xl border">
                  <TabsTrigger 
                    value="groups" 
                    className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-green-700 transition-all flex items-center gap-2"
                  >
                    <Users className="h-5 w-5" />
                    Support Groups
                  </TabsTrigger>
                  <TabsTrigger 
                    value="forums" 
                    className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-700 transition-all flex items-center gap-2"
                  >
                    <MessageSquare className="h-5 w-5" />
                    Community Forums
                  </TabsTrigger>
                  <TabsTrigger 
                    value="events" 
                    className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-purple-700 transition-all flex items-center gap-2"
                  >
                    <Calendar className="h-5 w-5" />
                    Live Events
                  </TabsTrigger>
                  <TabsTrigger 
                    value="chats" 
                    className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-orange-700 transition-all flex items-center gap-2"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Group Chats
                  </TabsTrigger>
                </TabsList>

                {/* Search and Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`Search ${activeTab}...`}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex items-center gap-2 border-2 rounded-xl">
                      <Filter className="h-4 w-4" />
                      Filters
                    </Button>
                    <Button className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      Create New
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Contents */}
            <div className="p-6">
              <TabsContent value="groups" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGroups.map((group) => {
                    const isJoined = joinedGroups.includes(group.id);
                    return (
                      <Card 
                        key={group.id} 
                        className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-green-200 bg-gradient-to-br from-white to-green-50/20 cursor-pointer transform hover:-translate-y-1"
                      >
                        <CardContent className="p-0">
                          {/* Group Image */}
                          <div className="relative h-40 bg-gradient-to-br from-green-200 to-teal-300 rounded-t-xl overflow-hidden">
                            <img
                              src={group.image}
                              alt={group.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-3 left-3">
                              <Badge className="bg-white/90 text-gray-800 border-0 shadow-lg font-semibold">
                                {group.category}
                              </Badge>
                            </div>
                            <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 text-white px-2 py-1 rounded-full text-xs">
                              <div className={`w-2 h-2 rounded-full ${group.active ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                              {group.online} online
                            </div>
                          </div>

                          {/* Group Content */}
                          <div className="p-5 space-y-4">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-700 transition-colors mb-2">
                                {group.name}
                              </h3>
                              <p className="text-gray-600 text-sm leading-relaxed">
                                {group.description}
                              </p>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-blue-600" />
                                  <span className="font-semibold">{group.members.toLocaleString()} members</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                  <span className="font-semibold">{group.rating}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Calendar className="h-4 w-4 text-green-600" />
                                <span>{group.meetingTime}</span>
                              </div>
                              
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Crown className="h-4 w-4 text-purple-600" />
                                <span>Mod: {group.moderator}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1">
                              {group.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs bg-white">
                                  {tag}
                                </Badge>
                              ))}
                            </div>

                            <Button 
                              className={`w-full font-semibold rounded-xl transition-all duration-300 ${
                                isJoined 
                                  ? 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white shadow-lg' 
                                  : 'bg-white text-green-600 border-2 border-green-200 hover:bg-green-50 hover:border-green-300'
                              }`}
                              onClick={() => handleJoinGroup(group.id)}
                            >
                              {isJoined ? (
                                <>
                                  <MessageCircle className="h-4 w-4 mr-2" />
                                  Enter Group Chat
                                </>
                              ) : (
                                <>
                                  <Plus className="h-4 w-4 mr-2" />
                                  Join Support Group
                                </>
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="forums" className="space-y-6">
                <Tabs value={forumSubTab} onValueChange={(value) => setForumSubTab(value as any)}>
                  <TabsList className="grid grid-cols-2 p-2 bg-gray-100/80 rounded-2xl border mb-6">
                    <TabsTrigger value="patients" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-700 transition-all flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      Community Posts
                    </TabsTrigger>
                    <TabsTrigger value="doctors" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-green-700 transition-all flex items-center gap-2">
                      <Stethoscope className="h-4 w-4" />
                      Professional Insights
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {/* Create Post Card */}
                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50/50 border-2 border-blue-200/50">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10 border-2 border-white shadow-lg">
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                          You
                        </AvatarFallback>
                      </Avatar>
                      <Input 
                        placeholder="Share your experience, ask a question, or start a discussion..."
                        className="flex-1 border-2 border-blue-200/50 rounded-xl focus:border-blue-500"
                      />
                      <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold rounded-xl shadow-lg">
                        <Plus className="h-4 w-4 mr-2" />
                        Post
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  {filteredPosts(forumSubTab).map((post) => (
                    <PostCard 
                      key={post.id} 
                      post={post} 
                      isProfessional={forumSubTab === 'doctors'} 
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="events" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map((event) => (
                    <Card 
                      key={event.id} 
                      className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-purple-200 bg-gradient-to-br from-white to-purple-50/20 cursor-pointer transform hover:-translate-y-1"
                    >
                      <CardContent className="p-0">
                        {/* Event Image */}
                        <div className="relative h-40 bg-gradient-to-br from-purple-200 to-pink-300 rounded-t-xl overflow-hidden">
                          <img
                            src={event.image}
                            alt={event.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-white/90 text-purple-700 border-0 shadow-lg font-semibold">
                              {event.type}
                            </Badge>
                          </div>
                          <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded-full text-xs font-semibold">
                            {event.price}
                          </div>
                        </div>

                        {/* Event Content */}
                        <div className="p-5 space-y-4">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                            {event.title}
                          </h3>
                          
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {event.description}
                          </p>

                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-purple-600" />
                              <span className="font-semibold">
                                {new Date(event.date).toLocaleDateString()} at {event.time}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-blue-600" />
                              <span>{event.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-green-600" />
                              <span>{event.location}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-orange-600" />
                              <span>{event.attendees} attending</span>
                            </div>
                          </div>

                          <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <Video className="h-4 w-4 mr-2" />
                            Join Event
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="chats" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGroups.filter(group => joinedGroups.includes(group.id)).map((group) => (
                    <Card 
                      key={group.id} 
                      className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-orange-200 bg-gradient-to-br from-white to-orange-50/20 cursor-pointer transform hover:-translate-y-1"
                    >
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-200 to-amber-300 rounded-xl flex items-center justify-center">
                              <MessageCircle className="h-6 w-6 text-orange-600" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 group-hover:text-orange-700 transition-colors">
                              {group.name}
                            </h3>
                            <p className="text-sm text-gray-600">Active now • {group.online} members online</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Last message: 2 min ago</span>
                            <Badge className="bg-green-100 text-green-700 border-0">
                              Live
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 italic">
                            "Thanks everyone for the support today!"
                          </p>
                        </div>

                        <Button 
                          className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                          onClick={() => navigate(`/mental-health/group-chat/${group.id}`)}
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Enter Chat Room
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {joinedGroups.length === 0 && (
                  <Card className="text-center py-12 bg-gradient-to-br from-gray-50 to-orange-50/30 border-2 border-dashed border-gray-300">
                    <CardContent className="space-y-4">
                      <MessageCircle className="h-16 w-16 text-gray-400 mx-auto" />
                      <h3 className="text-2xl font-bold text-gray-900">No Active Chats</h3>
                      <p className="text-gray-600 max-w-md mx-auto">
                        Join support groups from the Groups tab to start chatting with community members
                      </p>
                      <Button 
                        onClick={() => setActiveTab('groups')}
                        className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold rounded-xl"
                      >
                        <ChevronRight className="h-4 w-4 mr-2" />
                        Browse Groups
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default Community;