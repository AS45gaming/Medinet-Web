import { Heart, Brain, Bone, Baby, Stethoscope, Eye, Pill, Activity, ArrowRight, Star, Clock, Users, Shield, Award } from "lucide-react"
import { useState } from "react"

const Services = () => {
  const [hoveredService, setHoveredService] = useState<number | null>(null)

  const services = [
    {
      id: 1,
      name: "Cardiology",
      description: "Comprehensive heart care including advanced diagnostics, treatment, and cardiac surgeries with cutting-edge technology",
      icon: Heart,
      features: ["ECG & Echo", "Cardiac Surgery", "Angioplasty", "Heart Monitoring", "Pacemaker Implant", "Cardiac Rehabilitation"],
      color: "bg-gradient-to-br from-red-500 to-red-600",
      stats: { successRate: "98%", specialists: "15+", procedures: "500+" },
      popular: true
    },
    {
      id: 2,
      name: "Neurology",
      description: "Advanced neurological care for brain and nervous system disorders with comprehensive treatment plans",
      icon: Brain,
      features: ["Brain Imaging", "Stroke Care", "Epilepsy Treatment", "Neurosurgery", "Neurological Rehabilitation", "Sleep Studies"],
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      stats: { successRate: "96%", specialists: "12+", procedures: "300+" },
      popular: false
    },
    {
      id: 3,
      name: "Orthopedics",
      description: "Complete bone and joint care including minimally invasive surgery and advanced rehabilitation",
      icon: Bone,
      features: ["Joint Replacement", "Sports Medicine", "Fracture Care", "Physiotherapy", "Arthroscopy", "Spinal Surgery"],
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      stats: { successRate: "97%", specialists: "18+", procedures: "800+" },
      popular: true
    },
    {
      id: 4,
      name: "Pediatrics",
      description: "Specialized healthcare for infants, children, and adolescents with child-friendly environment",
      icon: Baby,
      features: ["Child Vaccination", "Growth Monitoring", "Pediatric Surgery", "Newborn Care", "Adolescent Health", "Developmental Assessment"],
      color: "bg-gradient-to-br from-green-500 to-green-600",
      stats: { successRate: "99%", specialists: "20+", procedures: "1000+" },
      popular: false
    },
    {
      id: 5,
      name: "General Medicine",
      description: "Primary healthcare and comprehensive treatment for common and complex medical conditions",
      icon: Stethoscope,
      features: ["Health Checkups", "Chronic Disease Management", "Preventive Care", "Emergency Care", "Travel Medicine", "Geriatric Care"],
      color: "bg-gradient-to-br from-indigo-500 to-indigo-600",
      stats: { successRate: "95%", specialists: "25+", procedures: "2000+" },
      popular: false
    },
    {
      id: 6,
      name: "Ophthalmology",
      description: "Complete eye care including advanced surgery, vision correction, and retinal treatments",
      icon: Eye,
      features: ["Eye Exams", "Cataract Surgery", "Retinal Care", "Vision Correction", "Glaucoma Treatment", "Corneal Transplant"],
      color: "bg-gradient-to-br from-teal-500 to-teal-600",
      stats: { successRate: "98%", specialists: "10+", procedures: "1500+" },
      popular: true
    },
    {
      id: 7,
      name: "Pharmacy Services",
      description: "24/7 comprehensive pharmacy services with digital prescriptions and medication management",
      icon: Pill,
      features: ["Prescription Filling", "Drug Counseling", "Home Delivery", "Insurance Support", "Medicine Reminders", "Chronic Medication"],
      color: "bg-gradient-to-br from-orange-500 to-orange-600",
      stats: { successRate: "100%", specialists: "8+", procedures: "5000+" },
      popular: false
    },
    {
      id: 8,
      name: "Emergency Care",
      description: "Round-the-clock emergency medical services with advanced trauma and critical care facilities",
      icon: Activity,
      features: ["24/7 Emergency", "Trauma Care", "Ambulance Service", "Critical Care", "ICU Facilities", "Emergency Surgery"],
      color: "bg-gradient-to-br from-rose-500 to-rose-600",
      stats: { successRate: "94%", specialists: "30+", procedures: "2500+" },
      popular: true
    },
  ]

  const stats = [
    { icon: Users, label: "Expert Doctors", value: "50+", color: "text-blue-600" },
    { icon: Award, label: "Years Experience", value: "10+", color: "text-green-600" },
    { icon: Shield, label: "Success Rate", value: "98%", color: "text-purple-600" },
    { icon: Clock, label: "Emergency Response", value: "24/7", color: "text-red-600" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      {/* Header Section */}
      <div className="text-center max-w-4xl mx-auto mb-12">
        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200 text-blue-700 mb-6">
          <Star className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">Premium Healthcare Services</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Medical Services</span>
        </h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          Experience world-class healthcare with state-of-the-art facilities, expert medical professionals, 
          and compassionate care tailored to your needs
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl mx-auto">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-2xl p-6 text-center shadow-lg border border-gray-100">
              <Icon className={`w-8 h-8 ${stat.color} mx-auto mb-3`} />
              <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
            </div>
          )
        })}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {services.map((service) => {
          const Icon = service.icon
          const isHovered = hoveredService === service.id

          return (
            <div
              key={service.id}
              className="group relative bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
              onMouseEnter={() => setHoveredService(service.id)}
              onMouseLeave={() => setHoveredService(null)}
            >
              {/* Popular Badge */}
              {service.popular && (
                <div className="absolute top-4 right-4 z-10">
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                    POPULAR
                  </div>
                </div>
              )}

              {/* Service Icon */}
              <div className={`relative h-32 ${service.color} flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-0 bg-black/10"></div>
                <Icon className="w-12 h-12 text-white relative z-10 transform group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30"></div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors">
                    {service.name}
                  </h3>
                </div>

                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {service.description}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Users className="w-3 h-3" />
                    <span>{service.stats.specialists} specialists</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Award className="w-3 h-3" />
                    <span>{service.stats.successRate} success</span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-6">
                  <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                    <Star className="w-3 h-3 mr-2 text-yellow-500" />
                    Key Services
                  </h4>
                  <div className="grid grid-cols-2 gap-1">
                    {service.features.slice(0, 4).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-1">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0"></div>
                        <span className="text-xs text-gray-600 truncate">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Button */}
                <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 px-4 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 group/btn">
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Hover Overlay */}
              {isHovered && (
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl pointer-events-none"></div>
              )}
            </div>
          )
        })}
      </div>

       
     
    </div>
  )
}

export default Services