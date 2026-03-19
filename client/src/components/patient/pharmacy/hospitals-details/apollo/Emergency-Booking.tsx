import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Phone, Calendar, MapPin } from "lucide-react";


export default function EmergencyBooking() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    patientName: "",
    phone: "",
    location: "",
    emergencyType: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Emergency booking submitted:", formData);
    navigate("/DD-my-appointment"); // redirect after booking
  };

  return (

      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <div className="bg-red-600 text-white py-6 shadow-lg sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 flex items-center space-x-3">
            <AlertTriangle className="w-7 h-7 text-white" />
            <h1 className="text-2xl font-bold">Emergency Booking</h1>
          </div>
        </div>

        {/* Form */}
        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Please fill in emergency details
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Patient Name */}
              <div>
                <label className="block text-gray-700 font-medium mb-1">Patient Name</label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleChange}
                  placeholder="Enter patient name"
                  required
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-gray-700 font-medium mb-1">Phone Number</label>
                <div className="flex items-center border rounded-lg px-3">
                  <Phone className="w-5 h-5 text-gray-500" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                    required
                    className="w-full px-3 py-3 focus:ring-0 outline-none"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-gray-700 font-medium mb-1">Location</label>
                <div className="flex items-center border rounded-lg px-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter current location"
                    required
                    className="w-full px-3 py-3 focus:ring-0 outline-none"
                  />
                </div>
              </div>

              {/* Emergency Type */}
              <div>
                <label className="block text-gray-700 font-medium mb-1">Emergency Type</label>
                <select
                  name="emergencyType"
                  value={formData.emergencyType}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="">Select Emergency Type</option>
                  <option value="Accident">Accident</option>
                  <option value="Cardiac">Cardiac Emergency</option>
                  <option value="Stroke">Stroke</option>
                  <option value="Respiratory">Respiratory Issues</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors shadow-lg"
              >
                <Calendar className="w-5 h-5" />
                <span>Confirm Emergency Booking</span>
              </button>
            </form>
          </div>
        </main>
      </div>
    
  );
}
