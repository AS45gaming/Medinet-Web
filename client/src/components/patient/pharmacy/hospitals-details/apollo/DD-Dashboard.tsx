import { useState } from "react";
import Sidebar from "./DD-Sidebar";
import Dashboard from "./DDL-dashboard";
import DoctorList from "./DoctorList";
import Appointments from "./DD- Appointments";
import Services from "./DD-Services";
import Contact from "./DD- Contact";
import { doctors } from "./doctors-data";
import { useNavigate } from "react-router-dom";

type ActiveSection = "dashboard" | "doctors" | "consultations" | "services" | "contact" | "myAppointments" | "home";

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("dashboard");
  const navigate = useNavigate();

  const handleBookAppointment = (doctorId: number) => {
    navigate(`/book-appointment/${doctorId}`);
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />;
      case "doctors":
        return <DoctorList doctors={doctors} onBookAppointment={handleBookAppointment} />;
      case "consultations":
        return <Appointments />;
      case "services":
        return <Services />;
      case "contact":
        return <Contact />;
      case "myAppointments":
        return <div>My Appointments Component</div>; // Add your MyAppointments component here
      case "home":
        navigate("/Apollo-Dashboard");
        return null;
      default:
        return <Dashboard />;
    }
  };

  const getSectionTitle = (): string => {
    switch (activeSection) {
      case "dashboard":
        return "Hospital Dashboard";
      case "doctors":
        return "Our Doctors";
      case "consultations":
        return "Appointments";
      case "services":
        return "Our Services";
      case "contact":
        return "Contact Us";
      case "myAppointments":
        return "My Appointments";
      case "home":
        return "Home";
      default:
        return "Hospital Dashboard";
    }
  };

  const getSectionDescription = (): string => {
    switch (activeSection) {
      case "dashboard":
        return "Welcome to APOLLO Hospital - Your health is our priority";
      case "doctors":
        return "Meet our team of experienced and qualified doctors";
      case "consultations":
        return "Manage and track all hospital appointments";
      case "services":
        return "Comprehensive healthcare services and facilities";
      case "contact":
        return "Get in touch with us for any inquiries or support";
      case "myAppointments":
        return "View and manage your medical appointments";
      case "home":
        return "Return to main dashboard";
      default:
        return "Welcome to APOLLO Hospital";
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={(section: ActiveSection) => setActiveSection(section)}
      />

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{getSectionTitle()}</h1>
              <p className="text-gray-600 text-sm">{getSectionDescription()}</p>
            </div>
            <div className="flex items-center space-x-6">
              {/* Header actions can be added here */}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {renderActiveSection()}
        </main>
      </div>
    </div>
  );
}