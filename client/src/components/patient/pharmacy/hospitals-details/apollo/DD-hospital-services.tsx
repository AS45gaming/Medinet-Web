

import { Heart, Brain, Bone, Baby, Stethoscope, Activity, Pill, Truck, Shield, Microscope, Users } from "lucide-react"
import { hospitalInfo } from "./DD-Hospital-Info.tsx"

const HospitalServices = () => {
  const serviceIcons: Record<string, any> = {
    "24/7 Emergency Care": Shield,
    "Cardiac Care": Heart,
    "Neurology & Neurosurgery": Brain,
    Orthopedics: Bone,
    Oncology: Activity,
    Pediatrics: Baby,
    Gastroenterology: Stethoscope,
    "Women's Health": Users,
    "Diagnostic Services": Microscope,
    Pharmacy: Pill,
    "Ambulance Services": Truck,
  }

  const getServiceColor = (service: string) => {
    const colors: Record<string, string> = {
      "24/7 Emergency Care": "bg-red-500",
      "Cardiac Care": "bg-red-600",
      "Neurology & Neurosurgery": "bg-purple-500",
      Orthopedics: "bg-blue-500",
      Oncology: "bg-pink-500",
      Pediatrics: "bg-green-500",
      Gastroenterology: "bg-orange-500",
      "Women's Health": "bg-pink-400",
      "Diagnostic Services": "bg-teal-500",
      Pharmacy: "bg-indigo-500",
      "Ambulance Services": "bg-yellow-500",
    }
    return colors[service] || "bg-gray-500"
  }

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Our Medical Services</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Comprehensive healthcare services with state-of-the-art facilities and expert medical professionals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {hospitalInfo.services.map((service, index) => {
            const Icon = serviceIcons[service] || Stethoscope
            const colorClass = getServiceColor(service)

            return (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`${colorClass} p-3 rounded-xl`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{service}</h3>
                </div>

                <p className="text-gray-600 text-sm">
                  {service === "24/7 Emergency Care" && "Round-the-clock emergency medical services and trauma care"}
                  {service === "Cardiac Care" && "Comprehensive heart care including diagnostics and surgery"}
                  {service === "Neurology & Neurosurgery" && "Advanced neurological care and brain surgery"}
                  {service === "Orthopedics" && "Complete bone and joint care including surgery"}
                  {service === "Oncology" && "Cancer treatment with advanced therapies and care"}
                  {service === "Pediatrics" && "Specialized healthcare for children and adolescents"}
                  {service === "Gastroenterology" && "Digestive system disorders and treatments"}
                  {service === "Women's Health" && "Comprehensive women's healthcare services"}
                  {service === "Diagnostic Services" && "Advanced diagnostic imaging and laboratory services"}
                  {service === "Pharmacy" && "24/7 pharmacy services with prescription medications"}
                  {service === "Ambulance Services" && "Emergency ambulance and patient transport services"}
                </p>
              </div>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="mt-16 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-8 text-white">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold mb-2">40+</div>
              <div className="text-indigo-100">Years of Excellence</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">500+</div>
              <div className="text-indigo-100">Expert Doctors</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">1M+</div>
              <div className="text-indigo-100">Patients Treated</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">50+</div>
              <div className="text-indigo-100">Specialties</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HospitalServices
