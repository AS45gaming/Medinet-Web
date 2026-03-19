import { useState } from "react"
import { Card, CardContent } from "../../../ui/card"
import { Button } from "../../../ui/button"
import { Badge } from "../../../ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog"
import { Textarea } from "../../../ui/textarea"
import { Label } from "../../../ui/label"
import { 
  Calendar, 
  Clock, 
  Video, 
  Phone, 
  MessageSquare, 
  Play, 
  Download, 
  FileText, 
  Plus, 
  CheckCircle,
  Sparkles,
  Zap,
  BookOpen,
  BarChart3,
  Share2,
  Edit3,
  User,
  MapPin,
  Star,
  X,
  AlertCircle
} from "lucide-react"

interface Session {
  id: string
  therapistName: string
  therapistImage: string
  date: Date
  duration: number
  type: "video" | "phone" | "chat"
  status: "upcoming" | "completed" | "cancelled"
  notes?: string
  recording?: string
  therapistTitle?: string
  therapistSpecialty?: string[]
  appointmentTime?: string
  appointmentDate?: string
  appointmentType?: string
  doctorAvailability?: {
    available: boolean
    nextAvailable?: string
    currentTime?: string
  }
}

const mockSessions: Session[] = [
  {
    id: "1",
    therapistName: "Dr. Sarah Johnson",
    therapistImage: "/placeholder.svg?height=40&width=40",
    therapistTitle: "Licensed Clinical Psychologist",
    therapistSpecialty: ["Anxiety", "CBT", "Trauma"],
    date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    duration: 50,
    type: "video",
    status: "upcoming",
    appointmentTime: "10:00 AM - 11:00 AM",
    appointmentDate: "2024-01-15",
    appointmentType: "Video Consultation",
    doctorAvailability: {
      available: true,
      nextAvailable: "10:00 AM",
      currentTime: "09:30 AM"
    }
  },
  {
    id: "2",
    therapistName: "Dr. Michael Chen",
    therapistImage: "/placeholder.svg?height=40&width=40",
    therapistTitle: "Licensed Marriage & Family Therapist",
    therapistSpecialty: ["Relationships", "Communication"],
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    duration: 50,
    type: "phone",
    status: "upcoming",
    appointmentTime: "02:00 PM - 03:00 PM",
    appointmentDate: "2024-01-18",
    appointmentType: "Phone Consultation",
    doctorAvailability: {
      available: false,
      nextAvailable: "02:00 PM",
      currentTime: "01:15 PM"
    }
  },
  {
    id: "3",
    therapistName: "Dr. Sarah Johnson",
    therapistImage: "/placeholder.svg?height=40&width=40",
    therapistTitle: "Licensed Clinical Psychologist",
    therapistSpecialty: ["Anxiety", "CBT", "Trauma"],
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last week
    duration: 50,
    type: "video",
    status: "completed",
    appointmentTime: "11:00 AM - 12:00 PM",
    appointmentDate: "2024-01-08",
    appointmentType: "Video Consultation",
    notes: "Discussed coping strategies for anxiety. Made good progress on breathing techniques. Client showed improved awareness of triggers and demonstrated effective use of grounding exercises during the session.",
    recording: "session-recording-1.mp4",
  },
  {
    id: "4",
    therapistName: "Dr. Emily Rodriguez",
    therapistImage: "/placeholder.svg?height=40&width=40",
    therapistTitle: "Licensed Clinical Social Worker",
    therapistSpecialty: ["Trauma", "EMDR", "Mindfulness"],
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
    duration: 50,
    type: "video",
    status: "completed",
    appointmentTime: "03:00 PM - 04:00 PM",
    appointmentDate: "2024-01-01",
    appointmentType: "Video Consultation",
    notes: "Worked on trauma processing using EMDR techniques. Client showed remarkable resilience and made significant breakthroughs in understanding past experiences. Progress noted in emotional regulation.",
    recording: "session-recording-2.mp4",
  },
]

export default function Sessions() {
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
  const [sessionNotes, setSessionNotes] = useState("")
  const [activeTab, setActiveTab] = useState("upcoming")
  const [showVideoCallModal, setShowVideoCallModal] = useState(false)
  const [selectedVideoSession, setSelectedVideoSession] = useState<Session | null>(null)

  const upcomingSessions = mockSessions.filter((s) => s.status === "upcoming")
  const pastSessions = mockSessions.filter((s) => s.status === "completed")

  const getTimeUntilSession = (date: Date) => {
    const now = new Date()
    const diff = date.getTime() - now.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (hours < 1) {
      return `${minutes}m`
    } else if (hours < 24) {
      return `${hours}h ${minutes}m`
    } else {
      const days = Math.floor(hours / 24)
      return `${days} day${days > 1 ? "s" : ""}`
    }
  }

  const getSessionIcon = (type: Session["type"]) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4 text-blue-600" />
      case "phone":
        return <Phone className="h-4 w-4 text-green-600" />
      case "chat":
        return <MessageSquare className="h-4 w-4 text-purple-600" />
    }
  }

  const getSessionTypeColor = (type: Session["type"]) => {
    switch (type) {
      case "video":
        return "bg-blue-100 text-blue-700 border-blue-200"
      case "phone":
        return "bg-green-100 text-green-700 border-green-200"
      case "chat":
        return "bg-purple-100 text-purple-700 border-purple-200"
    }
  }

  const getStatusColor = (status: Session["status"]) => {
    switch (status) {
      case "upcoming":
        return "bg-blue-100 text-blue-700 border-blue-200"
      case "completed":
        return "bg-green-100 text-green-700 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200"
    }
  }

  const isDoctorAvailable = (session: Session): boolean => {
    if (!session.doctorAvailability) return false
    return session.doctorAvailability.available
  }

  const handleVideoCall = (session: Session) => {
    if (!isDoctorAvailable(session)) {
      setSelectedVideoSession(session)
      setShowVideoCallModal(true)
      return
    }
    
    // Redirect to video call page if doctor is available
    window.location.href = "/Medinet-Video-Call"
  }

  const getAvailabilityMessage = (session: Session): string => {
    if (!session.doctorAvailability) return "Availability information not available"
    
    if (session.doctorAvailability.available) {
      return `Doctor is available now. Next slot: ${session.doctorAvailability.nextAvailable}`
    } else {
      return `Doctor is currently busy. Next available: ${session.doctorAvailability.nextAvailable} (Current time: ${session.doctorAvailability.currentTime})`
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-700 bg-clip-text text-transparent">
                  My Sessions
                </h1>
                <p className="text-gray-600 text-lg mt-1">Manage your therapy appointments and track your progress</p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl border border-blue-200">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Next session in {getTimeUntilSession(upcomingSessions[0]?.date || new Date())}</span>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">Upcoming</p>
                <p className="text-3xl font-bold text-blue-900 mt-1">{upcomingSessions.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800">Completed</p>
                <p className="text-3xl font-bold text-green-900 mt-1">{pastSessions.length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Total Hours</p>
                <p className="text-3xl font-bold text-purple-900 mt-1">
                  {Math.round((upcomingSessions.length + pastSessions.length) * 50 / 60)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800">Consistency</p>
                <p className="text-3xl font-bold text-orange-900 mt-1">92%</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-xl">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full md:w-auto grid-cols-2 p-2 bg-gray-100/80 rounded-2xl border">
            <TabsTrigger 
              value="upcoming" 
              className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-700 transition-all"
            >
              Upcoming Sessions
            </TabsTrigger>
            <TabsTrigger 
              value="past" 
              className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-green-700 transition-all"
            >
              Past Sessions
            </TabsTrigger>
          </TabsList>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <Plus className="h-5 w-5 mr-2" />
            Schedule New Session
          </Button>
        </div>

        <TabsContent value="upcoming" className="space-y-6">
          {upcomingSessions.length === 0 ? (
            <Card className="text-center py-16 bg-gradient-to-br from-gray-50 to-blue-50/30 border-2 border-dashed border-gray-300">
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-100 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">No Upcoming Sessions</h3>
                <p className="text-gray-600 max-w-md mx-auto text-lg">
                  Schedule your next therapy session to continue your mental health journey
                </p>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl px-8 py-3">
                  <Plus className="h-5 w-5 mr-2" />
                  Schedule Your First Session
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {upcomingSessions.map((session) => (
                <Card 
                  key={session.id} 
                  className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-blue-200 bg-gradient-to-br from-white to-blue-50/20 cursor-pointer transform hover:-translate-y-1"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-14 w-14 border-4 border-white shadow-lg">
                          <AvatarImage src={session.therapistImage || "/placeholder.svg"} />
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                            {session.therapistName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {session.therapistName}
                          </h3>
                          <p className="text-sm text-gray-600">{session.therapistTitle}</p>
                        </div>
                      </div>
                      <Badge className={`${getStatusColor(session.status)} font-semibold`}>
                        {session.status === "upcoming" ? "Upcoming" : session.status}
                      </Badge>
                    </div>

                    {/* Enhanced Session Details */}
                    <div className="space-y-4 mb-4">
                      {/* Appointment Date, Time and Type */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="text-xs text-blue-800 font-medium">Date</p>
                            <p className="text-sm font-bold text-blue-900">
                              {session.appointmentDate ? new Date(session.appointmentDate).toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric' 
                              }) : session.date.toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="text-xs text-green-800 font-medium">Time</p>
                            <p className="text-sm font-bold text-green-900">
                              {session.appointmentTime || session.date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4 text-purple-600" />
                          <div>
                            <p className="text-xs text-purple-800 font-medium">Type</p>
                            <p className="text-sm font-bold text-purple-900">
                              {session.appointmentType || session.type.charAt(0).toUpperCase() + session.type.slice(1)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Doctor Availability Status */}
                      {session.doctorAvailability && (
                        <div className={`p-3 rounded-xl border-2 ${
                          session.doctorAvailability.available 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-orange-50 border-orange-200'
                        }`}>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${
                              session.doctorAvailability.available 
                                ? 'bg-green-100 text-green-600' 
                                : 'bg-orange-100 text-orange-600'
                            }`}>
                              {session.doctorAvailability.available ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : (
                                <Clock className="h-4 w-4" />
                              )}
                            </div>
                            <div>
                              <p className={`text-sm font-semibold ${
                                session.doctorAvailability.available 
                                  ? 'text-green-800' 
                                  : 'text-orange-800'
                              }`}>
                                {session.doctorAvailability.available ? 'Available Now' : 'Currently Busy'}
                              </p>
                              <p className="text-xs text-gray-600">
                                {getAvailabilityMessage(session)}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Session Type and Duration */}
                      <div className="flex items-center gap-3">
                        <Badge className={getSessionTypeColor(session.type)}>
                          <div className="flex items-center gap-1">
                            {getSessionIcon(session.type)}
                            <span className="capitalize">{session.type}</span>
                          </div>
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          {session.duration} minutes
                        </div>
                      </div>

                      {session.therapistSpecialty && (
                        <div className="flex flex-wrap gap-1">
                          {session.therapistSpecialty.map((specialty, index) => (
                            <Badge key={index} variant="outline" className="text-xs bg-white">
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Countdown and Action */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-semibold text-gray-700">
                          Starts in <span className="text-blue-600">{getTimeUntilSession(session.date)}</span>
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {session.type === "video" && (
                          <Button 
                            onClick={() => handleVideoCall(session)}
                            className={`font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${
                              isDoctorAvailable(session)
                                ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                                : 'bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed hover:from-gray-400 hover:to-gray-500'
                            }`}
                          >
                            <Video className="h-4 w-4 mr-2" />
                            Video Call
                          </Button>
                        )}
                        
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-6">
          {pastSessions.length === 0 ? (
            <Card className="text-center py-16 bg-gradient-to-br from-gray-50 to-green-50/30 border-2 border-dashed border-gray-300">
              <CardContent className="space-y-6">
                <div className="p-4 bg-green-100 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">No Past Sessions</h3>
                <p className="text-gray-600 max-w-md mx-auto text-lg">
                  Your completed therapy sessions will appear here with detailed notes and recordings
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {pastSessions.map((session) => (
                <Card 
                  key={session.id} 
                  className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-green-200 bg-gradient-to-br from-white to-green-50/20 cursor-pointer transform hover:-translate-y-1"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-14 w-14 border-4 border-white shadow-lg">
                          <AvatarImage src={session.therapistImage || "/placeholder.svg"} />
                          <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white font-semibold">
                            {session.therapistName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{session.therapistName}</h3>
                          <p className="text-sm text-gray-600">{session.therapistTitle}</p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-700 border-green-200 font-semibold flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Completed
                      </Badge>
                    </div>

                    {/* Enhanced Session Details for Past Sessions */}
                    <div className="space-y-4 mb-4">
                      {/* Appointment Date, Time and Type */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="text-xs text-green-800 font-medium">Date</p>
                            <p className="text-sm font-bold text-green-900">
                              {session.appointmentDate ? new Date(session.appointmentDate).toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              }) : session.date.toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="text-xs text-blue-800 font-medium">Time</p>
                            <p className="text-sm font-bold text-blue-900">
                              {session.appointmentTime || session.date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4 text-purple-600" />
                          <div>
                            <p className="text-xs text-purple-800 font-medium">Type</p>
                            <p className="text-sm font-bold text-purple-900">
                              {session.appointmentType || session.type.charAt(0).toUpperCase() + session.type.slice(1)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Session Type and Duration */}
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <Badge className={getSessionTypeColor(session.type)}>
                          <div className="flex items-center gap-1">
                            {getSessionIcon(session.type)}
                            <span className="capitalize">{session.type}</span>
                          </div>
                        </Badge>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-green-600" />
                          <span className="font-medium">{session.duration} minutes</span>
                        </div>
                      </div>
                    </div>

                    {/* Therapist Notes */}
                    {session.notes && (
                      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                        <div className="flex items-center gap-2 mb-2">
                          <BookOpen className="h-4 w-4 text-blue-600" />
                          <h4 className="font-semibold text-blue-900">Therapist Notes</h4>
                        </div>
                        <p className="text-sm text-blue-800 leading-relaxed">{session.notes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        {session.recording && (
                          <Button variant="outline" size="sm" className="rounded-lg border-2">
                            <Download className="h-4 w-4 mr-2" />
                            Download Recording
                          </Button>
                        )}
                        <Button variant="outline" size="sm" className="rounded-lg border-2">
                          <Share2 className="h-4 w-4 mr-2" />
                          Share Notes
                        </Button>
                      </div>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setSelectedSession(session)}
                            className="rounded-lg border-2 hover:border-blue-300 hover:bg-blue-50"
                          >
                            <Edit3 className="h-4 w-4 mr-2" />
                            Add Your Notes
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl rounded-2xl">
                          <DialogHeader className="space-y-3">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 border-2 border-blue-100">
                                <AvatarImage src={session.therapistImage || "/placeholder.svg"} />
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                  {session.therapistName.split(" ").map((n) => n[0]).join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <DialogTitle className="text-2xl">Session Notes</DialogTitle>
                                <DialogDescription className="text-base">
                                  Session with {session.therapistName} on {session.date.toLocaleDateString()}
                                </DialogDescription>
                              </div>
                            </div>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            <div>
                              <Label htmlFor="therapist-notes" className="text-lg font-semibold flex items-center gap-2 mb-3">
                                <User className="h-5 w-5 text-blue-600" />
                                Therapist's Notes
                              </Label>
                              <Textarea
                                id="therapist-notes"
                                value={session.notes || ""}
                                readOnly
                                className="mt-2 rounded-xl border-2 bg-gray-50 min-h-32"
                              />
                            </div>
                            
                            <div>
                              <Label htmlFor="personal-notes" className="text-lg font-semibold flex items-center gap-2 mb-3">
                                <Edit3 className="h-5 w-5 text-green-600" />
                                Your Personal Reflections
                              </Label>
                              <Textarea
                                id="personal-notes"
                                placeholder="Add your thoughts, insights, and reflections about this session. What did you learn? How are you feeling?"
                                value={sessionNotes}
                                onChange={(e) => setSessionNotes(e.target.value)}
                                className="mt-2 rounded-xl border-2 min-h-32 focus:border-green-500"
                                rows={6}
                              />
                            </div>
                            
                            <Button 
                              className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                              size="lg"
                            >
                              <CheckCircle className="h-5 w-5 mr-2" />
                              Save Your Notes
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Video Call Unavailable Modal */}
      <Dialog open={showVideoCallModal} onOpenChange={setShowVideoCallModal}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-2xl">
                <AlertCircle className="h-8 w-8 text-orange-600" />
              </div>
              <div>
                <DialogTitle className="text-2xl text-orange-800">Doctor Not Available</DialogTitle>
                <DialogDescription className="text-base text-orange-600">
                  Unable to start video call at this time
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedVideoSession && (
              <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-12 w-12 border-2 border-orange-200">
                    <AvatarImage src={selectedVideoSession.therapistImage || "/placeholder.svg"} />
                    <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-600 text-white">
                      {selectedVideoSession.therapistName.split(" ").map((n) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-bold text-orange-900">{selectedVideoSession.therapistName}</h4>
                    <p className="text-sm text-orange-700">{selectedVideoSession.therapistTitle}</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm text-orange-800">
                  <div className="flex justify-between">
                    <span className="font-medium">Current Status:</span>
                    <span className="font-bold">
                      {selectedVideoSession.doctorAvailability?.available ? 'Available' : 'Busy'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Next Available:</span>
                    <span className="font-bold">{selectedVideoSession.doctorAvailability?.nextAvailable}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Current Time:</span>
                    <span className="font-bold">{selectedVideoSession.doctorAvailability?.currentTime}</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <h5 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                What to do next?
              </h5>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Try again at the scheduled appointment time</li>
                <li>• Contact the doctor's office for emergency</li>
                <li>• Reschedule if the time doesn't work for you</li>
              </ul>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1 border-2 rounded-xl"
                onClick={() => setShowVideoCallModal(false)}
              >
                <X className="h-4 w-4 mr-2" />
                Close
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold"
                onClick={() => setShowVideoCallModal(false)}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Reschedule
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}