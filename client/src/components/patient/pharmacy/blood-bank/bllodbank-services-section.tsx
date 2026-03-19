import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../../ui/card";
import { Heart, Search, MessageCircle, Bell } from "lucide-react";

const ServicesSection = () => {
  const services = [
    {
      icon: Heart,
      title: "Blood Donation",
      description: "Safe and comfortable blood donation process with trained medical staff.",
      color: "text-medical-red",
      borderColor: "border-medical-red"
    },
    {
      icon: Search,
      title: "Donor Matching",
      description: "Advanced matching system to connect patients with compatible donors quickly.",
      color: "text-medical-blue",
      borderColor: "border-medical-blue"
    },
    {
      icon: MessageCircle,
      title: "Message System",
      description: "Direct communication between patients and donors to coordinate donations.",
      color: "text-medical-green",
      borderColor: "border-medical-green"
    },
    {
      icon: Bell,
      title: "Match Alerts",
      description: "Instant notifications to nearby eligible donors based on blood type compatibility.",
      color: "text-red-600",
      borderColor: "border-red-600"
    }
  ];

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our Services
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive blood bank services designed to save lives and serve the community with excellence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <Card 
              key={index}
              className={`
                h-full border-t-4 ${service.borderColor} 
                hover:shadow-lg transition-all duration-300
                group overflow-hidden
              `}
            >
              <CardHeader className="text-center pt-8 pb-2">
                <div className="relative inline-block">
                  <service.icon 
                    className={`
                      mx-auto h-12 w-12 mb-4 ${service.color}
                      transition-transform duration-300 group-hover:scale-110
                    `} 
                  />
                </div>
                <CardTitle className="text-xl font-semibold text-gray-800">
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-6 px-6">
                <CardDescription className="text-center text-gray-600 mb-4">
                  {service.description}
                </CardDescription>
                <div className="mt-4 text-center">
                  <button 
                    className={`
                      inline-flex items-center px-4 py-2 border ${service.borderColor}
                      rounded-md text-sm font-medium ${service.color}
                      hover:bg-gray-50 transition-colors duration-200
                      group-hover:bg-opacity-10
                    `}
                  >
                    Learn more
                    <svg 
                      className="ml-2 -mr-1 w-4 h-4" 
                      fill="currentColor" 
                      viewBox="0 0 20 20" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;