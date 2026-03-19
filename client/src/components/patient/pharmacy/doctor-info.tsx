// components/patient/pharmacy/doctor-info.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Card,
  CardContent,
} from '../../../ui/card';
import { Button } from '../../../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../ui/select';
import {
  Search,
  Star,
  MapPin,
  Phone,
  Video,
  Heart,
  Loader2,
  ArrowLeft,
  Users,
  Award,
  Clock,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import Specialties from "./doctor-booking/DD-Specialties.tsx";

import { useDoctors } from '../../../hooks/useDoctors';
import { DoctorCard } from './doctor-booking/DoctorCard';
import { specialties as globalSpecialties } from './doctor-booking/specialties';

// Types moved to useDoctors.ts

/* -------------------------------------------------
   COMPONENT
------------------------------------------------- */
export default function DoctorInfo() {
  const [activeTab, setActiveTab] = useState<'online' | 'physical'>('online');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('all');
  const [workflowStep, setWorkflowStep] = useState<'speciality' | 'results'>('speciality');
  const [selectedSpeciality, setSelectedSpeciality] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'fees' | 'experience'>('rating');
  const [selectedGender, setSelectedGender] = useState('all');

  // States/Filters from useDoctors hook
  const { doctors, loading, error } = useDoctors({
    specialization: selectedSpeciality && selectedSpeciality !== 'All Specialities' ? selectedSpeciality : undefined,
    state: selectedState !== 'all' ? selectedState : undefined,
    availabilityType: activeTab === 'online' ? 'online' : 'physical',
    gender: selectedGender,
    sortBy: sortBy,
    limit: 100
  });

  // Filtered and sorted doctors
  const filteredDoctors = useMemo(() => {
    let list = [...doctors];

    // Client-side filtering
    if (selectedGender !== 'all') {
      list = list.filter(d => d.gender?.toLowerCase() === selectedGender.toLowerCase());
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.hospital.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q)
      );
    }

    // Sort
    list.sort((a, b) => {
      switch (sortBy) {
        case 'rating': return b.rating - a.rating;
        case 'fees': return a.fees - b.fees;
        case 'experience':
          const expA = parseInt(a.experience) || 0;
          const expB = parseInt(b.experience) || 0;
          return expB - expA;
        default: return 0;
      }
    });

    return list;
  }, [doctors, searchQuery, selectedGender, sortBy]);

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  // Speciality selection
  const handleSpecialitySelect = (speciality: string) => {
    setSelectedSpeciality(speciality);
    setWorkflowStep('results');
  };

  const handleBack = () => {
    setWorkflowStep('speciality');
  };

  // Stats data
  const stats = [
    { icon: Users, number: "500+", label: "Expert Doctors" },
    { icon: Award, number: "10k+", label: "Happy Patients" },
    { icon: Clock, number: "24/7", label: "Availability" },
    { icon: TrendingUp, number: "98%", label: "Success Rate" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Enhanced Hero Section */}
      <div className="relative bg-gradient-to-r from-[#313647] to-[#8FABD4] overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group-hover:scale-105">
                    <Icon className="w-8 h-8 text-white mx-auto mb-3" />
                    <div className="text-2xl font-bold text-white">{stat.number}</div>
                    <div className="text-white/80 text-sm">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full text-sm font-semibold mb-6 border border-white/30">
              <Sparkles className="w-4 h-4" />
              Trusted by Thousands of Patients
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              Find Your Perfect
              <span className="block bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">
                Healthcare Specialist
              </span>
            </h1>

            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect with board-certified doctors for personalized care. Book online consultations or in-person visits with ease.
            </p>
          </div>
        </div>
      </div>

      {/* WORKFLOW SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-12 space-x-8">
          {/* Progress steps can be added here */}
        </div>

        {/* Speciality Selection */}
        {workflowStep === 'speciality' && (
          <div id="specialist-section" className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">What kind of specialist do you need?</h2>
              <p className="text-xl text-gray-600">Choose from our wide range of medical specialities</p>
            </div>
            <Specialties onSelect={handleSpecialitySelect} />
          </div>
        )}

        {/* Results View */}
        {workflowStep === 'results' && (
          <div className="max-w-7xl mx-auto">
            {/* Back button and header */}
            <div className="flex items-center justify-between mb-8">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Specialities
              </Button>
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedSpeciality} Doctors
              </h2>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search doctors, clinics, specialities..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <Select value={selectedGender} onValueChange={setSelectedGender}>
                  <SelectTrigger className="w-full md:w-32">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Gender</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="States" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    <SelectItem value="Delhi">Delhi</SelectItem>
                    <SelectItem value="Mumbai">Mumbai</SelectItem>
                    <SelectItem value="Bangalore">Bangalore</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Rating</SelectItem>
                    <SelectItem value="fees">Fees</SelectItem>
                    <SelectItem value="experience">Experience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Results */}
            {loading ? (
              <div className="flex justify-center items-center py-24">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              </div>
            ) : error ? (
              <div className="text-center py-12 text-red-500 bg-white rounded-xl border border-red-100">
                {error}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-dashed text-gray-500 font-medium">
                No doctors found matching your filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDoctors.map((doctor) => (
                  <DoctorCard key={doctor.id} {...(doctor as any)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}