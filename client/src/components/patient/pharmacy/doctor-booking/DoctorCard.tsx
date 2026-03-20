import { Card, CardContent, CardHeader } from "../../../../ui/card";
import { Button } from "../../../../ui/button";
import { Badge } from "../../../../ui/badge";
import { Star, MapPin, Clock, Video, Phone, Heart, Shield, Languages, Zap, Calendar } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

interface Slot {
  date: string;
  time: string;
  type: 'online' | 'physical';
}

interface Location {
  lat: number;
  lng: number;
  address: string;
  city: string;
  state: string;
}

interface DoctorCardProps {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  hospital: string;
  experience: string;
  image: string;
  clinic: string;
  photo?: string;
  qualification: string;
  speciality: string;
  gender: 'male' | 'female';
  reviews: number;
  fees: number;
  languages: string[];
  location: Location;
  availabilityType: 'online' | 'physical' | 'both';
  slots: Slot[];
  availableToday: boolean;
  availability?: string;
  verified?: boolean;
  responseTime?: string;
  satisfactionRate?: number;
  nextAvailableSlot?: string;
}

export function DoctorCard({
  id,
  name,
  specialty,
  rating,
  reviewCount,
  hospital,
  experience,
  image,
  availability,
  location,
  fees,
  languages = [],
  availabilityType,
  verified = true,
  responseTime = "2 hours",
  satisfactionRate = 95,
  nextAvailableSlot = "Today 2:00 PM"
}: DoctorCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const navigate = useNavigate();

  const openGoogleMaps = () => {
    const { lat, lng, address, city, state } = location;
    const encodedAddress = encodeURIComponent(`${address}, ${city}, ${state}`);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}&travelmode=driving`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openAppleMaps = () => {
    const { lat, lng, address, city, state } = location;
    const encodedAddress = encodeURIComponent(`${address}, ${city}, ${state}`);
    const url = `http://maps.apple.com/?daddr=${encodedAddress}&dirflg=d`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openNavigation = () => {
    // Check if user is on iOS device
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

    if (isIOS) {
      openAppleMaps();
    } else {
      openGoogleMaps();
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  const getAvailabilityBadge = () => {
    if (availability?.toLowerCase().includes('today')) {
      return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Available Today</Badge>;
    }
    if (availability?.toLowerCase().includes('tomorrow')) {
      return <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Available Tomorrow</Badge>;
    }
    return null; // Don't show confusing 'Check Availability' badge
  };

  return (
    <div
      id={`card-${specialty.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('a') && !target.closest('button')) {
          navigate('/medical-booking');
        }
      }}
      className="cursor-pointer h-full transition-transform"
    >
    <Card className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-gray-200/60 overflow-hidden h-full">
      {/* Header with Gradient Background */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200/60">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              {/* Doctor Avatar with Status */}
              <div className="relative">
                <img
                  src={image}
                  alt={name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                />
                {verified && (
                  <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1 shadow-sm">
                    <Shield className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* Doctor Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-lg text-gray-900 truncate">{name}</h3>
                    <p className="text-blue-600 font-semibold text-sm">{specialty}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setIsFavorite(!isFavorite)}
                  >
                    <Heart
                      className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
                    />
                  </Button>
                </div>

                {/* Rating and Reviews */}
                <div className="flex items-center gap-2 mb-2">
                  {renderStars(rating)}
                  <span className="text-sm font-semibold text-gray-900">{rating}</span>
                  <span className="text-sm text-gray-600">({reviewCount} reviews)</span>
                </div>

                {/* Quick Stats */}
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-green-500" />
                    <span>{responseTime} response</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-500" />
                    <span>{satisfactionRate}% satisfaction</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Location and Availability */}
        <div className="space-y-3">
          {/* Hospital and Location */}
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 text-sm">{hospital}</p>
              <p className="text-gray-600 text-sm truncate">
                {location.address}, {location.city}, {location.state}
              </p>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-blue-600 text-xs font-normal"
                onClick={openNavigation}
              >
                Get Directions →
              </Button>
            </div>
          </div>

          {/* Availability */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <div className="flex-1 flex items-center justify-between">
              <span className="text-gray-700 text-sm">{availability}</span>
              {getAvailabilityBadge()}
            </div>
          </div>

          {/* Next Available Slot */}
          {nextAvailableSlot && (
            <div className="bg-blue-50 rounded-lg p-2 text-center">
              <p className="text-xs text-blue-700 font-medium">
                Next: {nextAvailableSlot}
              </p>
            </div>
          )}
        </div>

        {/* Consultation Fee */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Consultation Fee</span>
          <span className="text-lg font-bold text-gray-900">${fees}</span>
        </div>

        {/* Languages */}
        {languages.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <Languages className="w-4 h-4 text-gray-500" />
            <span className="text-gray-600">Speaks: </span>
            <div className="flex flex-wrap gap-1">
              {languages.slice(0, 2).map((lang, index) => (
                <Badge key={index} variant="outline" className="text-xs bg-white">
                  {lang}
                </Badge>
              ))}
              {languages.length > 2 && (
                <Badge variant="outline" className="text-xs bg-white">
                  +{languages.length - 2} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          {/* Quick Book Buttons */}
          <div className="grid grid-cols-2 gap-2">


          </div>

          {/* Detailed Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" asChild className="h-9">
              <Link to={`/doctor/${id}`} className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Profile
              </Link>
            </Button>
            <Button size="sm" asChild className="h-9 bg-green-600 hover:bg-green-700">
              <Link to={`/book/${id}`} className="flex items-center gap-2">
                Book Now
              </Link>
            </Button>
          </div>
        </div>

        {/* Experience Badge */}
        <div className="flex justify-center">
          <Badge variant="secondary" className="bg-orange-50 text-orange-700 border-orange-200 text-xs">
            {experience} experience
          </Badge>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}