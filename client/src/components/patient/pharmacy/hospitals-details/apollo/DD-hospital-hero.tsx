import type React from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Shield,
  Star,
  Calendar,
} from "lucide-react";
import { hospitalInfo } from "./DD-Hospital-Info";
import { Link } from "react-router-dom";

const HospitalHero: React.FC = () => {
  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Hospital Image */}
          <div className="relative">
            <img
              src={hospitalInfo.image || "/placeholder.svg"}
              alt={hospitalInfo.name}
              className="w-full h-64 lg:h-80 object-cover rounded-2xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-2xl"></div>
            <div className="absolute bottom-4 left-4 text-white">
              <p className="text-sm font-medium">
                Trusted Healthcare Since 1983
              </p>
            </div>
          </div>

          {/* Hospital Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold text-indigo-800 mb-2">
                {hospitalInfo.name}
              </h1>
              <div className="flex items-center space-x-2 text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
                <span className="text-gray-600 ml-2">4.8 (2,450 reviews)</span>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed">
                {hospitalInfo.description}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-white rounded-xl shadow-md">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-sm font-medium text-gray-800">
                    {hospitalInfo.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-white rounded-xl shadow-md">
                <Phone className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-800">
                    {hospitalInfo.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-white rounded-xl shadow-md">
                <Mail className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-800">
                    {hospitalInfo.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-white rounded-xl shadow-md">
                <Clock className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-sm text-gray-500">Hours</p>
                  <p className="text-sm font-medium text-gray-800">
                    24/7 Emergency Care
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
    <Link
  to="/emergency-booking"
  className="flex items-center justify-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors shadow-lg"
>
  <Calendar className="w-5 h-5" />
  <span>Emergency Booking</span>
</Link>

            
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HospitalHero;
