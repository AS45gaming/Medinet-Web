import { useState } from "react";
import { Calendar, Clock, User, Phone, Search, Filter, Video, MessageSquare, Mic } from "lucide-react";

const PatientAppointments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [consultationTypeFilter, setConsultationTypeFilter] = useState("All");

  const appointments = [
    {
      id: 1,
      doctor: "Dr. Rajesh Kumar",
      specialty: "Cardiology",
      date: "2024-01-16",
      time: "09:00 AM",
      status: "Confirmed",
      consultationType: "Video",
      duration: "30 min",
      fee: "₹800",
      symptoms: "Chest pain, shortness of breath",
    },
    {
      id: 2,
      doctor: "Dr. Priya Sharma",
      specialty: "Neurology",
      date: "2024-01-16",
      time: "10:30 AM",
      status: "Completed",
      consultationType: "Voice",
      duration: "20 min",
      fee: "₹950",
      symptoms: "Persistent headaches",
    },
    {
      id: 3,
      doctor: "Dr. Amit Patel",
      specialty: "Orthopedics",
      date: "2024-01-17",
      time: "11:00 AM",
      status: "Scheduled",
      consultationType: "Message",
      duration: "-",
      fee: "₹700",
      symptoms: "Knee pain after injury",
    },
    {
      id: 4,
      doctor: "Dr. Meera Reddy",
      specialty: "Pediatrics",
      date: "2024-01-18",
      time: "02:00 PM",
      status: "Confirmed",
      consultationType: "Video",
      duration: "45 min",
      fee: "₹600",
      symptoms: "Child's fever and cough",
    },
  ];

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch = appointment.doctor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || appointment.status === statusFilter;
    const matchesType = consultationTypeFilter === "All" || appointment.consultationType === consultationTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "Confirmed":
      case "Scheduled":
        return "bg-blue-100 text-blue-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getConsultationIcon = (type) => {
    switch (type) {
      case "Video":
        return <Video className="w-4 h-4" />;
      case "Voice":
        return <Mic className="w-4 h-4" />;
      case "Message":
        return <MessageSquare className="w-4 h-4" />;
      default:
        return <Phone className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl font-bold text-gray-900">My Appointments</h1>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search doctors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-10 pr-8 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="All">All Status</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={consultationTypeFilter}
                    onChange={(e) => setConsultationTypeFilter(e.target.value)}
                    className="pl-10 pr-8 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="All">All Types</option>
                    <option value="Video">Video</option>
                    <option value="Voice">Voice</option>
                    <option value="Message">Message</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Appointments List */}
        <div className="p-4 md:p-6">
          {filteredAppointments.length > 0 ? (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{appointment.doctor}</h4>
                        <p className="text-sm text-gray-600">{appointment.specialty}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          <span className="font-medium">Symptoms:</span> {appointment.symptoms}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center justify-end space-x-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{appointment.date}</span>
                        </div>
                        <div className="flex items-center justify-end space-x-2 text-sm text-gray-600 mt-1">
                          <Clock className="w-4 h-4" />
                          <span>{appointment.time}</span>
                        </div>
                        <div className="flex items-center justify-end space-x-2 text-sm text-gray-600 mt-1">
                          {getConsultationIcon(appointment.consultationType)}
                          <span>{appointment.consultationType} Consultation</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                        <span className="text-sm font-medium text-gray-900 mt-2">
                          Fee: {appointment.fee} ({appointment.duration})
                        </span>
                        <button className="mt-2 px-4 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                          {appointment.status === "Completed" ? "View Report" : "Join Now"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No appointments found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientAppointments;