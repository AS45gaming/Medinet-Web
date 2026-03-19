

import { Phone, Mail, MapPin, Clock, Shield, Navigation } from "lucide-react"
import { hospitalInfo } from "./DD-Hospital-Info.tsx"

const HospitalContactInfo = () => {
  const contactDetails = [
    {
      icon: Phone,
      title: "General Inquiries",
      value: hospitalInfo.phone,
      action: `tel:${hospitalInfo.phone}`,
      color: "bg-blue-500",
    },
    {
      icon: Shield,
      title: "Emergency",
      value: hospitalInfo.emergencyNumber,
      action: `tel:${hospitalInfo.emergencyNumber}`,
      color: "bg-red-500",
    },
    {
      icon: Mail,
      title: "Email",
      value: hospitalInfo.email,
      action: `mailto:${hospitalInfo.email}`,
      color: "bg-green-500",
    },
    {
      icon: MapPin,
      title: "Address",
      value: hospitalInfo.address,
      action: `https://maps.google.com/?q=${encodeURIComponent(hospitalInfo.address)}`,
      color: "bg-purple-500",
    },
  ]

  return (
    <section className="py-16 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Contact Information</h2>
          <p className="text-xl text-gray-600">Get in touch with us for appointments, inquiries, or emergencies</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {contactDetails.map((contact, index) => {
            const Icon = contact.icon
            return (
              <a
                key={index}
                href={contact.action}
                target={contact.title === "Address" ? "_blank" : undefined}
                rel={contact.title === "Address" ? "noopener noreferrer" : undefined}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105 group"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`${contact.color} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{contact.title}</h3>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{contact.value}</p>
              </a>
            )
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <a
              href={`tel:${hospitalInfo.emergencyNumber}`}
              className="flex items-center justify-center space-x-3 bg-red-600 text-white p-4 rounded-xl font-semibold hover:bg-red-700 transition-colors"
            >
              <Shield className="w-5 h-5" />
              <span>Emergency Call</span>
            </a>

            <a
              href={`tel:${hospitalInfo.phone}`}
              className="flex items-center justify-center space-x-3 bg-indigo-600 text-white p-4 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
            >
              <Phone className="w-5 h-5" />
              <span>Book Appointment</span>
            </a>

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(hospitalInfo.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-3 bg-green-600 text-white p-4 rounded-xl font-semibold hover:bg-green-700 transition-colors"
            >
              <Navigation className="w-5 h-5" />
              <span>Get Directions</span>
            </a>
          </div>
        </div>

        {/* Operating Hours */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white text-center">
          <Clock className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">We're Always Here for You</h3>
          <p className="text-blue-100 text-lg">24/7 Emergency Services Available</p>
          <p className="text-blue-200 mt-2">OPD Hours: 8:00 AM - 8:00 PM (Monday to Sunday)</p>
        </div>
      </div>
    </section>
  )
}

export default HospitalContactInfo
