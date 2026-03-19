// components/patient/appointment/AppointmentConfirmation.tsx
import React from "react";
import { useLocation, Link } from "react-router-dom";
import { CheckCircle, Calendar, MapPin, Phone, Download } from "lucide-react";

const AppointmentConfirmation = () => {
  const location = useLocation();
  const { hospital, appointmentData } = location.state || {};

  if (!hospital || !appointmentData) {
    return <div>No appointment data found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <Calendar className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Successful!</h1>
        <p className="text-gray-600 mb-6">Your appointment request is pending hospital confirmation</p>

        <div className="bg-gray-50 rounded-lg p-4 space-y-3 text-left mb-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-gray-500 text-xs uppercase font-bold">Appointment ID: {appointmentData.appointmentId}</span>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="font-medium">
              {new Date(appointmentData.date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })} at {appointmentData.time}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-green-600" />
            <span className="font-medium">{hospital.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-purple-600" />
            <span>{appointmentData.patient?.name || appointmentData.patientName} • {appointmentData.patient?.phone || appointmentData.patientPhone}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
            <Download className="h-4 w-4" />
            Download Receipt
          </button>
          <Link
            to="/medical-booking"
            className="block w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Back to Hospitals
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AppointmentConfirmation;