import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bar, Pie, Line, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import html2pdf from "html2pdf.js";
import { FaDownload, FaShare, FaUserMd, FaArrowLeft, FaHospital, FaBrain, FaRobot, FaCalendar, FaMoneyBillWave } from "react-icons/fa";

// Register Chart.js components
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface Appointment {
  id: string;
  date: string;
  type: "online" | "offline";
  status: "booked" | "upcoming" | "cancelled";
  doctorId: string;
  patientId: string;
  amount: number;
}

interface Prescription {
  id: string;
  patientName: string;
  doctorName: string;
  date: string;
  medication: string;
}

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  image: string;
  qualifications: string;
  contact: string;
  onlineConsultations: number;
  offlineConsultations: number;
}

interface Spending {
  type: "online" | "offline";
  amount: number;
}

// Constant patient name
const PATIENT_NAME = "Plaban Mohanty";

// Mock data (replace with API calls)
const mockAppointments: Appointment[] = [
  { id: "1", date: "2025-01-15", type: "online", status: "booked", doctorId: "1", patientId: "p1", amount: 100 },
  { id: "2", date: "2025-08-20", type: "offline", status: "upcoming", doctorId: "2", patientId: "p2", amount: 120 },
  { id: "3", date: "2025-09-01", type: "online", status: "cancelled", doctorId: "1", patientId: "p3", amount: 100 },
  { id: "4", date: "2025-07-10", type: "offline", status: "booked", doctorId: "3", patientId: "p1", amount: 150 },
  { id: "5", date: "2025-08-25", type: "online", status: "upcoming", doctorId: "2", patientId: "p1", amount: 110 },
];

const mockPrescriptions: Prescription[] = [
  { id: "1", patientName: PATIENT_NAME, doctorName: "Dr. Jane Smith", date: "2025-01-15", medication: "Ibuprofen 200mg" },
  { id: "2", patientName: PATIENT_NAME, doctorName: "Dr. John Doe", date: "2025-08-20", medication: "Amoxicillin 500mg" },
];

const mockDoctors: Doctor[] = [
  {
    id: "1",
    name: "John Doe",
    specialization: "Cardiologist",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    qualifications: "MD, Cardiology",
    contact: "john.doe@hospital.com",
    onlineConsultations: 50,
    offlineConsultations: 30,
  },
  {
    id: "2",
    name: "Jane Smith",
    specialization: "Dermatologist",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    qualifications: "MD, Dermatology",
    contact: "jane.smith@hospital.com",
    onlineConsultations: 40,
    offlineConsultations: 20,
  },
  {
    id: "3",
    name: "Robert Johnson",
    specialization: "Neurologist",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    qualifications: "MD, Neurology",
    contact: "robert.johnson@hospital.com",
    onlineConsultations: 35,
    offlineConsultations: 45,
  },
];

const Dashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(mockPrescriptions);
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const navigate = useNavigate();

  // Fetch data (mocked for now)
  useEffect(() => {
    // Replace with API calls, e.g., fetch("/api/appointments")
    // setAppointments(response.data);
  }, []);

  // Calculate statistics
  const getStats = (period: "yearly" | "monthly" | "weekly") => {
    const now = new Date("2025-09-04");
    const startDate = new Date();
    if (period === "yearly") startDate.setFullYear(now.getFullYear() - 1);
    else if (period === "monthly") startDate.setMonth(now.getMonth() - 1);
    else startDate.setDate(now.getDate() - 7);

    const filteredAppointments = appointments.filter(
      (appt) => new Date(appt.date) >= startDate && new Date(appt.date) <= now
    );

    const stats = {
      total: { online: 0, offline: 0 },
      upcoming: { online: 0, offline: 0 },
      cancelled: { online: 0, offline: 0 },
    };

    filteredAppointments.forEach((appt) => {
      if (appt.status === "booked") stats.total[appt.type]++;
      if (appt.status === "upcoming") stats.upcoming[appt.type]++;
      if (appt.status === "cancelled") stats.cancelled[appt.type]++;
    });

    return stats;
  };

  const yearlyStats = getStats("yearly");
  const monthlyStats = getStats("monthly");
  const weeklyStats = getStats("weekly");

  // Calculate spending
  const spending: Spending[] = appointments.reduce((acc, appt) => {
    const existing = acc.find((s) => s.type === appt.type);
    if (existing) existing.amount += appt.amount;
    else acc.push({ type: appt.type, amount: appt.amount });
    return acc;
  }, [] as Spending[]);

  // Stats cards data
  const statsCards = [
    {
      title: "Hospital Consultancy",
      value: "12",
      change: "+2",
      icon: <FaHospital className="text-blue-500 text-xl" />,
      color: "bg-blue-50 border-blue-200"
    },
    {
      title: "Doctor Visits",
      value: "8",
      change: "+1",
      icon: <FaUserMd className="text-green-500 text-xl" />,
      color: "bg-green-50 border-green-200"
    },
    {
      title: "Mental Health",
      value: "5",
      change: "+3",
      icon: <FaBrain className="text-purple-500 text-xl" />,
      color: "bg-purple-50 border-purple-200"
    },
    {
      title: "Chatbot Credits",
      value: "15",
      change: "-2",
      icon: <FaRobot className="text-orange-500 text-xl" />,
      color: "bg-orange-50 border-orange-200"
    },
  ];

  // Chart data for appointments
  const appointmentChartData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    datasets: [
      {
        label: "Online Consultations",
        data: [3, 5, 2, 4, 6, 7, 5, 8],
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 0.6,
      },
      {
        label: "Offline Consultations",
        data: [2, 4, 3, 5, 4, 3, 6, 5],
        backgroundColor: "rgba(16, 185, 129, 0.7)",
        borderColor: "rgba(16, 185, 129, 1)",
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 0.6,
      },
    ],
  };

  // Chart data for spending
  const spendingChartData = {
    labels: ["Online", "Offline", "Medicines", "Tests"],
    datasets: [
      {
        data: [45, 30, 15, 10],
        backgroundColor: [
          "rgba(59, 130, 246, 0.7)",
          "rgba(16, 185, 129, 0.7)",
          "rgba(245, 158, 11, 0.7)",
          "rgba(239, 68, 68, 0.7)"
        ],
        borderColor: [
          "rgba(59, 130, 246, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(245, 158, 11, 1)",
          "rgba(239, 68, 68, 1)"
        ],
        borderWidth: 1,
      },
    ],
  };

  // Health trend data
  const healthTrendData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    datasets: [
      {
        label: "Health Score",
        data: [65, 70, 68, 75, 80, 78, 82, 85],
        borderColor: "rgba(139, 92, 246, 1)",
        backgroundColor: "rgba(139, 92, 246, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Handle prescription sharing
  const handleSharePrescription = (prescription: Prescription) => {
    alert(`Sharing prescription for ${prescription.patientName} via email...`);
  };

  // Handle prescription download
  const handleDownloadPrescription = (prescription: Prescription) => {
    const element = document.createElement("div");
    element.innerHTML = `
      <h2>Prescription</h2>
      <p><strong>Patient:</strong> ${prescription.patientName}</p>
      <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
      <p><strong>Date:</strong> ${prescription.date}</p>
      <p><strong>Medication:</strong> ${prescription.medication}</p>
    `;
    html2pdf().from(element).save(`prescription_${prescription.id}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] to-[#e2e8f0] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Patient Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back, {PATIENT_NAME}</p>
          </div>
          <button
            onClick={() => navigate("/patient-profile")}
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors bg-white px-4 py-2 rounded-lg shadow-sm"
          >
            <FaArrowLeft className="mr-2" /> Back to Profile
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((card, index) => (
            <div key={index} className={`${card.color} border rounded-xl p-4 shadow-sm`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 text-sm">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
                  <p className={`text-xs mt-1 ${card.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {card.change} from last month
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-white shadow-sm">
                  {card.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            {/* Appointment Statistics */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <FaCalendar className="mr-2 text-blue-500" /> Appointment Statistics
                </h2>
                <div className="flex space-x-2">
                  <button className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">Monthly</button>
                  <button className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Yearly</button>
                </div>
              </div>
              <Bar
                data={appointmentChartData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        usePointStyle: true,
                      }
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                      }
                    },
                    x: {
                      grid: {
                        display: false,
                      }
                    }
                  },
                }}
                height={250}
              />
            </div>

            {/* Health Trend */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Health Progress Trend</h2>
              <Line
                data={healthTrendData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      display: false
                    },
                  },
                  scales: {
                    y: {
                      min: 50,
                      max: 100,
                      grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                      }
                    },
                    x: {
                      grid: {
                        display: false,
                      }
                    }
                  },
                }}
                height={200}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Spending Overview */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <FaMoneyBillWave className="mr-2 text-green-500" /> Spending Distribution
                </h2>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-64 h-64">
                  <Doughnut
                    data={spendingChartData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            usePointStyle: true,
                            padding: 15
                          }
                        },
                      },
                      cutout: '60%',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Upcoming Appointments */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Appointments</h2>
              <div className="space-y-4">
                {appointments.filter(a => a.status === 'upcoming').slice(0, 3).map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">
                        {appointment.type === 'online' ? 'Online' : 'Offline'} Consultation
                      </p>
                      <p className="text-sm text-gray-600">{appointment.date}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      appointment.type === 'online' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {appointment.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Prescription Management */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Prescription Management</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="py-3 text-left text-gray-600 font-medium">Patient</th>
                  <th className="py-3 text-left text-gray-600 font-medium">Doctor</th>
                  <th className="py-3 text-left text-gray-600 font-medium">Date</th>
                  <th className="py-3 text-left text-gray-600 font-medium">Medication</th>
                  <th className="py-3 text-left text-gray-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((prescription) => (
                  <tr key={prescription.id} className="border-b hover:bg-gray-50">
                    <td className="py-3">{prescription.patientName}</td>
                    <td className="py-3">{prescription.doctorName}</td>
                    <td className="py-3">{prescription.date}</td>
                    <td className="py-3">
                      <span className="bg-blue-50 text-blue-700 text-sm px-2 py-1 rounded">
                        {prescription.medication}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex space-x-2">
                        <button
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          onClick={() => handleSharePrescription(prescription)}
                          title="Share"
                        >
                          <FaShare />
                        </button>
                        <button
                          className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          onClick={() => handleDownloadPrescription(prescription)}
                          title="Download"
                        >
                          <FaDownload />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Doctor Consultation Details */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Doctors</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start space-x-4">
                  <img src={doctor.image} alt={doctor.name} className="w-16 h-16 rounded-full object-cover" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg flex items-center">
                      <FaUserMd className="mr-2 text-indigo-600" /> Dr. {doctor.name}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">{doctor.specialization}</p>
                    <div className="flex justify-between mt-4 text-xs">
                      <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        Online: {doctor.onlineConsultations}
                      </span>
                      <span className="bg-green-50 text-green-700 px-2 py-1 rounded">
                        Offline: {doctor.offlineConsultations}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;