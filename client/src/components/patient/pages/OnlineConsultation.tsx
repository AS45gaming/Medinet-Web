import { useState, useRef } from "react";
import {
  Video,
  Calendar,
  Clock,
  User,
  MessageSquare,
  PhoneCall,
  Hospital,
  MicOff,
  Mic,
  FileText,
  Share2,
  Circle,
  X,
  Check,
  VideoOff,
  CreditCard,
  Star,
  Search,
  MapPin,
  Award,
  Shield,
  Zap,
  Heart,
  Brain,
  Eye,
  Stethoscope,
  Plus,
  ChevronRight,
  ChevronLeft,
  Download,
  DollarSign,
  Lock,
  Wallet,
  CheckCircle2,
  Bell,
} from "lucide-react";
import { Button } from "../../../ui/button";
import { Layout } from "../pages/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog";
import { toast } from "../../../hooks/use-toast";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "../../../ui/tooltip";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Textarea } from "../../../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import { Separator } from "../../../ui/separator";
import { RadioGroup, RadioGroupItem } from "../../../ui/radio-group";

import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isToday,
} from "date-fns";

const OnlineConsultation = () => {
  const [selectedTab, setSelectedTab] = useState("dashboard");
  const [showVideoInterface, setShowVideoInterface] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatus, setCallStatus] = useState<
    "idle" | "waiting" | "active" | "ended"
  >("idle");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [consultationType, setConsultationType] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSpecialty, setFilterSpecialty] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("");
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  // Sample data
  const upcomingConsultations = [
    {
      id: 1,
      doctorName: "Dr. Sarah Johnson",
      specialty: "General Medicine",
      date: "2025-09-15",
      time: "10:00 AM",
      type: "video",
      status: "confirmed",
      price: 150,
      duration: 30,
      avatar: "/placeholder.svg?height=100&width=100",
      rating: 4.9,
    },
    {
      id: 2,
      doctorName: "Dr. Michael Chen",
      specialty: "Dermatology",
      date: "2025-09-22",
      time: "2:30 PM",
      type: "audio",
      status: "pending",
      price: 120,
      duration: 25,
      avatar: "/placeholder.svg?height=100&width=100",
      rating: 4.8,
    },
  ];

  const historyConsultations = [
    {
      id: 1,
      doctor: "Dr. Sarah Johnson",
      specialty: "General Medicine",
      date: "2025-08-15",
      type: "video",
      status: "completed",
      notes: "Follow-up on medication adjustment.",
      rating: 5,
      prescription:
        "Aspirin 100mg twice daily for 7 days. Follow up in 1 week.",
    },
    {
      id: 2,
      doctor: "Dr. Michael Chen",
      specialty: "Dermatology",
      date: "2025-07-28",
      type: "audio",
      status: "completed",
      notes: "Discussed skin care routine.",
      rating: 4,
      prescription: "Topical cream apply twice daily for 14 days.",
    },
    {
      id: 3,
      doctor: "Dr. James Wilson",
      specialty: "Cardiology",
      date: "2025-06-10",
      type: "chat",
      status: "completed",
      notes: "Hypertension management advice.",
      rating: 5,
      prescription: "Beta blocker 50mg once daily.",
    },
  ];

  const availableDoctors = [
    {
      id: 1,
      name: "Dr. Sarah Johnson",
      specialty: "General Medicine",
      experience: "15 years",
      rating: 4.9,
      reviews: 1247,
      nextAvailable: "Today, 4:00 PM",
      image: "/placeholder.svg?height=150&width=150",
      price: { video: 150, audio: 120, chat: 80 },
      languages: ["English", "Spanish"],
      education: "MD from Harvard Medical School",
      specializations: ["Internal Medicine", "Preventive Care"],
      availability: {
        today: ["4:00 PM", "5:00 PM"],
        tomorrow: ["9:00 AM", "10:00 AM"],
      },
      verified: true,
      responseTime: "< 5 minutes",
      hospital: "Harvard Medical Center",
    },
    {
      id: 2,
      name: "Dr. Michael Chen",
      specialty: "Dermatology",
      experience: "12 years",
      rating: 4.8,
      reviews: 892,
      nextAvailable: "Tomorrow, 10:00 AM",
      image: "/placeholder.svg?height=150&width=150",
      price: { video: 180, audio: 140, chat: 100 },
      languages: ["English", "Mandarin"],
      education: "MD from Johns Hopkins University",
      specializations: ["Acne Treatment", "Skin Cancer Screening"],
      availability: {
        today: [],
        tomorrow: ["10:00 AM", "11:00 AM"],
      },
      verified: true,
      responseTime: "< 10 minutes",
      hospital: "Johns Hopkins Hospital",
    },
    {
      id: 3,
      name: "Dr. James Wilson",
      specialty: "Cardiology",
      experience: "20 years",
      rating: 4.9,
      reviews: 1456,
      nextAvailable: "2025-09-15, 2:30 PM",
      image: "/placeholder.svg?height=150&width=150",
      price: { video: 250, audio: 200, chat: 150 },
      languages: ["English", "French"],
      education: "MD from Mayo Clinic",
      specializations: ["Heart Disease", "Hypertension"],
      availability: {
        today: ["2:30 PM"],
        tomorrow: ["9:00 AM"],
      },
      verified: true,
      responseTime: "< 15 minutes",
      hospital: "Mayo Clinic",
    },
  ];

  const specialties = [
    {
      id: "general",
      name: "General Medicine",
      icon: Stethoscope,
      color: "bg-blue-500",
    },
    { id: "cardiology", name: "Cardiology", icon: Heart, color: "bg-red-500" },
    {
      id: "dermatology",
      name: "Dermatology",
      icon: Eye,
      color: "bg-green-500",
    },
  ];

  const timeSlots = [
    "9:00 AM",
    "10:00 AM",
    "11:00 AM",
    "2:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM",
    "6:00 PM",
  ];

  const paymentMethods = [
    {
      id: "card",
      name: "Credit/Debit Card",
      icon: CreditCard,
      description: "Visa, Mastercard",
    },
    {
      id: "wallet",
      name: "Digital Wallet",
      icon: Wallet,
      description: "PayPal, Apple Pay",
    },
  ];

  // WebRTC Setup
  const setupWebRTC = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      pcRef.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current)
          remoteVideoRef.current.srcObject = event.streams[0];
      };
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not access camera/microphone.",
        variant: "destructive",
      });
    }
  };

  const toggleMute = () => {
    if (localStream) {
      localStream
        .getAudioTracks()
        .forEach((track) => (track.enabled = isMuted));
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream
        .getVideoTracks()
        .forEach((track) => (track.enabled = isVideoOff));
      setIsVideoOff(!isVideoOff);
    }
  };

  const endCall = () => {
    if (localStream) localStream.getTracks().forEach((track) => track.stop());
    if (pcRef.current) pcRef.current.close();
    setLocalStream(null);
    setRemoteStream(null);
    setCallStatus("ended");
    setShowVideoInterface(false);
    toast({ title: "Call Ended", description: "The consultation has ended." });
  };

  // Booking Functions
  const handleBookConsultation = (doctor: any, type: string) => {
    setSelectedDoctor(doctor);
    setConsultationType(type);
    setBookingStep(2);
  };

  const handlePayment = async () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setShowPaymentDialog(false);
      setBookingStep(1);
      toast({
        title: "Payment Successful!",
        description: `Booked with ${selectedDoctor?.name}.`,
      });
    }, 2000);
  };

  const filteredDoctors = availableDoctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty =
      !filterSpecialty ||
      doctor.specialty.toLowerCase().includes(filterSpecialty.toLowerCase());
    return matchesSearch && matchesSpecialty;
  });

  const generateCalendarDays = () => {
    const start = startOfWeek(selectedDate);
    const end = endOfWeek(selectedDate);
    return eachDayOfInterval({ start, end });
  };

  const renderConsultationType = (type: string) => {
    const types = {
      video: {
        icon: Video,
        label: "Video",
        color: "bg-blue-50 text-blue-700 border-blue-200",
      },
      audio: {
        icon: PhoneCall,
        label: "Audio",
        color: "bg-green-50 text-green-700 border-green-200",
      },
      chat: {
        icon: MessageSquare,
        label: "Chat",
        color: "bg-purple-50 text-purple-700 border-purple-200",
      },
    };
    const typeConfig = types[type as keyof typeof types];
    if (!typeConfig) return null;
    const Icon = typeConfig.icon;
    return (
      <Badge
        variant="outline"
        className={`flex items-center gap-1 ${typeConfig.color}`}
      >
        <Icon className="h-3 w-3" /> {typeConfig.label}
      </Badge>
    );
  };

  return (
    <Layout>
      <TooltipProvider>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col items-center justify-center text-center mb-6 mt-14">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Online Consultations
                </h1>
                <p className="text-gray-600 mt-1">
                  Video, Audio, and Chat with Doctors
                </p>
              </div>

              <div className="container mx-auto px-4 py-8">
                <Tabs
                  value={selectedTab}
                  onValueChange={setSelectedTab}
                  className="space-y-8"
                >
                  <TabsList className="grid grid-cols-4 w-full max-w-xl mx-auto h-14 bg-white shadow-sm">
                    <TabsTrigger
                      value="dashboard"
                      className="text-sm font-medium"
                    >
                      Dashboard
                    </TabsTrigger>
                    <TabsTrigger
                      value="upcoming"
                      className="text-sm font-medium"
                    >
                      Upcoming
                    </TabsTrigger>
                    <TabsTrigger
                      value="history"
                      className="text-sm font-medium"
                    >
                      History
                    </TabsTrigger>
                    <TabsTrigger value="book" className="text-sm font-medium">
                      Book
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="dashboard" className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-blue-100">Total Consults</p>
                              <p className="text-3xl font-bold">24</p>
                            </div>
                            <Video className="h-8 w-8 text-blue-200" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-green-100">Upcoming</p>
                              <p className="text-3xl font-bold">2</p>
                            </div>
                            <Calendar className="h-8 w-8 text-green-200" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-purple-100">Saved</p>
                              <p className="text-3xl font-bold">$1,240</p>
                            </div>
                            <DollarSign className="h-8 w-8 text-purple-200" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-orange-100">Health Score</p>
                              <p className="text-3xl font-bold">85%</p>
                            </div>
                            <Heart className="h-8 w-8 text-orange-200" />
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Zap className="h-5 w-5 text-blue-600" />
                          <span>Quick Actions</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Button
                            className="h-20 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                            onClick={() => setSelectedTab("book")}
                          >
                            <div className="text-center">
                              <Plus className="h-6 w-6 mx-auto mb-2" />
                              <span>Book Consultation</span>
                            </div>
                          </Button>
                          <Button
                            variant="outline"
                            className="h-20 border-2 hover:bg-gray-50 bg-transparent"
                            onClick={() => setSelectedTab("upcoming")}
                          >
                            <div className="text-center">
                              <Calendar className="h-6 w-6 mx-auto mb-2" />
                              <span>View Schedule</span>
                            </div>
                          </Button>
                          <Button
                            variant="outline"
                            className="h-20 border-2 hover:bg-gray-50 bg-transparent"
                          >
                            <div className="text-center">
                              <MessageSquare className="h-6 w-6 mx-auto mb-2" />
                              <span>Message Doctor</span>
                            </div>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Browse by Specialty</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {specialties.map((specialty) => {
                            const Icon = specialty.icon;
                            return (
                              <Card
                                key={specialty.id}
                                className="cursor-pointer hover:shadow-md transition-all"
                                onClick={() => {
                                  setFilterSpecialty(specialty.name);
                                  setSelectedTab("book");
                                }}
                              >
                                <CardContent className="p-4 text-center">
                                  <div
                                    className={`w-12 h-12 ${specialty.color} rounded-full flex items-center justify-center mx-auto mb-3`}
                                  >
                                    <Icon className="h-6 w-6 text-white" />
                                  </div>
                                  <h3 className="font-medium text-sm">
                                    {specialty.name}
                                  </h3>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="upcoming" className="space-y-6">
                    {upcomingConsultations.length > 0 ? (
                      <div className="space-y-6">
                        {upcomingConsultations.map((consultation) => (
                          <Card
                            key={consultation.id}
                            className="overflow-hidden border-0 shadow-lg"
                          >
                            <div
                              className={`h-1 ${
                                consultation.status === "confirmed"
                                  ? "bg-green-500"
                                  : "bg-amber-500"
                              }`}
                            ></div>
                            <CardContent className="p-6">
                              <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                                <div className="flex items-center space-x-4">
                                  <Avatar className="h-16 w-16">
                                    <AvatarImage src={consultation.avatar} />
                                    <AvatarFallback className="bg-blue-100 text-blue-600 text-lg">
                                      {consultation.doctorName
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h3 className="text-xl font-semibold">
                                      {consultation.doctorName}
                                    </h3>
                                    <p className="text-gray-600">
                                      {consultation.specialty}
                                    </p>
                                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                      <div className="flex items-center">
                                        <Calendar className="h-4 w-4 mr-1" />
                                        {format(
                                          new Date(consultation.date),
                                          "MMM dd, yyyy"
                                        )}
                                      </div>
                                      <div className="flex items-center">
                                        <Clock className="h-4 w-4 mr-1" />
                                        {consultation.time}
                                      </div>
                                      <div className="flex items-center">
                                        <Star className="h-4 w-4 mr-1 text-yellow-500" />
                                        {consultation.rating}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end space-y-3">
                                  {renderConsultationType(consultation.type)}
                                  <div className="text-right">
                                    <p className="text-2xl font-bold text-green-600">
                                      ${consultation.price}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                      {consultation.duration} minutes
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <Separator className="my-4" />
                              <div className="flex flex-wrap gap-3">
                                {consultation.status === "confirmed" && (
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700">
                                        <Video className="mr-2 h-4 w-4" />
                                        Join
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[95vw] max-h-[95vh] p-0 border-0 bg-gray-900">
                                      <div className="relative h-[95vh]">
                                        <div className="absolute top-0 left-0 right-0 z-10 bg-black bg-opacity-50 p-4">
                                          <div className="flex items-center justify-between text-white">
                                            <div>
                                              <h3 className="text-lg font-semibold">
                                                Dr. {consultation.doctorName}
                                              </h3>
                                              <p className="text-sm opacity-75">
                                                {consultation.specialty}
                                              </p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <Badge className="bg-red-600">
                                                <Circle className="h-2 w-2 mr-1 animate-pulse" />
                                                Recording
                                              </Badge>
                                              <span className="text-sm">
                                                45:23
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 h-full p-2 pt-20 pb-24">
                                          <div className="bg-black rounded-lg relative overflow-hidden">
                                            <video
                                              ref={remoteVideoRef}
                                              autoPlay
                                              playsInline
                                              className="w-full h-full object-cover"
                                            />
                                            {!remoteStream && (
                                              <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                                                <div className="text-center">
                                                  <Avatar className="h-24 w-24 mx-auto mb-4">
                                                    <AvatarImage
                                                      src={consultation.avatar}
                                                    />
                                                    <AvatarFallback className="bg-blue-600 text-white text-2xl">
                                                      {consultation.doctorName
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")}
                                                    </AvatarFallback>
                                                  </Avatar>
                                                  <p className="text-white text-lg">
                                                    Waiting for doctor...
                                                  </p>
                                                </div>
                                              </div>
                                            )}
                                            <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded-full text-sm">
                                              Dr. {consultation.doctorName}
                                            </div>
                                          </div>
                                          <div className="bg-black rounded-lg relative overflow-hidden">
                                            <video
                                              ref={localVideoRef}
                                              autoPlay
                                              playsInline
                                              muted
                                              className={`w-full h-full object-cover ${
                                                isVideoOff ? "hidden" : ""
                                              }`}
                                            />
                                            {isVideoOff && (
                                              <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                <Avatar className="h-24 w-24">
                                                  <AvatarFallback className="bg-blue-600 text-white text-2xl">
                                                    You
                                                  </AvatarFallback>
                                                </Avatar>
                                              </div>
                                            )}
                                            <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded-full text-sm">
                                              You
                                            </div>
                                            <div className="absolute bottom-4 right-4">
                                              <Badge
                                                variant={
                                                  isMuted
                                                    ? "destructive"
                                                    : "secondary"
                                                }
                                              >
                                                {isMuted ? (
                                                  <MicOff className="h-3 w-3" />
                                                ) : (
                                                  <Mic className="h-3 w-3" />
                                                )}
                                              </Badge>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-90 p-6">
                                          <div className="flex items-center justify-center space-x-4 mb-4">
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="outline"
                                                  size="lg"
                                                  className="rounded-full h-14 w-14 p-0 bg-gray-700 border-gray-600 hover:bg-gray-600"
                                                  onClick={toggleMute}
                                                >
                                                  {isMuted ? (
                                                    <MicOff className="h-6 w-6 text-white" />
                                                  ) : (
                                                    <Mic className="h-6 w-6 text-white" />
                                                  )}
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                {isMuted ? "Unmute" : "Mute"}
                                              </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="outline"
                                                  size="lg"
                                                  className="rounded-full h-14 w-14 p-0 bg-gray-700 border-gray-600 hover:bg-gray-600"
                                                  onClick={toggleVideo}
                                                >
                                                  {isVideoOff ? (
                                                    <VideoOff className="h-6 w-6 text-white" />
                                                  ) : (
                                                    <Video className="h-6 w-6 text-white" />
                                                  )}
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                {isVideoOff
                                                  ? "Turn on camera"
                                                  : "Turn off camera"}
                                              </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="destructive"
                                                  size="lg"
                                                  className="rounded-full h-14 w-14 p-0"
                                                  onClick={endCall}
                                                >
                                                  <PhoneCall className="h-6 w-6" />
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                End call
                                              </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  variant="outline"
                                                  size="lg"
                                                  className="rounded-full h-14 w-14 p-0 bg-gray-700 border-gray-600 hover:bg-gray-600"
                                                >
                                                  <Share2 className="h-6 w-6 text-white" />
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                Share screen
                                              </TooltipContent>
                                            </Tooltip>
                                          </div>
                                          <div className="flex items-center justify-between text-white text-sm">
                                            <div className="flex items-center space-x-4">
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-white hover:bg-gray-700"
                                              >
                                                <MessageSquare className="h-4 w-4 mr-2" />
                                                Chat
                                              </Button>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-white hover:bg-gray-700"
                                              >
                                                <FileText className="h-4 w-4 mr-2" />
                                                Notes
                                              </Button>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <span>
                                                Connection:{" "}
                                                <span className="text-green-400">
                                                  Excellent
                                                </span>
                                              </span>
                                              <div className="flex space-x-1">
                                                <div className="w-2 h-4 bg-green-400 rounded"></div>
                                                <div className="w-2 h-4 bg-green-400 rounded"></div>
                                                <div className="w-2 h-4 bg-green-400 rounded"></div>
                                                <div className="w-2 h-4 bg-gray-600 rounded"></div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                                <Button variant="outline">
                                  <Calendar className="mr-2 h-4 w-4" />
                                  Reschedule
                                </Button>
                                <Button
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                                >
                                  <X className="mr-2 h-4 w-4" />
                                  Cancel
                                </Button>
                                <Button variant="outline">
                                  <MessageSquare className="mr-2 h-4 w-4" />
                                  Message Doctor
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className="text-center p-12">
                        <CardContent>
                          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-xl font-semibold text-gray-700 mb-2">
                            No Upcoming
                          </h3>
                          <p className="text-gray-500 mb-6">
                            No scheduled consultations.
                          </p>
                          <Button
                            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                            onClick={() => setSelectedTab("book")}
                          >
                            Book Now
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>

                  <TabsContent value="history" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>History</CardTitle>
                        <CardDescription>
                          View past consultations and prescriptions
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {historyConsultations.map((consultation) => (
                            <Card
                              key={consultation.id}
                              className="border-0 shadow-md"
                            >
                              <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex items-center space-x-4">
                                    <Avatar className="h-12 w-12">
                                      <AvatarFallback className="bg-blue-100 text-blue-600">
                                        {consultation.doctor
                                          .split(" ")
                                          .map((n) => n[0])
                                          .join("")}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <h4 className="font-semibold">
                                        {consultation.doctor}
                                      </h4>
                                      <p className="text-gray-600 text-sm">
                                        {consultation.specialty}
                                      </p>
                                      <div className="flex items-center space-x-2 mt-1">
                                        <Calendar className="h-3 w-3 text-gray-400" />
                                        <span className="text-sm text-gray-500">
                                          {format(
                                            new Date(consultation.date),
                                            "MMM dd, yyyy"
                                          )}
                                        </span>
                                        {renderConsultationType(
                                          consultation.type
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <Badge className="bg-green-100 text-green-800 mb-2">
                                      {consultation.status}
                                    </Badge>
                                    <div className="flex items-center">
                                      {[...Array(5)].map((_, i) => (
                                        <Star
                                          key={i}
                                          className={`h-4 w-4 ${
                                            i < consultation.rating
                                              ? "text-yellow-400 fill-current"
                                              : "text-gray-300"
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                                  <h5 className="font-medium text-sm mb-2">
                                    Notes:
                                  </h5>
                                  <p className="text-sm text-gray-700">
                                    {consultation.notes}
                                  </p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                                  <h5 className="font-medium text-sm mb-2">
                                    Prescription:
                                  </h5>
                                  <p className="text-sm text-gray-700">
                                    {consultation.prescription}
                                  </p>
                                </div>
                                <div className="flex space-x-3">
                                  <Button variant="outline" size="sm">
                                    <Download className="mr-2 h-4 w-4" />
                                    Download
                                  </Button>
                                  <Button variant="outline" size="sm">
                                    <Share2 className="mr-2 h-4 w-4" />
                                    Share
                                  </Button>
                                  <Button variant="outline" size="sm">
                                    <MessageSquare className="mr-2 h-4 w-4" />
                                    Message Doctor
                                  </Button>
                                  <Button variant="outline" size="sm">
                                    <Calendar className="mr-2 h-4 w-4" />
                                    Follow-up
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="book" className="space-y-6">
                    {bookingStep === 1 && (
                      <>
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row gap-4 mb-6">
                              <div className="flex-1">
                                <div className="relative">
                                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Search doctors..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                      setSearchQuery(e.target.value)
                                    }
                                    className="pl-10 h-12"
                                  />
                                </div>
                              </div>
                              <Select
                                value={filterSpecialty}
                                onValueChange={setFilterSpecialty}
                              >
                                <SelectTrigger className="w-full md:w-48 h-12">
                                  <SelectValue placeholder="All Specialties" />
                                </SelectTrigger>
                                <SelectContent>
                                  {specialties.map((s) => (
                                    <SelectItem key={s.id} value={s.name}>
                                      {s.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Select
                                value={filterAvailability}
                                onValueChange={setFilterAvailability}
                              >
                                <SelectTrigger className="w-full md:w-48 h-12">
                                  <SelectValue placeholder="Any Time" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="today">Today</SelectItem>
                                  <SelectItem value="tomorrow">
                                    Tomorrow
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </CardContent>
                        </Card>

                        <div className="space-y-6">
                          {filteredDoctors.map((doctor) => (
                            <Card
                              key={doctor.id}
                              className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all"
                            >
                              <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row">
                                  <div className="md:w-1/4 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 flex justify-center items-center">
                                    <div className="text-center">
                                      <Avatar className="h-32 w-32 mx-auto mb-4 border-4 border-white shadow-lg">
                                        <AvatarImage src={doctor.image} />
                                        <AvatarFallback className="bg-blue-600 text-white text-2xl">
                                          {doctor.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                        </AvatarFallback>
                                      </Avatar>
                                      {doctor.verified && (
                                        <Badge className="bg-green-500 hover:bg-green-600">
                                          <CheckCircle2 className="h-3 w-3 mr-1" />
                                          Verified
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  <div className="md:w-3/4 p-6">
                                    <div className="flex flex-col md:flex-row md:justify-between mb-4">
                                      <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                          <h3 className="text-2xl font-bold text-gray-900">
                                            {doctor.name}
                                          </h3>
                                          {doctor.verified && (
                                            <Award className="h-5 w-5 text-blue-600" />
                                          )}
                                        </div>
                                        <p className="text-lg text-blue-600 font-medium mb-2">
                                          {doctor.specialty}
                                        </p>
                                        <p className="text-gray-600 mb-3">
                                          {doctor.education}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                                          <div className="flex items-center">
                                            <User className="h-4 w-4 mr-1" />
                                            {doctor.experience}
                                          </div>
                                          <div className="flex items-center">
                                            <Star className="h-4 w-4 mr-1 text-yellow-500" />
                                            {doctor.rating} ({doctor.reviews})
                                          </div>
                                          <div className="flex items-center">
                                            <Clock className="h-4 w-4 mr-1" />
                                            {doctor.responseTime}
                                          </div>
                                          <div className="flex items-center">
                                            <MapPin className="h-4 w-4 mr-1" />
                                            {doctor.hospital}
                                          </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                          {doctor.specializations.map(
                                            (spec, i) => (
                                              <Badge
                                                key={i}
                                                variant="secondary"
                                                className="text-xs"
                                              >
                                                {spec}
                                              </Badge>
                                            )
                                          )}
                                        </div>
                                        <div className="flex items-center space-x-4 text-sm">
                                          <span className="font-medium">
                                            Languages:
                                          </span>
                                          <span className="text-gray-600">
                                            {doctor.languages.join(", ")}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="md:text-right mt-4 md:mt-0">
                                        <div className="mb-4">
                                          <p className="text-sm text-gray-600 mb-1">
                                            Next Available
                                          </p>
                                          <p className="font-semibold text-green-600">
                                            {doctor.nextAvailable}
                                          </p>
                                        </div>
                                        <div className="space-y-2 mb-4">
                                          <div className="flex justify-between items-center">
                                            <span className="text-sm">
                                              Video:
                                            </span>
                                            <span className="font-bold text-lg">
                                              ${doctor.price.video}
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-sm">
                                              Audio:
                                            </span>
                                            <span className="font-bold">
                                              ${doctor.price.audio}
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-sm">
                                              Chat:
                                            </span>
                                            <span className="font-bold">
                                              ${doctor.price.chat}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <Separator className="my-4" />
                                    <div className="flex flex-col sm:flex-row gap-3">
                                      <Button
                                        className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 h-12"
                                        onClick={() =>
                                          handleBookConsultation(
                                            doctor,
                                            "video"
                                          )
                                        }
                                      >
                                        <Video className="mr-2 h-4 w-4" />
                                        Video - ${doctor.price.video}
                                      </Button>
                                      <Button
                                        variant="outline"
                                        className="flex-1 h-12 border-2 hover:bg-green-50 hover:border-green-500 bg-transparent"
                                        onClick={() =>
                                          handleBookConsultation(
                                            doctor,
                                            "audio"
                                          )
                                        }
                                      >
                                        <PhoneCall className="mr-2 h-4 w-4" />
                                        Audio - ${doctor.price.audio}
                                      </Button>
                                      <Button
                                        variant="outline"
                                        className="flex-1 h-12 border-2 hover:bg-purple-50 hover:border-purple-500 bg-transparent"
                                        onClick={() =>
                                          handleBookConsultation(doctor, "chat")
                                        }
                                      >
                                        <MessageSquare className="mr-2 h-4 w-4" />
                                        Chat - ${doctor.price.chat}
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </>
                    )}

                    {bookingStep > 1 && selectedDoctor && (
                      <Card className="max-w-4xl mx-auto">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-2xl">
                                Book {consultationType.toUpperCase()}{" "}
                                Consultation
                              </CardTitle>
                              <CardDescription>
                                With {selectedDoctor.name}
                              </CardDescription>
                            </div>
                            <Button
                              variant="ghost"
                              onClick={() => setBookingStep(1)}
                              className="text-gray-500 hover:text-gray-700"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex items-center space-x-4 mt-6">
                            {[1, 2, 3].map((step) => (
                              <div key={step} className="flex items-center">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                    bookingStep > step
                                      ? "bg-green-500 text-white"
                                      : bookingStep === step
                                      ? "bg-blue-500 text-white"
                                      : "bg-gray-200 text-gray-600"
                                  }`}
                                >
                                  {bookingStep > step ? (
                                    <Check className="h-4 w-4" />
                                  ) : (
                                    step
                                  )}
                                </div>
                                {step < 3 && (
                                  <div
                                    className={`w-16 h-1 mx-2 ${
                                      bookingStep > step
                                        ? "bg-green-500"
                                        : "bg-gray-200"
                                    }`}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between text-sm text-gray-600 mt-2">
                            <span>Date & Time</span>
                            <span>Details</span>
                            <span>Payment</span>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          {bookingStep === 2 && (
                            <div className="space-y-6">
                              <div>
                                <h3 className="text-lg font-semibold mb-4">
                                  Select Date & Time
                                </h3>
                                <div className="grid grid-cols-7 gap-2 mb-6">
                                  {[
                                    "Sun",
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                    "Sat",
                                  ].map((day) => (
                                    <div
                                      key={day}
                                      className="text-center text-sm font-medium text-gray-500 p-2"
                                    >
                                      {day}
                                    </div>
                                  ))}
                                  {generateCalendarDays().map((day, i) => (
                                    <Button
                                      key={i}
                                      variant={
                                        isSameDay(day, selectedDate)
                                          ? "default"
                                          : "ghost"
                                      }
                                      className={`h-12 ${
                                        isToday(day)
                                          ? "ring-2 ring-blue-500"
                                          : ""
                                      }`}
                                      onClick={() => setSelectedDate(day)}
                                      disabled={day < new Date()}
                                    >
                                      {format(day, "d")}
                                    </Button>
                                  ))}
                                </div>
                                <div>
                                  <h4 className="font-medium mb-3">
                                    Time Slots
                                  </h4>
                                  <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                                    {timeSlots.map((time) => (
                                      <Button
                                        key={time}
                                        variant={
                                          selectedTimeSlot === time
                                            ? "default"
                                            : "outline"
                                        }
                                        className="h-12"
                                        onClick={() =>
                                          setSelectedTimeSlot(time)
                                        }
                                      >
                                        {time}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="flex justify-between">
                                <Button
                                  variant="outline"
                                  onClick={() => setBookingStep(1)}
                                >
                                  <ChevronLeft className="mr-2 h-4 w-4" />
                                  Back
                                </Button>
                                <Button
                                  onClick={() => setBookingStep(3)}
                                  disabled={!selectedTimeSlot}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Continue
                                  <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                          {bookingStep === 3 && (
                            <div className="space-y-6">
                              <div>
                                <h3 className="text-lg font-semibold mb-4">
                                  Patient Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor="firstName">
                                      First Name
                                    </Label>
                                    <Input
                                      id="firstName"
                                      placeholder="Enter first name"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input
                                      id="lastName"
                                      placeholder="Enter last name"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                      id="email"
                                      type="email"
                                      placeholder="Enter email"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                      id="phone"
                                      placeholder="Enter phone"
                                    />
                                  </div>
                                </div>
                                <div className="mt-4">
                                  <Label htmlFor="symptoms">Reason</Label>
                                  <Textarea
                                    id="symptoms"
                                    placeholder="Describe symptoms..."
                                    rows={4}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-between">
                                <Button
                                  variant="outline"
                                  onClick={() => setBookingStep(2)}
                                >
                                  <ChevronLeft className="mr-2 h-4 w-4" />
                                  Back
                                </Button>
                                <Button
                                  onClick={() => setBookingStep(4)}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Continue
                                  <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                          {bookingStep === 4 && (
                            <div className="space-y-6">
                              <div>
                                <h3 className="text-lg font-semibold mb-4">
                                  Payment
                                </h3>
                                <Card className="mb-6 bg-gray-50">
                                  <CardContent className="p-4">
                                    <h4 className="font-medium mb-3">
                                      Summary
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span>Doctor:</span>
                                        <span className="font-medium">
                                          {selectedDoctor.name}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Date:</span>
                                        <span>
                                          {format(selectedDate, "MMM dd, yyyy")}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Time:</span>
                                        <span>{selectedTimeSlot}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Type:</span>
                                        <span className="capitalize">
                                          {consultationType}
                                        </span>
                                      </div>
                                      <Separator className="my-2" />
                                      <div className="flex justify-between font-semibold text-lg">
                                        <span>Total:</span>
                                        <span className="text-green-600">
                                          $
                                          {
                                            selectedDoctor.price[
                                              consultationType as keyof typeof selectedDoctor.price
                                            ]
                                          }
                                        </span>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                                <div>
                                  <h4 className="font-medium mb-3">
                                    Payment Method
                                  </h4>
                                  <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={setPaymentMethod}
                                  >
                                    {paymentMethods.map((method) => {
                                      const Icon = method.icon;
                                      return (
                                        <div
                                          key={method.id}
                                          className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50"
                                        >
                                          <RadioGroupItem
                                            value={method.id}
                                            id={method.id}
                                          />
                                          <Icon className="h-5 w-5 text-gray-600" />
                                          <div className="flex-1">
                                            <Label
                                              htmlFor={method.id}
                                              className="font-medium cursor-pointer"
                                            >
                                              {method.name}
                                            </Label>
                                            <p className="text-sm text-gray-500">
                                              {method.description}
                                            </p>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </RadioGroup>
                                </div>
                                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                                  <Lock className="h-5 w-5 text-green-600" />
                                  <div className="text-sm">
                                    <p className="font-medium text-green-800">
                                      Secure
                                    </p>
                                    <p className="text-green-600">
                                      Encrypted payment.
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="flex justify-between">
                                <Button
                                  variant="outline"
                                  onClick={() => setBookingStep(3)}
                                >
                                  <ChevronLeft className="mr-2 h-4 w-4" />
                                  Back
                                </Button>
                                <Button
                                  onClick={() => setShowPaymentDialog(true)}
                                  disabled={!paymentMethod}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Lock className="mr-2 h-4 w-4" />
                                  Pay $
                                  {
                                    selectedDoctor.price[
                                      consultationType as keyof typeof selectedDoctor.price
                                    ]
                                  }
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    <Dialog
                      open={showPaymentDialog}
                      onOpenChange={setShowPaymentDialog}
                    >
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle className="text-center">
                            {isProcessingPayment
                              ? "Processing"
                              : "Confirm Payment"}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="text-center py-6">
                          {isProcessingPayment ? (
                            <div className="space-y-4">
                              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
                              <p className="text-gray-600">Processing...</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                <DollarSign className="h-8 w-8 text-green-600" />
                              </div>
                              <div>
                                <p className="text-lg font-semibold">
                                  $
                                  {
                                    selectedDoctor?.price[
                                      consultationType as keyof typeof selectedDoctor.price
                                    ]
                                  }
                                </p>
                                <p className="text-gray-600">
                                  {consultationType} with {selectedDoctor?.name}
                                </p>
                              </div>
                              <div className="flex space-x-3">
                                <Button
                                  variant="outline"
                                  className="flex-1 bg-transparent"
                                  onClick={() => setShowPaymentDialog(false)}
                                  disabled={isProcessingPayment}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                  onClick={handlePayment}
                                  disabled={isProcessingPayment}
                                >
                                  Confirm
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </TooltipProvider>
    </Layout>
  );
};

export default OnlineConsultation;
