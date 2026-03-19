import React, { useState } from "react";
import { Search, MapPin, Phone, Star, Clock, Filter, Grid, List } from "lucide-react";
import { Layout } from '../pages/Layout';
import { Link } from 'react-router-dom';

interface Clinic {
  name: string;
  address: string;
  phone: string;
  imageUrl: string;
  rating?: number;
  specialty?: string;
  openTime?: string;
  verified?: boolean;
}

const clinics: Clinic[] = [
  // --- Odisha Govt / Authorized Clinics ---
  {
    name: "Capital Urban Health Center",
    address: "Unit-6, Bhubaneswar",
    phone: "Free / ₹20 token",
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEHvrt7BpXPwO_MT7Q9ld_dnHaRk-NVEz0tQ&s",
    rating: 4.5,
    specialty: "General OPD",
    openTime: "8:00 AM - 2:00 PM",
    verified: true
  },
  {
    name: "Utkal Govt Child Care Clinic",
    address: "Chandrasekharpur, Bhubaneswar",
    phone: "Free OPD",
    imageUrl: "https://content.jdmagicbox.com/comp/bhubaneshwar/b8/0674px674.x674.190515153240.d2b8/catalogue/utkal-hospital-chandrasekharpur-bhubaneshwar-general-physician-doctors-8g58nxp7tf.jpg",
    rating: 4.3,
    specialty: "Pediatrics",
    openTime: "9:00 AM - 5:00 PM",
    verified: true
  },
  {
    name: "SCB Govt Dental Clinic",
    address: "SCB Campus, Cuttack",
    phone: "₹50 registration",
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9DHMzZUQ9ruyj4z8djq9ZKpBxtFcSCScF8A&s",
    rating: 4.6,
    specialty: "Dental Care",
    openTime: "9:00 AM - 4:00 PM",
    verified: true
  },
  {
    name: "Bhubaneswar Urban PHC",
    address: "Saheed Nagar, Bhubaneswar",
    phone: "Free Primary Care",
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYKd2QsQYO4aA3K2hbIoql1cHInLtI9Cyckg&s",
    rating: 4.1,
    specialty: "Primary Health",
    openTime: "9:00 AM - 1:00 PM",
    verified: true
  },
  {
    name: "Kalinga Govt Eye Clinic",
    address: "Acharya Vihar, Bhubaneswar",
    phone: "₹100 consult",
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSP4SBWGCazIfc_fYjPJFBLoJNDOk_LciabqQ&s",
    rating: 4.4,
    specialty: "Ophthalmology",
    openTime: "9:00 AM - 3:00 PM",
    verified: true
  },
  {
    name: "MKCG Diabetes Clinic",
    address: "Brahmapur, Ganjam",
    phone: "₹80 consult",
    imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG6W_iz_TtOLPN79VoNLRZOi7miNE107ALMQ&s",
    rating: 4.2,
    specialty: "Endocrinology",
    openTime: "10:00 AM - 2:00 PM",
    verified: true
  },
  {
    name: "VIMSAR Maternal Care Clinic",
    address: "Burla, Sambalpur",
    phone: "Free ANC/PNC",
    imageUrl: "https://via.placeholder.com/400x250?text=Maternal+Care&bg=f97316&color=white",
    rating: 4.5,
    specialty: "Maternity",
    openTime: "8:30 AM - 1:30 PM",
    verified: true
  },
  {
    name: "Capital Govt TB & Chest Clinic",
    address: "Unit-2, Bhubaneswar",
    phone: "Free DOTS Program",
    imageUrl: "https://via.placeholder.com/400x250?text=TB+Chest+Clinic&bg=be123c&color=white",
    rating: 4.6,
    specialty: "Pulmonology",
    openTime: "9:00 AM - 4:00 PM",
    verified: true
  },
  {
    name: "Rourkela Govt Skin Clinic",
    address: "Sector-19, Rourkela",
    phone: "₹50 consult",
    imageUrl: "https://via.placeholder.com/400x250?text=Skin+Clinic&bg=047857&color=white",
    rating: 4.3,
    specialty: "Dermatology",
    openTime: "9:00 AM - 3:00 PM",
    verified: true
  },
  {
    name: "Cuttack Govt ENT Clinic",
    address: "Mangalabag, Cuttack",
    phone: "₹70 consult",
    imageUrl: "https://via.placeholder.com/400x250?text=ENT+Clinic&bg=7c3aed&color=white",
    rating: 4.4,
    specialty: "ENT",
    openTime: "9:30 AM - 2:30 PM",
    verified: true
  },

  // --- Non-Odisha Govt Authorized Clinics ---
  {
    name: "Safdarjung Govt Clinic",
    address: "AIIMS Campus, New Delhi",
    phone: "Free OPD",
    imageUrl: "https://via.placeholder.com/400x250?text=Safdarjung+Clinic&bg=0f766e&color=white",
    rating: 4.7,
    specialty: "General Medicine",
    openTime: "8:00 AM - 1:00 PM",
    verified: true
  },
  {
    name: "KEM Govt Clinic",
    address: "Parel, Mumbai",
    phone: "₹100 consult",
    imageUrl: "https://via.placeholder.com/400x250?text=KEM+Clinic&bg=4338ca&color=white",
    rating: 4.6,
    specialty: "Multi-specialty",
    openTime: "9:00 AM - 5:00 PM",
    verified: true
  },
  {
    name: "JIPMER Urban Clinic",
    address: "Puducherry",
    phone: "Free OPD",
    imageUrl: "https://via.placeholder.com/400x250?text=JIPMER+Clinic&bg=b91c1c&color=white",
    rating: 4.5,
    specialty: "Community Health",
    openTime: "9:00 AM - 12:30 PM",
    verified: true
  },
  {
    name: "NIMHANS Mental Health Clinic",
    address: "Bangalore",
    phone: "₹150 consult",
    imageUrl: "https://via.placeholder.com/400x250?text=NIMHANS+Clinic&bg=15803d&color=white",
    rating: 4.8,
    specialty: "Psychiatry",
    openTime: "10:00 AM - 6:00 PM",
    verified: true
  },
  {
    name: "PGI Govt Diabetes Clinic",
    address: "Chandigarh",
    phone: "₹200 consult",
    imageUrl: "https://via.placeholder.com/400x250?text=PGI+Diabetes+Clinic&bg=ea580c&color=white",
    rating: 4.7,
    specialty: "Endocrinology",
    openTime: "9:00 AM - 2:00 PM",
    verified: true
  }
];

const itemsPerPage = 6;

const ClinicInfo: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");

  const specialties = ["all", ...Array.from(new Set(clinics.map(c => c.specialty)))];
  
  const filteredClinics = clinics.filter(clinic => {
    const matchesSearch = clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         clinic.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = selectedSpecialty === "all" || clinic.specialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  const total = Math.ceil(filteredClinics.length / itemsPerPage);
  const current = filteredClinics.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const topClinics = clinics.filter(c => c.verified && c.rating && c.rating >= 4.5).slice(0, 3);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleSpecialtyChange = (specialty: string) => {
    setSelectedSpecialty(specialty);
    setPage(1);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        {/* Header Section */}
        <div className="bg-white shadow-sm border-b mt-20">
          <div className="max-w-7xl mx-auto px-4 py-3 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Nearby Government Clinics
                </h1>
                <p className="text-gray-600 mt-2">Find the best healthcare providers in your area</p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600'}`}
                  >
                    <Grid size={20} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600'}`}
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-8">
        {/* Search and Filter Section */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search clinics by name or location..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-500" />
              <select
                value={selectedSpecialty}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm bg-white"
              >
                {specialties.map(specialty => (
                  <option key={specialty} value={specialty}>
                    {specialty === 'all' ? 'All Specialties' : specialty}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[3fr_1fr] gap-8">
          {/* Main Content */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">
                Showing {current.length} of {filteredClinics.length} clinics
              </p>
            </div>

            {/* Clinic Cards */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {current.map((clinic, i) => (
                  <div key={i} className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-indigo-200">
                    <div className="relative overflow-hidden">
                      <img 
                        src={clinic.imageUrl} 
                        alt={clinic.name} 
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                      {clinic.verified && (
                        <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                          <Star size={12} fill="white" />
                          Verified
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-sm font-medium text-gray-700">
                        {clinic.specialty}
                      </div>
                    </div>
                    
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                        {clinic.name}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin size={16} className="text-gray-400" />
                          <span className="text-sm">{clinic.address}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone size={16} className="text-gray-400" />
                          <span className="text-sm font-medium text-green-600">{clinic.phone}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock size={16} className="text-gray-400" />
                          <span className="text-sm">{clinic.openTime}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star size={16} className="text-yellow-400" fill="currentColor" />
                          <span className="text-sm font-medium">{clinic.rating}</span>
                        </div>
                        
                        
<Link
  to="/AR-Clinic"
  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 inline-block text-center"
>
  Book Now
</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {current.map((clinic, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6 border border-gray-100 hover:border-indigo-200">
                    <div className="flex flex-col md:flex-row gap-4">
                      <img 
                        src={clinic.imageUrl} 
                        alt={clinic.name} 
                        className="w-full md:w-32 h-32 object-cover rounded-lg" 
                      />
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">{clinic.name}</h3>
                          {clinic.verified && (
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                              Verified
                            </span>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-600">{clinic.address}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Phone size={16} className="text-gray-400" />
                            <span className="text-sm font-medium text-green-600">{clinic.phone}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Clock size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-600">{clinic.openTime}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Star size={16} className="text-yellow-400" fill="currentColor" />
                            <span className="text-sm font-medium">{clinic.rating} • {clinic.specialty}</span>
                          </div>
                        </div>
                        
                        <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200">
                          Book Appointment
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {total > 1 && (
              <div className="flex justify-center items-center mt-8 space-x-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                {Array.from({ length: total }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-lg font-medium transition-all ${
                      page === i + 1
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                        : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button
                  onClick={() => setPage(Math.min(total, page + 1))}
                  disabled={page === total}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Enhanced Sidebar */}
          <aside className="space-y-6">
            {/* Top Rated Clinics */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
              <h4 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
                <Star className="text-yellow-400" size={20} fill="currentColor" />
                Top Rated Clinics
              </h4>
              <div className="space-y-4">
                {topClinics.map((clinic, i) => (
                  <div key={i} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <img 
                      src={clinic.imageUrl} 
                      alt={clinic.name} 
                      className="w-12 h-12 rounded-lg object-cover" 
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">{clinic.name}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600">{clinic.address}</p>
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-400" fill="currentColor" />
                          <span className="text-xs font-medium">{clinic.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
              <h4 className="font-bold text-lg mb-4">Healthcare Stats</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-indigo-100">Total Clinics</span>
                  <span className="font-bold text-xl">{clinics.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-indigo-100">Verified</span>
                  <span className="font-bold text-xl">{clinics.filter(c => c.verified).length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-indigo-100">Specialties</span>
                  <span className="font-bold text-xl">{specialties.length - 1}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
      </div>
    </Layout>
  );
};

export default ClinicInfo;
