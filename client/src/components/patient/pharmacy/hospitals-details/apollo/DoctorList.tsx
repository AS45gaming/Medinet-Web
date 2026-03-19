

import type React from "react"
import { useState } from "react"
import { Search, Filter, Users, SortAsc } from "lucide-react"
import type { Doctor } from "./Doctor"
import DoctorCard from "./card-Doctor"

interface DoctorListProps {
  doctors: Doctor[]
  onBookAppointment: (doctorId: number) => void
}

const DoctorList: React.FC<DoctorListProps> = ({ doctors, onBookAppointment }) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("All")
  const [sortBy, setSortBy] = useState("name")

  const specialties = ["All", ...new Set(doctors.map((doctor) => doctor.specialty))]

  const filteredAndSortedDoctors = doctors
    .filter((doctor) => {
      const matchesSearch =
        doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.hospital.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesSpecialty = selectedSpecialty === "All" || doctor.specialty === selectedSpecialty
      return matchesSearch && matchesSpecialty
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "rating":
          return b.rating - a.rating
        case "experience":
          return b.experience - a.experience
        case "fee":
          return a.consultationFee - b.consultationFee
        default:
          return 0
      }
    })

  return (
    <section className="py-12 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Expert Doctors</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Meet our team of highly qualified and experienced doctors, dedicated to providing exceptional healthcare
            services.
          </p>
        </div>

        {/* Search, Filter, and Sort */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search doctors by name, specialty, or hospital..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex gap-4">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white min-w-[180px]"
              >
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <SortAsc className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="name">Sort by Name</option>
                <option value="rating">Sort by Rating</option>
                <option value="experience">Sort by Experience</option>
                <option value="fee">Sort by Fee</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center space-x-2 mb-6">
          <Users className="w-5 h-5 text-gray-500" />
          <span className="text-gray-600">
            {filteredAndSortedDoctors.length} doctor{filteredAndSortedDoctors.length !== 1 ? "s" : ""} found
          </span>
        </div>

        {/* Doctor Cards */}
        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAndSortedDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} onBookAppointment={onBookAppointment} />
          ))}
        </div>

        {filteredAndSortedDoctors.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Users className="w-16 h-16 mx-auto" />
            </div>
            <p className="text-gray-500 text-lg mb-2">No doctors found matching your criteria.</p>
            <p className="text-gray-400">Try adjusting your search or filter options.</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default DoctorList
