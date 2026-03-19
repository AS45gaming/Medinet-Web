import { useState, useEffect } from "react";
import { Button } from "../../../../ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../../ui/card";
import { Badge } from "../../../../ui/badge";
import { Separator } from "../../../../ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../../../../ui/avatar";
import { ScrollArea } from "../../../../ui/scroll-area";
import { specialties } from "./specialties";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Calendar,
  Award,
  Languages,
  Shield,
  ThumbsUp,
  Video,
  MessageCircle,
  Heart,
  Share2,
  CheckCircle2,
  Sparkles,
  Zap,
  TrendingUp,
  Users,
  Clock4,
  BadgeCheck,
  Loader2
} from "lucide-react";

const DoctorProfile = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctors/public/doctor/${id}`);
        const data = await response.json();
        if (data.success) {
          setDoctor(data.data);
        } else {
          setError(data.message || 'Doctor not found');
        }
      } catch (err) {
        setError('Failed to load doctor profile');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDoctorProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center space-y-4 text-slate-800">
          <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center text-red-500">
            <Users className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold">Inaccessible Doctor Profile</h1>
          <p className="max-w-md mx-auto opacity-70">
            We couldn't retrieve the details for this medical professional. The ID might be invalid or the profile is private.
          </p>
          <Button asChild className="mt-4"><Link to="/doctor-finder">Browse All Specialists</Link></Button>
        </div>
      </div>
    );
  }

  const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  const specialtyInfo = specialties.find(s => s.title.toLowerCase() === doctor.specialization.toLowerCase());

  const stats = [
    { icon: Star, label: "Patient Rating", value: `${doctor.rating || 4.5}` },
    { icon: Users, label: "Patients Treated", value: (doctor.reviewCount * 10 || 50).toLocaleString() },
    { icon: Clock4, label: "Response", value: "2 hours" },
    { icon: TrendingUp, label: "Experience", value: `${doctor.yearsOfExperience || 5} years` },
  ];

  const renderStars = (rating: number, size = "w-4 h-4") => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`${size} ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" asChild className="gap-2">
            <Link to="/doctor-finder">
              <ArrowLeft className="w-4 h-4" />
              Back to Search
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsFavorite(!isFavorite)} className="gap-2">
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              {isFavorite ? 'Saved' : 'Save'}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Card className="mb-8 border-0 shadow-lg bg-white overflow-hidden">
          <CardContent className="p-0">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-32 md:h-48"></div>
            <div className="px-8 pb-8 -mt-16 md:-mt-20">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <Avatar className="w-32 h-32 md:w-40 md:h-40 border-8 border-white shadow-xl">
                  <AvatarImage src={doctor.image} alt={doctorName} className="object-cover" />
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-3xl font-bold">{doctor.firstName[0]}{doctor.lastName[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 mt-4 md:mt-20">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-gray-900">{doctorName}</h1>
                        <BadgeCheck className="w-6 h-6 text-blue-500" />
                      </div>
                      <p className="text-xl text-blue-600 font-semibold mb-4">{doctor.specialization}</p>
                      <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex items-center gap-2">
                          {renderStars(doctor.rating || 4.5, "w-5 h-5")}
                          <span className="font-bold">{doctor.rating || 4.5}</span>
                          <span className="text-gray-500">({doctor.reviewCount || 0} reviews)</span>
                        </div>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{doctor.yearsOfExperience || 5} years Exp</Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-slate-900">${doctor.consultationFee}</p>
                      <p className="text-sm text-gray-500">Visit Fee</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                    {stats.map((stat, i) => (
                      <div key={i} className="bg-slate-50 p-4 rounded-2xl text-center border">
                        <stat.icon className="w-5 h-5 text-blue-600 mx-auto mb-2" />
                        <p className="font-bold text-gray-900">{stat.value}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white rounded-3xl p-6 shadow-sm border">
              <TabsList className="grid w-full grid-cols-3 mb-8 bg-slate-50 p-1">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="credentials">Education</TabsTrigger>
                <TabsTrigger value="reviews">Recent Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-8">
                <section>
                  <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" /> Professional Summary
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-lg">
                    {doctor.about || `Dr. ${doctor.lastName} is a highly dedicated ${doctor.specialization} with years of clinical experience. Specializing in advanced patient care, Dr. ${doctor.lastName} is committed to providing evidence-based medical solutions and personalized treatment plans for every patient.`}
                  </p>
                </section>

                <section className="bg-slate-50 rounded-2xl p-6 border border-dashed">
                  <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-red-500" /> Practice Location</h3>
                  <p className="font-semibold text-slate-800">{doctor.hospital || 'Private Medical Center'}</p>
                  <p className="text-slate-600 mt-1">{doctor.locationInfo?.address || 'Clinic Address'}, {doctor.locationInfo?.city || doctor.city}, {doctor.locationInfo?.state || doctor.state}</p>
                </section>
              </TabsContent>

              <TabsContent value="credentials" className="space-y-6">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><Award className="w-5 h-5 text-blue-600" /> Medical Qualifications</h3>
                <div className="space-y-4">
                  {(doctor.educations || doctor.education)?.map((edu: any, i: number) => (
                    <div key={i} className="flex gap-4 p-4 border rounded-2xl hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0"><Award className="w-6 h-6" /></div>
                      <div>
                        <p className="font-bold text-slate-900">{edu.degree}</p>
                        <p className="text-slate-600">{edu.institution}</p>
                        <p className="text-sm text-slate-400 font-medium">{edu.year}</p>
                      </div>
                    </div>
                  )) || (doctor.qualifications?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {doctor.qualifications.map((q: string, i: number) => (
                        <Badge key={i} variant="outline" className="bg-blue-50 text-blue-700">{q}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500">Qualification details coming soon.</p>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews">
                <div className="text-center py-12">
                  <ThumbsUp className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-900">Patient Feedback</h3>
                  <p className="text-slate-500 max-w-xs mx-auto mt-2">Verified patient reviews for Dr. {doctor.lastName} will appear here soon.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-600 to-indigo-800 text-white rounded-3xl overflow-hidden">
              <CardHeader className="pt-8 px-8">
                <CardTitle className="text-2xl font-bold">Instantly Book</CardTitle>
                <CardDescription className="text-blue-100 text-sm">Select your preferred visit type</CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-4">
                <Button className="w-full bg-white text-blue-600 hover:bg-white/90 h-14 text-lg font-bold rounded-2xl shadow-lg border-0" asChild>
                  <Link to={`/book/${id}`}>
                    <Calendar className="w-5 h-5 mr-3" /> Book Appointment
                  </Link>
                </Button>
                <p className="text-center text-xs text-blue-100 opacity-70">Secured with Medinet+ Protected Booking</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-0 shadow-sm">
              <CardContent className="p-6">
                <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Languages className="w-5 h-5 text-green-500" /> Communication</h4>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages?.map((lang: string, i: number) => <Badge key={i} variant="outline" className="bg-slate-50">{lang}</Badge>) || <Badge variant="outline">English</Badge>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;