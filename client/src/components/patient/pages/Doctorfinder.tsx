import React, { useEffect, useMemo, useState } from 'react';
import { Layout } from '../pages/Layout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../../ui/card';
import { Input } from '../../../ui/input';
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
  Stethoscope,
  MapPin,
  CalendarDays,
  Building,
  User,
  Star,
  Loader2,
  Filter,
} from 'lucide-react';
import { useDoctors } from '../../../hooks/useDoctors';
import { DoctorCard } from '../pharmacy/doctor-booking/DoctorCard';
import { specialties } from '../pharmacy/doctor-booking/specialties';

export default function DoctorFinder() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [availabilityType, setAvailabilityType] = useState('all');
  const [minRating, setMinRating] = useState('0');
  const [selectedGender, setSelectedGender] = useState('all');

  const { doctors, loading, error } = useDoctors({
    specialization: selectedSpecialty === 'all' ? undefined : selectedSpecialty,
    city: selectedCity === 'all' ? undefined : selectedCity,
    availabilityType: availabilityType === 'all' ? undefined : availabilityType,
    minRating: parseFloat(minRating),
    gender: selectedGender === 'all' ? undefined : selectedGender,
    limit: 100
  });

  const filteredDoctors = useMemo(() => {
    let list = doctors;

    if (!searchTerm) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.hospital.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q)
    );
  }, [doctors, searchTerm]);

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50 pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Find Your Expert Doctor
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Search from thousands of verified medical professionals and book your appointment instantly.
            </p>
          </div>

          {/* Search and Filter Bar */}
          <Card className="mb-10 shadow-lg border-0 bg-white/80 backdrop-blur-md sticky top-24 z-10 p-2">
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Doctor, clinic, hospital..."
                  className="pl-10 h-12 bg-gray-50/50 border-gray-200"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="h-12 bg-gray-50/50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-blue-500" />
                    <SelectValue placeholder="Specialty" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  {specialties.map(s => (
                    <SelectItem key={s.id} value={s.title}>{s.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="h-12 bg-gray-50/50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <SelectValue placeholder="City" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Everywhere</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Mumbai">Mumbai</SelectItem>
                  <SelectItem value="Bangalore">Bangalore</SelectItem>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                </SelectContent>
              </Select>

              <Select value={availabilityType} onValueChange={setAvailabilityType}>
                <SelectTrigger className="h-12 bg-gray-50/50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-green-500" />
                    <SelectValue placeholder="Type" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Public & Online</SelectItem>
                  <SelectItem value="online">Online Only</SelectItem>
                  <SelectItem value="physical">Physical Visit</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedGender} onValueChange={setSelectedGender}>
                <SelectTrigger className="h-12 bg-gray-50/50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-500" />
                    <SelectValue placeholder="Gender" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>

              <Select value={minRating} onValueChange={setMinRating}>
                <SelectTrigger className="h-12 bg-gray-50/50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <SelectValue placeholder="Min Rating" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">All Ratings</SelectItem>
                  <SelectItem value="4">4.0+ Stars</SelectItem>
                  <SelectItem value="4.5">4.5+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {loading ? 'Searching...' : `${filteredDoctors.length} Doctors Found`}
              </h2>
              {!loading && (
                <Button variant="ghost" className="text-blue-600 hover:text-blue-700 font-semibold" onClick={() => {
                  setSelectedSpecialty('all');
                  setSelectedCity('all');
                  setAvailabilityType('all');
                  setMinRating('0');
                  setSelectedGender('all');
                  setSearchTerm('');
                }}>
                  Clear All Filters
                </Button>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-4">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                <p className="text-lg text-gray-500 font-medium">Loading verified doctors...</p>
              </div>
            ) : error ? (
              <Card className="border-red-100 bg-red-50/30">
                <CardContent className="p-10 text-center">
                  <p className="text-red-600 font-semibold mb-2">Oops! Something went wrong.</p>
                  <p className="text-red-500 text-sm">{error}. Please try again later.</p>
                  <Button className="mt-4 bg-red-600 hover:bg-red-700" onClick={() => window.location.reload()}>Retry</Button>
                </CardContent>
              </Card>
            ) : filteredDoctors.length === 0 ? (
              <div className="text-center py-32 bg-white rounded-3xl border border-dashed border-gray-300">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Filter className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mt-4">No results found</h3>
                <p className="text-gray-500 max-w-sm mx-auto mt-2">
                  Try adjusting your filters or search terms to find what you're looking for.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDoctors.map((doctor) => (
                  <DoctorCard key={doctor.id} {...(doctor as any)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
