import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarProvider,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarTrigger,
} from "../../../ui/sidebar";
import { Button } from "../../../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "../../../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { Input } from "../../../ui/input";
import {
  Bell,
  Mail,
  Video,
  Edit3,
  BarChart3,
  Thermometer,
  HeartPulse,
  Droplet,
  ShieldAlert,
  Microscope,
  Syringe,
  Activity,
  Search,
  Download,
  QrCode,
  Share2,
  ChevronDown,
  UserCog,
  BookOpen,
  History,
  ShieldQuestion,
  FileArchive,
  UsersRound,
  Eye,
  ScanLine,
  Loader2,
  CalendarDays,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  Paperclip,
  Upload,
  Building,
  Home,
  Stethoscope,
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle,
  MessageSquare,
  Video as VideoIcon,
  Brain,
  RefreshCw,
  AlertCircle,
  Pill,
  Activity as ActivityIcon,
  CalendarClock,
  BellRing,
  Repeat,
  AlertTriangle,
  Plus,
  Trash2
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar";
import ProfileSkeleton from "./ProfileSkeleton";
import { Badge } from "../../../ui/badge";
import { Separator } from "../../../ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../ui/dropdown-menu";
import QRCode from "react-qr-code";
import { useProfile } from "../services/ProfileContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../../patient/Navbar";
import axios from "axios";
import { useLanguage } from "../store/LanguageContext.tsx";

interface SidebarNavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const sidebarNavItems: SidebarNavItem[] = [
  { label: "Overview", icon: Activity, href: "#overview" },
  { label: "My Dashboard", icon: BarChart3, href: "/dashboard" },
  { label: "Hospitals Appointments", icon: Building, href: "/my-appointments" },
  { label: "Clinical Appointments", icon: Building, href: "/Appointment-Management-panel" },
  { label: "Contact", icon: UserCog, href: "/contact" },
  { label: "Pharmacy History", icon: BookOpen, href: "/pharmaProfile-page" },
  { label: "Medical Reports", icon: Upload, href: "/report-management" },
  { label: "Current Conditions", icon: ShieldQuestion, href: "#current_conditions" },
  { label: "Lab Results", icon: Microscope, href: "#lab_results" },
  { label: "Visit History", icon: CalendarDays, href: "/visit-history" },
  { label: "Doctor's Notes", icon: FileText, href: "#doctors_notes" },
  
  { label: "Insurance Billing", icon: CreditCard, href: "/billing" },
];

const getSidebarNavItems = (t: any): SidebarNavItem[] => [
  { label: t("profile", "overview"), icon: Activity, href: "#overview" },
  { label: t("profile", "myDashboard"), icon: BarChart3, href: "/dashboard" },
  { label: "Hospitals Appointments", icon: Building, href: "/my-appointments" },
  { label: t("profile", "Clinical Appointments"), icon: Building, href: "/Appointment-Management-panel" },
  { label: t("profile", "contact"), icon: UserCog, href: "/contact" },
  { label: t("profile", "pharmacyHistory"), icon: BookOpen, href: "/pharmaProfile-page" },
  { label: t("profile", "Medical Reports"), icon: Upload, href: "/report-management" },
  { label: t("profile", "currentConditions"), icon: ShieldQuestion, href: "#current_conditions" },
  { label: t("profile", "labResults"), icon: Microscope, href: "#lab_results" },
  { label: t("profile", "visitHistory"), icon: CalendarDays, href: "/visit-history" },
  { label: t("profile", "doctorNotes"), icon: FileText, href: "#doctors_notes" },

  { label: t("profile", "insuranceBilling"), icon: CreditCard, href: "/billing" },
];

const PatientProfilePage = () => {
  const { t } = useLanguage();
  const { profileData, loading, error, fetchProfile } = useProfile();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDownloadSummary = () => {
    if (!profileData) return;

    const summaryContent = `
      Patient Summary - ${profileData.fullName}
      -------------------------------
      ID: ${profileData._id}
      Age/Gender: ${calculateAge(profileData.dateOfBirth)} / ${profileData.gender}
      Blood Group: ${profileData.bloodGroup || 'N/A'}
      Allergies: ${profileData.allergies?.map(a => a.name).join(', ') || 'None'}
      Primary Doctor: ${profileData.primaryDoctor || 'N/A'}
      
      Current Medications:
      ${profileData.medications?.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || 'None'}
      
      Conditions:
      ${profileData.conditions?.map(c => `- ${c.name} (Diagnosed: ${new Date(c.diagnosedDate).toLocaleDateString()})`).join('\n') || 'None'}
    `;

    const blob = new Blob([summaryContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `patient-summary-${profileData.fullName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("token");
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/login");
    }
  };

  const handleShare = async () => {
    if (!profileData) return;

    const shareData = {
      title: `${profileData.fullName} - Patient Profile`,
      text: `View ${profileData.fullName}'s health profile`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        console.log("Web Share API not supported, using fallback");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const calculateAge = (dob: string | null | undefined) => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return "N/A";
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleDownloadQRCode = () => {
    const svg = document.querySelector('.react-qr-code > svg') as SVGElement | null;
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `patient-qr-code-${profileData?.fullName || 'patient'}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };

      img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
    }
  };

  if (!mounted || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="relative min-h-screen bg-gray-50">
        <ProfileSkeleton />
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center z-50">
          <Card className="w-full max-w-md p-8 shadow-2xl border-0 bg-white/90 animate-in fade-in zoom-in duration-500">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <UserCog className="w-10 h-10 text-blue-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">{t("profile", "profileAccessRestricted")}</h2>
                <p className="text-gray-500">{t("profile", "pleaseLogin")}</p>
              </div>
              <div className="grid gap-4">
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg transition-all hover:scale-105"
                  onClick={() => navigate("/patient-register")}
                >
                  {t("profile", "createAccount")}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-2 hover:bg-gray-50 transition-all hover:scale-105 text-gray-700"
                  onClick={() => navigate("/patient/login")}
                >
                  {t("profile", "alreadyHaveAccount")}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-2 hover:bg-gray-50 transition-all hover:scale-105 text-gray-700"
                  onClick={() => navigate("/home")}
                >
                  {t("profile", "homePage")}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const [firstName, lastName] = profileData.fullName.split(" ");

  return (
    <>
      <Navbar />

      <SidebarProvider defaultOpen>
        <div className="flex min-h-screen bg-[#eaeef2]">
          {/* Claymorphic Sidebar */}
          <Sidebar side="left" variant="sidebar" collapsible="icon" className="border-0 bg-[#eaeef2]">
            <div className="relative h-full">
              <div className="absolute inset-0 bg-[#eaeef2] rounded-r-3xl shadow-[20px_20px_40px_rgba(174,184,194,0.6),-10px_-10px_20px_rgba(255,255,255,0.8)]" />

              <div className="relative z-10 h-full">
                <SidebarHeader className="p-6">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-[#eaeef2] rounded-full shadow-[inset_3px_3px_6px_rgba(174,184,194,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)]" />
                      <Avatar className="relative h-14 w-14 ring-0 border-2 border-white/50">
                        <AvatarImage src={profileData.profileImage} alt={profileData.fullName} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-500 text-white font-semibold">
                          {firstName[0]}{lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="group-data-[collapsible=icon]:hidden">
                      <p className="font-semibold text-gray-800">{profileData.fullName}</p>
                      <p className="text-xs text-gray-600 bg-white/30 px-3 py-1 rounded-full inline-block mt-1 shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)]">
                        ID: {profileData._id}
                      </p>
                    </div>
                  </div>
                </SidebarHeader>

                <SidebarContent className="p-3">
                  <SidebarMenu>
                    {getSidebarNavItems(t).map((item) => (
                      <SidebarMenuItem key={item.label}>
                        <SidebarMenuButton
                          isActive={
                            item.href === "#overview" ||
                            window.location.pathname === item.href
                          }
                          tooltip={item.label}
                          onClick={() => {
                            if (item.href.startsWith("#")) {
                              const el = document.getElementById(item.href.replace("#", ""));
                              if (el) el.scrollIntoView({ behavior: "smooth" });
                            } else {
                              navigate(item.href);
                            }
                          }}
                          className="rounded-xl transition-all duration-200 hover:shadow-[5px_5px_10px_rgba(59,130,246,0.4),-5px_-5px_10px_rgba(255,255,255,0.7)] active:shadow-[inset_3px_3px_6px_rgba(59,130,246,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)] data-[active=true]:shadow-[inset_3px_3px_6px_rgba(59,130,246,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)] data-[active=true]:bg-transparent"
                        >
                          <item.icon className="h-5 w-5 text-blue-600" />
                          <span className="group-data-[collapsible=icon]:hidden font-medium text-blue-600">{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarContent>
              </div>
            </div>
          </Sidebar>

          <SidebarInset className="bg-transparent">
            <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-0 bg-transparent px-6 mt-20">
              <div className="relative flex-1 md:grow-0">
                <div className="absolute inset-0 bg-[#eaeef2] rounded-2xl shadow-[5px_5px_10px_rgba(174,184,194,0.4),-5px_-5px_10px_rgba(255,255,255,0.7)]" />
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <Input
                    type="search"
                    placeholder={t("profile", "searchProfile")}
                    className="w-full rounded-2xl bg-transparent pl-10 pr-4 py-2 border-0 shadow-none focus-visible:ring-2 focus-visible:ring-blue-400/30 text-gray-700 placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div className="ml-auto flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-[#eaeef2] rounded-full shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                  <Button asChild variant="ghost" size="icon" className="relative rounded-full hover:bg-transparent">
                    <a href="/notifications">
                      <Bell className="h-5 w-5 text-gray-700" />
                      <span className="sr-only">{t("profile", "notifications")}</span>
                    </a>
                  </Button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="relative hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-transparent">
                        <div className="relative">
                          <div className="absolute inset-0 bg-[#eaeef2] rounded-full shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)]" />
                          <Avatar className="relative h-8 w-8">
                            <AvatarImage src={profileData.profileImage} alt={profileData.fullName} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-500 text-white text-sm">
                              {firstName[0]}{lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <span className="font-medium text-gray-700">{profileData.fullName}</span>
                        <ChevronDown className="h-4 w-4 text-gray-500" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-[#eaeef2] border-0 rounded-xl shadow-[10px_10px_20px_rgba(174,184,194,0.6),-10px_-10px_20px_rgba(255,255,255,0.8)] p-2">
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg hover:shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] hover:bg-transparent text-gray-700">
                        <a href="/settings" className="flex items-center gap-2">
                          <Settings className="h-4 w-4" /> {t("profile", "settings")}
                        </a>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg text-red-600 hover:text-red-700 hover:shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] hover:bg-transparent">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full"
                        >
                          <LogOut className="h-4 w-4" />
                          {t("profile", "logout")}
                        </button>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </header>

            <main className="flex-1 p-6 sm:px-8 sm:py-4 md:gap-8 mt-20" id="overview">
              {/* Claymorphic Profile Header Card */}
              <Card className="mb-8 border-0 bg-transparent shadow-none">
                <div className="relative rounded-3xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-indigo-400 opacity-90" />
                  <div className="absolute inset-0 bg-[#eaeef2] mix-blend-overlay" />
                  <div className="relative p-8">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                      <div>
                        <CardTitle className="text-3xl font-bold text-black drop-shadow-lg">{profileData.fullName}</CardTitle>
                        <CardDescription className="text-black mt-2 text-lg font-semibold">
                          {t("profile", "patientId")}: <span className="text-black font-bold">{profileData._id}</span> • {calculateAge(profileData.dateOfBirth)} {t("profile", "years")} • {profileData.gender}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-3">
                        {[
                          { icon: Edit3, label: t("profile", "editProfile"), href: "/edit-profile" },
                          { icon: Download, label: t("profile", "summary"), onClick: handleDownloadSummary },
                          { icon: Share2, label: "Share", dropdown: true },
                          { icon: QrCode, label: "QR", dialog: true }
                        ].map((action, index) => (
                          <div key={index} className="relative">
                            <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm" />
                            <div className="absolute inset-0 bg-white/10 rounded-xl" />
                            {action.dropdown ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-white/20 text-black border-0 w-10 h-10 font-bold">
                                    <Share2 className="h-5 w-5 text-black" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-[#eaeef2] border-0 rounded-xl shadow-[10px_10px_20px_rgba(174,184,194,0.6),-10px_-10px_20px_rgba(255,255,255,0.8)] p-2">
                                  <DropdownMenuItem
                                    onClick={() => {
                                      window.open(
                                        `mailto:?subject=${encodeURIComponent(`${profileData.fullName} - Patient Profile`)}&body=${encodeURIComponent(`View ${profileData.fullName}'s health profile: ${window.location.href}`)}`
                                      );
                                    }}
                                    className="rounded-lg hover:shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] hover:bg-transparent text-gray-700 font-bold"
                                  >
                                    <Mail className="mr-2 h-4 w-4 text-gray-700" /> Email
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      window.open(
                                        `https://twitter.com/intent/tweet?text=${encodeURIComponent(`View ${profileData.fullName}'s health profile`)}&url=${encodeURIComponent(window.location.href)}`
                                      );
                                    }}
                                    className="rounded-lg hover:shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] hover:bg-transparent text-gray-700 font-bold"
                                  >
                                    <svg className="mr-2 h-4 w-4 fill-current text-gray-700" viewBox="0 0 24 24">
                                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                    </svg>
                                    {t("profile", "twitter")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      navigator.clipboard.writeText(window.location.href);
                                    }}
                                    className="rounded-lg hover:shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] hover:bg-transparent text-gray-700 font-bold"
                                  >
                                    <FileText className="mr-2 h-4 w-4 text-gray-700" /> {t("profile", "copyLink")}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : action.dialog ? (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-white/20 text-black border-0 w-10 h-10 font-bold">
                                    <QrCode className="h-5 w-5 text-black" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px] bg-[#eaeef2] border-0 rounded-3xl shadow-[20px_20px_40px_rgba(174,184,194,0.6),-20px_-20px_40px_rgba(255,255,255,0.8)]">
                                  <DialogHeader>
                                    <DialogTitle className="text-xl font-bold text-gray-800">{t("profile", "patientIdQRCode")}</DialogTitle>
                                  </DialogHeader>
                                  <div className="flex flex-col items-center gap-4 py-4">
                                    <div className="p-6 bg-white rounded-2xl shadow-[inset_5px_5px_10px_rgba(174,184,194,0.2),inset_-5px_-5px_10px_rgba(255,255,255,0.7)] react-qr-code">
                                      <QRCode
                                        value={`Patient: ${profileData.fullName}\nID: ${profileData._id}\nDOB: ${profileData.dateOfBirth}`}
                                        size={256}
                                        level="H"
                                      />
                                    </div>
                                    <p className="text-sm text-gray-700 font-bold text-center max-w-sm">
                                      {t("profile", "scanQRCode")}
                                    </p>
                                    <div className="relative w-full">
                                      <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                      <Button
                                        variant="ghost"
                                        onClick={handleDownloadQRCode}
                                        className="relative w-full rounded-xl bg-transparent text-gray-700 hover:text-gray-900 font-bold hover:shadow-[inset_3px_3px_6px_rgba(174,184,194,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.7)]"
                                      >
                                        <Download className="mr-2 h-4 w-4 text-gray-700" /> {t("profile", "downloadQRCode")}
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            ) : (
                              <Button
                                variant="ghost"
                                size={action.href ? "sm" : "icon"}
                                onClick={action.onClick}
                                className="relative rounded-xl hover:bg-white/20 text-black border-0 font-bold"
                                asChild={!!action.href}
                              >
                                {action.href ? (
                                  <a href={action.href} className="flex items-center">
                                    <action.icon className="mr-2 h-4 w-4 text-black" /> <span className="text-black font-bold">{action.label}</span>
                                  </a>
                                ) : (
                                  <action.icon className="h-5 w-5 text-black" />
                                )}
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardHeader>
                    <CardContent className="text-gray-800 font-bold grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <p><strong className="text-gray-900 font-extrabold">{t("profile", "bloodGroup")}:</strong> <span className="text-gray-800 font-bold">{profileData.bloodGroup || 'N/A'}</span></p>
                        <p><strong className="text-gray-900 font-extrabold">{t("profile", "primaryDoctor")}:</strong> <span className="text-gray-800 font-bold">{profileData.primaryDoctor || 'N/A'}</span></p>
                      </div>
                      <div>
                        <strong className="text-gray-900 font-extrabold">{t("profile", "allergies")}:</strong>{" "}
                        {profileData.allergies?.length ? (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {profileData.allergies.map((allergy, index) => (
                              <Badge
                                key={index}
                                variant="destructive"
                                className="bg-red-400/30 text-gray-900 font-bold border-0 shadow-[inset_2px_2px_3px_rgba(0,0,0,0.1)]"
                              >
                                {allergy.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-800 font-bold">None</span>
                        )}
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Claymorphic Profile Card */}
                <Card className="lg:col-span-1 border-0 bg-transparent shadow-none">
                  <div className="relative rounded-2xl overflow-hidden bg-[#eaeef2] p-6">
                    <div className="absolute inset-0 bg-[#eaeef2] shadow-[inset_5px_5px_10px_rgba(174,184,194,0.6),inset_-5px_-5px_10px_rgba(255,255,255,0.8)]" />

                    <div className="relative">
                      <CardHeader className="items-center text-center pb-6">
                        <div className="relative mb-4">
                          <div className="absolute inset-0 bg-[#eaeef2] rounded-full shadow-[5px_5px_10px_rgba(174,184,194,0.6),-5px_-5px_10px_rgba(255,255,255,0.8)]" />
                          <Avatar className="relative h-32 w-32 border-4 border-white/50">
                            <AvatarImage src={profileData.profileImage} alt={profileData.fullName} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-500 text-white text-3xl font-bold">
                              {firstName[0]}{lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <CardTitle className="text-2xl font-extrabold text-gray-800">{profileData.fullName}</CardTitle>
                        <CardDescription className="text-base text-gray-700 font-bold">
                          {t("profile", "condition")}: <span className="text-gray-800 font-bold">{profileData.conditions?.length ? profileData.conditions[0].name : t("profile", "stable")}</span>
                        </CardDescription>
                        <div className="flex flex-wrap gap-2 justify-center mt-3">
                          {profileData.conditions?.map((condition, index) => (
                            <Badge key={index} variant="secondary" className="bg-transparent text-gray-800 font-bold border-0 shadow-[2px_2px_4px_rgba(174,184,194,0.4),-2px_-2px_4px_rgba(255,255,255,0.7)]">
                              #{condition.name.toLowerCase()}
                            </Badge>
                          ))}
                          {profileData.isVerified && (
                            <Badge variant="outline" className="bg-transparent text-green-700 font-bold border-0 shadow-[2px_2px_4px_rgba(174,184,194,0.4),-2px_-2px_4px_rgba(255,255,255,0.7)]">
                              #{t("profile", "verified")}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4 text-sm">
                        <Separator className="bg-gray-300/50" />

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="font-extrabold text-gray-800">{t("profile", "age")}</p>
                            <p className="text-gray-700 font-bold">{calculateAge(profileData.dateOfBirth)}</p>
                          </div>
                          <div>
                            <p className="font-extrabold text-gray-800">{t("profile", "dob")}</p>
                            <p className="text-gray-700 font-bold">{new Date(profileData.dateOfBirth).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="font-extrabold text-gray-800">{t("profile", "gender")}</p>
                            <p className="text-gray-700 font-bold">{profileData.gender}</p>
                          </div>
                          <div>
                            <p className="font-extrabold text-gray-800">{t("profile", "bloodGroup")}</p>
                            <p className="text-gray-700 font-bold">{profileData.bloodGroup || 'N/A'}</p>
                          </div>
                        </div>

                        {profileData.address && (
                          <>
                            <Separator className="bg-gray-300/50" />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-2">{t("profile", "address")}</p>
                              {typeof profileData.address === 'object' ? (
                                <>
                                  {profileData.address && (
                                    <>
                                      <p className="text-gray-700 font-bold text-sm">{profileData.address.street}</p>
                                      <p className="text-gray-700 font-bold text-sm">
                                        {profileData.address.city}, {profileData.address.state} {profileData.address.zipCode}
                                      </p>
                                      <p className="text-gray-700 font-bold text-sm">{profileData.address.country}</p>
                                    </>
                                  )}
                                </>
                              ) : (
                                <>
                                  <p className="text-gray-700 font-bold text-sm">{profileData.address}</p>
                                  <p className="text-gray-700 font-bold text-sm">
                                    {profileData.city}, {profileData.state} {profileData.zipCode}
                                  </p>
                                  <p className="text-gray-700 font-bold text-sm">{profileData.country}</p>
                                </>
                              )}
                            </div>
                          </>
                        )}

                        <Separator className="bg-gray-300/50" />
                        <div>
                          <h4 className="font-extrabold text-gray-800 mb-2">{t("profile", "contactInformation")}</h4>
                          <p className="text-gray-700 font-bold"><strong className="font-extrabold text-gray-800">Email:</strong> {profileData.email}</p>
                          {profileData.phone && <p className="text-gray-700 font-bold"><strong className="font-extrabold text-gray-800">Mobile:</strong> {profileData.phone}</p>}
                        </div>

                        <Separator className="bg-gray-300/50" />
                        <div>
                          <h4 className="font-extrabold text-gray-800 mb-2">{t("profile", "emergencyContact")}</h4>
                          {profileData.emergencyContact ? (
                            <p className="text-gray-700 font-bold text-sm">
                              {profileData.emergencyContact.name} ({profileData.emergencyContact.relationship})<br />
                              {profileData.emergencyContact.phone}
                            </p>
                          ) : (
                            <p className="text-gray-700 font-bold text-sm">{t("profile", "noEmergencyContact")}</p>
                          )}
                        </div>
                      </CardContent>
                    </div>
                  </div>
                </Card>

                <div className="lg:col-span-2 space-y-6">
                  {/* Claymorphic Vitals Cards */}
                  <div className="grid sm:grid-cols-3 gap-4">
                    {[
                      { label: t("profile", "bloodPressure"), value: "120/80 mmHg", icon: Droplet, normal: true },
                      { label: t("profile", "pulse"), value: "72 bpm", icon: HeartPulse, normal: true },
                      { label: t("profile", "temperature"), value: "98.6°F", icon: Thermometer, normal: true },
                    ].map((vital) => (
                      <div key={vital.label} className="relative group">
                        <div className="absolute inset-0 bg-[#eaeef2] rounded-2xl shadow-[8px_8px_15px_rgba(174,184,194,0.6),-8px_-8px_15px_rgba(255,255,255,0.8)] transition-all duration-300 group-hover:shadow-[10px_10px_20px_rgba(174,184,194,0.7),-10px_-10px_20px_rgba(255,255,255,0.9)]" />
                        <Card className="relative bg-transparent border-0 rounded-2xl">
                          <CardHeader className="pb-3">
                            <div className="relative">
                              <div className="absolute inset-0 bg-[#eaeef2] rounded-full shadow-[inset_3px_3px_5px_rgba(174,184,194,0.5),inset_-3px_-3px_5px_rgba(255,255,255,0.7)]" />
                              <vital.icon className={`relative w-12 h-12 mx-auto mb-3 p-3 ${vital.normal ? "text-green-600" : "text-red-600"}`} />
                            </div>
                            <CardTitle className="text-lg font-semibold text-gray-800">{vital.label}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-2xl font-bold text-gray-800">{vital.value}</p>
                            <p className={`text-xs mt-2 font-bold ${vital.normal ? "text-green-700" : "text-red-700"}`}>
                              {vital.normal ? t("profile", "normal") : t("profile", "abnormal")}
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>

                  {/* Claymorphic Tabs */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-[#eaeef2] rounded-2xl shadow-[inset_5px_5px_10px_rgba(174,184,194,0.6),inset_-5px_-5px_10px_rgba(255,255,255,0.8)]" />

                    <div className="relative p-6">
                      <Tabs defaultValue="medications" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mb-6 bg-transparent p-1 rounded-xl gap-2">
                          {[
                            { value: "medications", label: t("profile", "currentMedications") },
                            { value: "allergies", label: t("profile", "allergies") },
                            { value: "lab_results", label: t("profile", "labResults") },
                            { value: "doctors_notes", label: t("profile", "doctorNotes") }
                          ].map((tab) => (
                            <TabsTrigger
                              key={tab.value}
                              value={tab.value}
                              className="rounded-lg data-[state=active]:shadow-[inset_3px_3px_6px_rgba(174,184,194,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)] data-[state=active]:bg-transparent text-gray-600 data-[state=active]:text-gray-900 font-bold transition-all duration-200"
                            >
                              {tab.label}
                            </TabsTrigger>
                          ))}
                        </TabsList>

                        <TabsContent value="medications">
                          <Card className="border-0 bg-transparent shadow-none">
                            <CardHeader className="px-0 pt-0">
                              <CardTitle className="flex items-center text-gray-800">
                                <Syringe className="mr-3 text-blue-600 h-6 w-6" /> {t("profile", "currentMedications")}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="px-0">
                              {profileData.medications?.length ? (
                                <ul className="space-y-3">
                                  {profileData.medications.map((med, index) => (
                                    <li key={index} className="relative">
                                      <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                      <div className="relative flex items-center justify-between p-4">
                                        <div>
                                          <p className="font-bold text-gray-800">{med.name}</p>
                                          <p className="text-gray-700 text-sm font-bold">{med.dosage} • {med.frequency}</p>
                                        </div>
                                        <Badge variant="outline" className="bg-transparent text-blue-700 border-0 shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] font-bold">
                                          {t("profile", "active")}
                                        </Badge>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">{t("profile", "noMedications")}</p>
                              )}
                              <Button variant="link" className="p-0 h-auto mt-4 text-blue-600 font-bold hover:no-underline">
                                {t("profile", "viewAllMedications")} →
                              </Button>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        <TabsContent value="allergies">
                          <Card className="border-0 bg-transparent shadow-none">
                            <CardHeader className="px-0 pt-0">
                              <CardTitle className="flex items-center text-gray-800">
                                <ShieldAlert className="mr-3 text-red-600 h-6 w-6" /> {t("profile", "knownAllergies")}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="px-0">
                              {profileData.allergies?.length ? (
                                <ul className="space-y-3">
                                  {profileData.allergies.map((allergy, index) => (
                                    <li key={index} className="relative">
                                      <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                      <div className="relative flex items-center justify-between p-4">
                                        <div>
                                          <p className="font-bold text-gray-800">{allergy.name}</p>
                                          <p className="text-gray-700 text-sm font-bold">{t("profile", "reaction")}: {allergy.reaction}</p>
                                        </div>
                                        <Badge className={`${allergy.severity === 'High' ? 'bg-red-500' : allergy.severity === 'Medium' ? 'bg-yellow-500' : 'bg-gray-500'} text-white font-bold border-0 shadow-[inset_2px_2px_3px_rgba(0,0,0,0.1)]`}>
                                          {allergy.severity}
                                        </Badge>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">{t("profile", "noAllergies")}</p>
                              )}
                              <Button variant="link" className="p-0 h-auto mt-4 text-blue-600 font-bold hover:no-underline">
                                {t("profile", "viewAllAllergies")} →
                              </Button>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        <TabsContent value="lab_results">
                          <Card className="border-0 bg-transparent shadow-none">
                            <CardHeader className="px-0 pt-0">
                              <CardTitle className="flex items-center text-gray-800">
                                <Microscope className="mr-3 text-blue-600 h-6 w-6" /> {t("profile", "recentLabResults")}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="px-0">
                              {profileData.labResults?.length ? (
                                <div className="relative rounded-xl overflow-hidden">
                                  <div className="absolute inset-0 bg-[#eaeef2] shadow-[inset_3px_3px_6px_rgba(174,184,194,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                  <Table className="relative">
                                    <TableHeader>
                                      <TableRow className="hover:bg-transparent border-gray-300/50">
                                        <TableHead className="font-bold text-gray-800">{t("profile", "testName")}</TableHead>
                                        <TableHead className="font-bold text-gray-800">{t("profile", "date")}</TableHead>
                                        <TableHead className="font-bold text-gray-800">{t("profile", "result")}</TableHead>
                                        <TableHead className="font-bold text-gray-800">{t("profile", "status")}</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {profileData.labResults.map((result, index) => (
                                        <TableRow key={index} className="border-gray-300/50 hover:bg-transparent transition-colors">
                                          <TableCell className="font-bold text-gray-700">{result.testName}</TableCell>
                                          <TableCell className="text-gray-700 font-bold">{new Date(result.date).toLocaleDateString()}</TableCell>
                                          <TableCell className="text-gray-700 font-bold">{result.result}</TableCell>
                                          <TableCell>
                                            <Button variant="ghost" size="sm" className="p-0 h-auto text-blue-600 hover:text-blue-700 font-bold hover:bg-transparent">
                                              {t("profile", "viewDetails")}
                                            </Button>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">{t("profile", "noLabResults")}</p>
                              )}
                              <Button variant="link" className="p-0 h-auto mt-4 text-blue-600 font-bold hover:no-underline">
                                {t("profile", "viewAllLabResults")} →
                              </Button>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        <TabsContent value="doctors_notes">
                          <Card className="border-0 bg-transparent shadow-none">
                            <CardHeader className="px-0 pt-0">
                              <CardTitle className="flex items-center text-gray-800">
                                <FileText className="mr-3 text-green-600 h-6 w-6" /> {t("profile", "doctorNotes")}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="px-0">
                              {profileData.doctorsNotes?.length ? (
                                <div className="space-y-3">
                                  {profileData.doctorsNotes.map((note, index) => (
                                    <div key={index} className="relative">
                                      <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                      <div className="relative p-4">
                                        <div className="flex items-center justify-between mb-2">
                                          <p className="font-bold text-gray-800">{note.doctor}</p>
                                          <Badge variant="outline" className="bg-transparent text-green-700 border-0 shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] font-bold text-xs">
                                            {new Date(note.date).toLocaleDateString()}
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-gray-700 font-bold">{note.note}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">{t("profile", "noDoctorNotes")}</p>
                              )}
                              <Button variant="link" className="p-0 h-auto mt-4 text-blue-600 font-bold hover:no-underline">
                                {t("profile", "viewAllNotes")} →
                              </Button>
                            </CardContent>
                          </Card>
                        </TabsContent>
                      </Tabs>
                    </div>
                  </div>
                </div>
              </div>

              {/* Claymorphic Accordion Section */}
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">{t("profile", "moreHealthInfo")}</h3>
                <Accordion type="multiple" className="w-full space-y-4">
                  {[
                    { value: "medical_history", icon: History, label: t("profile", "medicalHistory") },
                    { value: "imaging", icon: ScanLine, label: "Imaging Reports" },
                    { value: "visit_history", icon: CalendarDays, label: "Visit & Consultation History" },
                    { value: "settings", icon: Settings, label: "Profile Settings" }
                  ].map((item) => (
                    <AccordionItem key={item.value} value={item.value} className="relative border-0 rounded-2xl overflow-hidden">
                      <div className="absolute inset-0 bg-[#eaeef2] shadow-[8px_8px_15px_rgba(174,184,194,0.6),-8px_-8px_15px_rgba(255,255,255,0.8)]" />

                      <div className="relative">
                        <AccordionTrigger className="p-6 text-lg font-bold hover:no-underline hover:bg-transparent text-gray-800">
                          <div className="flex items-center">
                            <item.icon className="mr-4 h-6 w-6 text-blue-600" />
                            {item.label}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-6 pt-0 text-sm">
                          {item.value === "medical_history" && (
                            <>
                              {profileData.conditions?.length ? (
                                <div className="space-y-4">
                                  <div>
                                    <h4 className="font-bold text-gray-800 mb-2">{t("profile", "chronicConditions")}</h4>
                                    <div className="flex flex-wrap gap-2">
                                      {profileData.conditions.map((c, index) => (
                                        <Badge key={index} variant="secondary" className="bg-transparent text-gray-700 font-bold border-0 shadow-[2px_2px_4px_rgba(174,184,194,0.4),-2px_-2px_4px_rgba(255,255,255,0.7)]">
                                          {c.name} ({t("profile", "diagnosed")}: {new Date(c.diagnosedDate).toLocaleDateString()})
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <h4 className="font-bold text-gray-800 mb-2">{t("profile", "surgeries")}</h4>
                                      <p className="text-gray-700 font-bold">{t("profile", "noneRecorded")}</p>
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-gray-800 mb-2">{t("profile", "familyHistory")}</h4>
                                      <p className="text-gray-700 font-bold">{t("profile", "notProvided")}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-gray-800 mb-2">Immunizations</h4>
                                    <p className="text-gray-700 font-bold">
                                      {profileData.vaccines?.map(v => `${v.name} (${new Date(v.date).toLocaleDateString()})`).join(', ') || 'None recorded'}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-gray-700 text-center py-4 font-bold">No medical history recorded</p>
                              )}
                            </>
                          )}

                          {item.value === "imaging" && (
                            <>
                              {profileData.imaging?.length ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                  {profileData.imaging.map((img, index) => (
                                    <div key={index} className="relative group cursor-pointer">
                                      <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[inset_2px_2px_4px_rgba(174,184,194,0.4),inset_-2px_-2px_4px_rgba(255,255,255,0.7)]" />
                                      <img
                                        src={img.url}
                                        alt={`${img.type} ${new Date(img.date).toLocaleDateString()}`}
                                        className="relative rounded-lg w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                                      />
                                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                                        <Eye className="h-6 w-6 text-white" />
                                      </div>
                                      <p className="text-xs text-gray-700 font-bold mt-2 text-center">
                                        {new Date(img.date).toLocaleDateString()}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">No imaging reports available</p>
                              )}
                            </>
                          )}

                          {item.value === "visit_history" && (
                            <>
                              {profileData.visitHistory?.length ? (
                                <div className="relative rounded-xl overflow-hidden">
                                  <div className="absolute inset-0 bg-[#eaeef2] shadow-[inset_3px_3px_6px_rgba(174,184,194,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                  <Table className="relative">
                                    <TableHeader>
                                      <TableRow className="hover:bg-transparent border-gray-300/50">
                                        <TableHead className="font-bold text-gray-800">Date</TableHead>
                                        <TableHead className="font-bold text-gray-800">Doctor</TableHead>
                                        <TableHead className="font-bold text-gray-800">Reason</TableHead>
                                        <TableHead className="font-bold text-gray-800">Type</TableHead>
                                        <TableHead className="font-bold text-gray-800">Status</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody className="text-sm">
                                      {profileData.visitHistory.map((visit, index) => (
                                        <TableRow key={index} className="border-gray-300/50 hover:bg-transparent transition-colors">
                                          <TableCell className="font-bold text-gray-700">{new Date(visit.date).toLocaleDateString()}</TableCell>
                                          <TableCell className="text-gray-700 font-bold">{visit.doctor}</TableCell>
                                          <TableCell className="text-gray-700 font-bold">{visit.reason}</TableCell>
                                          <TableCell>
                                            <Badge variant="outline" className="bg-transparent text-blue-700 border-0 shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] font-bold">
                                              {visit.type}
                                            </Badge>
                                          </TableCell>
                                          <TableCell>
                                            <Badge
                                              variant="default"
                                              className="bg-green-500/10 text-green-700 border-0 shadow-[inset_2px_2px_3px_rgba(174,184,194,0.3),inset_-2px_-2px_3px_rgba(255,255,255,0.5)] font-bold"
                                            >
                                              {visit.status}
                                            </Badge>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              ) : (
                                <p className="text-gray-700 text-center py-8 font-bold">No visit history available</p>
                              )}
                            </>
                          )}

                          {item.value === "settings" && (
                            <div>
                              <p className="text-gray-700 font-bold mb-4">
                                Manage account settings, notification preferences, and privacy controls.
                              </p>
                              <div className="relative inline-block">
                                <div className="absolute inset-0 bg-[#eaeef2] rounded-xl shadow-[3px_3px_6px_rgba(174,184,194,0.4),-3px_-3px_6px_rgba(255,255,255,0.7)]" />
                                <Button variant="ghost" className="relative rounded-xl bg-transparent text-blue-600 hover:text-blue-700 font-bold hover:shadow-[inset_3px_3px_6px_rgba(174,184,194,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.7)]" asChild>
                                  <a href="/settings">Manage Settings</a>
                                </Button>
                              </div>
                            </div>
                          )}
                        </AccordionContent>
                      </div>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </>
  );
};

export default PatientProfilePage;