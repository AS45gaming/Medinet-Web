
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Button } from '../../ui/button';
import { ScrollArea } from '../../ui/scroll-area';
import { Separator } from '../../ui/separator';
import { Calendar, Clock, FileText, MessageCircle, User, Search, RefreshCw, Star, TrendingUp, Users } from 'lucide-react';
import { Badge } from '../../ui/badge';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from './doctor-navbar';
import Footer from './Doctor-footer';

const DoctorDashboard: React.FC<{ doctorId?: string }> = ({ doctorId: propDoctorId }) => {
  const { doctorId: paramDoctorId } = useParams();

  // Resolve the actual doctorId to use
  const DOCTOR_ID = React.useMemo(() => {
    if (propDoctorId) return propDoctorId;
    if (paramDoctorId) return paramDoctorId;

    const storedInfo = localStorage.getItem('doctorInfo');
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo);
        return info.id || info._id || "";
      } catch (e) {
        return "";
      }
    }
    return "";
  }, [propDoctorId, paramDoctorId]);

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [stats, setStats] = useState({
    todayPatients: 0,
    totalBookings: 0,
    completed: 0,
    pending: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!DOCTOR_ID) {
        setLoading(false);
        setError('Doctor ID not found. Please log in again.');
        return;
      }
      try {
        setLoading(true);
        setError('');

        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctor-bookings/doctor/${DOCTOR_ID}/stats`);

        if (!response.ok) throw new Error('Failed to fetch dashboard data');

        const res = await response.json();

        if (res.success) {
          setDashboardData(res.data);
          setStats({
            todayPatients: res.data.todayAppointments.count,
            totalBookings: res.data.statistics.total,
            completed: res.data.statistics.completed,
            pending: res.data.statistics.pending
          });
        } else {
          throw new Error(res.message || 'Failed to load dashboard data');
        }
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        setError(error.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [DOCTOR_ID]);

  const handleRefresh = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto px-4 py-32 flex items-center justify-center">
          <div className="text-center space-y-4">
            <RefreshCw className="w-12 h-12 animate-spin mx-auto text-blue-600" />
            <p className="text-blue-600 font-medium text-lg">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="container mx-auto px-4 pt-28 pb-12">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-2xl mb-8 flex items-center gap-3">
            <FileText className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Doctor Dashboard</h1>
            <p className="text-slate-500 text-lg mt-1">Manage your appointments and patient interactions</p>
          </div>

          <div className="mt-6 md:mt-0 flex flex-wrap gap-3">
            <Button variant="outline" className="rounded-xl h-12 px-6 font-bold" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl h-12 px-6 font-bold shadow-lg shadow-blue-200" onClick={() => navigate('/Appointments-Recive')}>
              <Calendar className="h-4 w-4 mr-2" /> All Appointments
            </Button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 font-medium text-sm mb-1">Today's Appointments</p>
                  <h3 className="text-3xl font-black text-slate-900">{stats.todayPatients}</h3>
                </div>
                <div className="p-4 bg-blue-50 rounded-2xl group-hover:bg-blue-100 transition-colors">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 font-medium text-sm mb-1">Pending Requests</p>
                  <h3 className="text-3xl font-black text-slate-900">{stats.pending}</h3>
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl group-hover:bg-amber-100 transition-colors">
                  <MessageCircle className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 font-medium text-sm mb-1">Total Patients</p>
                  <h3 className="text-3xl font-black text-slate-900">{stats.totalBookings}</h3>
                </div>
                <div className="p-4 bg-green-50 rounded-2xl group-hover:bg-green-100 transition-colors">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 font-medium text-sm mb-1">Completion Rate</p>
                  <h3 className="text-3xl font-black text-slate-900">
                    {stats.totalBookings > 0 ? Math.round((stats.completed / stats.totalBookings) * 100) : 0}%
                  </h3>
                </div>
                <div className="p-4 bg-purple-50 rounded-2xl group-hover:bg-purple-100 transition-colors">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Today's Schedule Timeline */}
          <Card className="lg:col-span-2 border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
            <CardHeader className="bg-slate-50/50 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">Today's Schedule</CardTitle>
                  <CardDescription className="text-slate-500">
                    {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </CardDescription>
                </div>
                <Badge className="bg-blue-100 text-blue-700 border-0 px-3 py-1 font-bold">
                  {dashboardData?.todayAppointments?.count || 0} Slots
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[450px]">
                <div className="p-6">
                  {dashboardData?.todayAppointments?.appointments?.length > 0 ? (
                    <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-slate-100">
                      {dashboardData.todayAppointments.appointments.map((appointment: any) => (
                        <div key={appointment._id} className="relative pl-10">
                          <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-white border-4 border-blue-100 shadow-sm z-10 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-blue-600" />
                          </div>
                          <div className="bg-slate-50 hover:bg-white hover:shadow-lg hover:shadow-slate-200 transition-all duration-300 p-5 rounded-2xl border border-transparent hover:border-slate-100">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-blue-600 font-black text-xl border shadow-sm">
                                  {appointment.patient.name[0]}
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-lg">{appointment.patient.name}</h4>
                                  <p className="text-slate-500 font-medium">
                                    {appointment.appointmentTime} • {appointment.consultationType}
                                  </p>
                                  <p className="text-sm text-slate-400 mt-1 italic">
                                    "{appointment.symptoms || 'General Checkup'}"
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className={cn(
                                  "px-3 py-1 rounded-lg border-0 font-bold",
                                  appointment.status === 'confirmed' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                                )}>
                                  {appointment.status.toUpperCase()}
                                </Badge>
                                <Button size="sm" variant="ghost" className="rounded-xl font-bold text-blue-600">Details</Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-[350px] flex flex-col items-center justify-center text-center p-8">
                      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                        <Calendar className="w-12 h-12 text-slate-300" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">No Appointments Today</h3>
                      <p className="text-slate-500 max-w-xs">You have no scheduled consultations for the rest of today. Take some rest!</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Upcoming & Quick Actions */}
          <div className="space-y-6">
            <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-bold">
                  <Star className="w-5 h-5 text-yellow-300" /> Professional Rating
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-8 text-center text-white">
                <div className="text-5xl font-black mb-2">4.9</div>
                <div className="flex justify-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-yellow-300 text-yellow-300" />)}
                </div>
                <p className="text-blue-100 font-medium">Top 5% Expert Doctor</p>
                <Separator className="my-6 bg-white/20" />
                <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold rounded-2xl h-12">
                  View Public Profile
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                <button className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors text-left group">
                  <div className="p-2 bg-blue-50 rounded-xl group-hover:bg-blue-100"><FileText className="w-5 h-5 text-blue-600" /></div>
                  <span className="font-bold text-slate-700">Write Prescription</span>
                </button>
                <button className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors text-left group">
                  <div className="p-2 bg-green-50 rounded-xl group-hover:bg-green-100"><Users className="w-5 h-5 text-green-600" /></div>
                  <span className="font-bold text-slate-700">Patient Records</span>
                </button>
                <button className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors text-left group">
                  <div className="p-2 bg-purple-50 rounded-xl group-hover:bg-purple-100"><RefreshCw className="w-5 h-5 text-purple-600" /></div>
                  <span className="font-bold text-slate-700">Update Availability</span>
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Helper for class merging
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default DoctorDashboard;
