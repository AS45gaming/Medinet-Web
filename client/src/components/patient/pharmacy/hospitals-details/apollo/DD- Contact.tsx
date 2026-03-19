import { Phone, Mail, MapPin, Clock, MessageSquare, Heart, Stethoscope, Ambulance } from "lucide-react"
import { hospitalInfo } from "./DD-Hospital-Info"

const Contact = () => {
  const contactInfo = [
    {
      icon: Phone,
      title: "Phone",
      details: [hospitalInfo.phone, "Appointments & Inquiries"],
      color: "bg-blue-500",
      gradient: "from-blue-500 to-blue-600",
    },
    {
      icon: Mail,
      title: "Email",
      details: [hospitalInfo.email, "General Information"],
      color: "bg-green-500",
      gradient: "from-green-500 to-green-600",
    },
    {
      icon: MapPin,
      title: "Address",
      details: [hospitalInfo.address],
      color: "bg-purple-500",
      gradient: "from-purple-500 to-purple-600",
    },
    {
      icon: Clock,
      title: "Emergency",
      details: [hospitalInfo.emergencyNumber, "24/7 Emergency Services"],
      color: "bg-red-500",
      gradient: "from-red-500 to-red-600",
    },
  ]

  const departments = [
    { name: "Emergency & Trauma", phone: "+91 11 2692 5800", icon: Ambulance },
    { name: "Appointments Desk", phone: "+91 11 2692 5801", icon: Clock },
    { name: "Cardiology", phone: "+91 11 2692 5802", icon: Heart },
    { name: "Neurology", phone: "+91 11 2692 5803", icon: Stethoscope },
    { name: "Orthopedics", phone: "+91 11 2692 5804", icon: Stethoscope },
    { name: "Pediatrics", phone: "+91 11 2692 5805", icon: Heart },
    { name: "ICU", phone: "+91 11 2692 5806", icon: Ambulance },
    { name: "Laboratory", phone: "+91 11 2692 5807", icon: Stethoscope },
  ]

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Apollo Hospital</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          We're here to provide you with the best healthcare experience. Reach out to us through any of the following channels.
        </p>
      </div>

      {/* Contact Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {contactInfo.map((info, index) => {
          const Icon = info.icon
          return (
            <div 
              key={index} 
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className={`bg-gradient-to-r ${info.gradient} p-3 rounded-xl shadow-md`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{info.title}</h3>
              </div>
              <div className="space-y-2">
                {info.details.map((detail, idx) => (
                  <p 
                    key={idx} 
                    className={`text-gray-600 ${idx === 0 ? 'font-semibold text-gray-900' : 'text-sm'}`}
                  >
                    {detail}
                  </p>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department Contact Numbers */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Stethoscope className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Department Contact Numbers</h3>
          </div>
          <div className="space-y-4">
            {departments.map((dept, index) => {
              const DeptIcon = dept.icon
              return (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <DeptIcon className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-900">{dept.name}</span>
                  </div>
                  <a 
                    href={`tel:${dept.phone}`} 
                    className="text-blue-600 hover:text-blue-800 font-semibold hover:underline transition-colors"
                  >
                    {dept.phone}
                  </a>
                </div>
              )
            })}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <MessageSquare className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Send us a Message</h3>
          </div>

          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="Your contact number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
              <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200">
                <option value="">Select Department</option>
                <option value="cardiology">Cardiology</option>
                <option value="neurology">Neurology</option>
                <option value="orthopedics">Orthopedics</option>
                <option value="pediatrics">Pediatrics</option>
                <option value="emergency">Emergency</option>
                <option value="general">General Inquiry</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
              <input
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Brief subject of your message"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
              <textarea
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
                placeholder="Please describe your inquiry in detail..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>

      
    </div>
  )
}

export default Contact