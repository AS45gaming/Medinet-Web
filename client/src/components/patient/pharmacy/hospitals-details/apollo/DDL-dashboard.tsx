import {
  User,
  CalendarCheck,
  FileText,
  Clock,
  Stethoscope,
  Calendar,
  Clock4,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  const patientStats = [
   
  ];

  const recentDoctors = [
    {
      id: 1,
      name: "Dr. Rajesh Kumar",
      specialization: "Cardiology",
      available: true,
      fee: "₹800",
    },
    {
      id: 2,
      name: "Dr. Priya Sharma",
      specialization: "Neurology",
      available: true,
      fee: "₹950",
    },
    {
      id: 3,
      name: "Dr. Amit Patel",
      specialization: "Orthopedics",
      available: false,
      fee: "₹700",
    },
    {
      id: 4,
      name: "Dr. Meera Reddy",
      specialization: "Pediatrics",
      available: true,
      fee: "₹600",
    },
    {
      id: 5,
      name: "Dr. Anil Gupta",
      specialization: "Dermatology",
      available: true,
      fee: "₹500",
    },
    {
      id: 6,
      name: "Dr. Kavita Menon",
      specialization: "Gynecology",
      available: true,
      fee: "₹1,000",
    },
    {
      id: 7,
      name: "Dr. Sameer Joshi",
      specialization: "ENT",
      available: false,
      fee: "₹550",
    },
    {
      id: 8,
      name: "Dr. Neha Verma",
      specialization: "Endocrinology",
      available: true,
      fee: "₹1,200",
    },
    {
      id: 9,
      name: "Dr. Arjun Singh",
      specialization: "General Medicine",
      available: true,
      fee: "₹400",
    },
    {
      id: 10,
      name: "Dr. Ritu Desai",
      specialization: "Ophthalmology",
      available: true,
      fee: "₹750",
    },
  ];

  const healthMetrics = [
    {
      id: 1,
      title: "Blood Pressure",
      value: "120/80",
      unit: "mmHg",
      status: "normal",
      trend: "stable",
      lastChecked: "Today, 8:00 AM",
    },
    {
      id: 2,
      title: "Heart Rate",
      value: "72",
      unit: "bpm",
      status: "normal",
      trend: "stable",
      lastChecked: "Today, 8:00 AM",
    },
    {
      id: 3,
      title: "Blood Sugar",
      value: "98",
      unit: "mg/dL",
      status: "normal",
      trend: "improving",
      lastChecked: "Yesterday, 7:30 AM",
    },
    {
      id: 4,
      title: "Weight",
      value: "68",
      unit: "kg",
      status: "normal",
      trend: "stable",
      lastChecked: "2 days ago",
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, Plaban!</h1>
        <p className="text-blue-100">
          Here's your health summary and upcoming appointments
        </p>
        <div className="flex items-center mt-4 space-x-4 text-sm">
          <span className="bg-white/20 px-3 py-1 rounded-full">
            Patient ID: PT2024001
          </span>
          <span className="bg-white/20 px-3 py-1 rounded-full">
            APOLLO Bhubaneswar
          </span>
        </div>
      </div>

      {/* Patient Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {patientStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              onClick={stat.onClick}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>


  {/* Health Metrics */}

       <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Health Metrics
          </h3>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthMetrics.map((metric) => (
            <div
              key={metric.id}
              className="bg-gray-50 rounded-lg p-4 text-center"
            >
              <p className="text-sm font-medium text-gray-600">
                {metric.title}
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {metric.value}{" "}
                <span className="text-sm font-normal">{metric.unit}</span>
              </p>
              <div className="flex items-center justify-center mt-2 space-x-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    metric.status === "normal"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {metric.status}
                </span>
                <span className="text-xs text-gray-500">{metric.trend}</span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Last checked: {metric.lastChecked}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Stethoscope  className="w-5 h-5 mr-2 text-blue-600" />
            Doctor Available
          </h3>
        </div>
        <div className="p-4 space-y-3">
          {recentDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{doctor.name}</p>
                  <p className="text-xs text-gray-600">
                    {doctor.specialization}
                  </p>
                  <p className="text-xs text-gray-500">
                    {doctor.available ? "Available" : "Unavailable"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

     
    </div>
  );
};

export default Dashboard;
