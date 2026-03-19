import { Button } from "../../../../ui/button";
import { Heart, Users, Clock, Shield, Droplets, MapPin, Phone, Calendar } from "lucide-react";

const BloodBank = () => {
  // Data objects for better organization
  const heroContent = {
    title: "Save Lives",
    subtitle: "Donate Blood",
    description: "Every drop counts. Your donation can save up to three lives and make a real difference in your community.",
    icon: Heart
  };

  const ctaButtons = [
    {
      text: "Donate Now",
      variant: "primary" as const,
      icon: Droplets,
      className: "bg-white text-red-600 hover:bg-red-50 text-lg px-8 py-3 font-semibold shadow-lg hover:shadow-xl transition-all"
    },
    {
      text: "Request Blood",
      variant: "secondary" as const,
      icon: Heart,
      className: "bg-transparent text-white hover:bg-white/10 border-2 border-white text-lg px-8 py-3 font-semibold backdrop-blur-sm"
    },
    {
      text: "Find Center",
      variant: "outline" as const,
      icon: MapPin,
      className: "bg-red-700 text-white hover:bg-red-600 text-lg px-8 py-3 font-semibold"
    }
  ];

  const stats = [
    { icon: Users, value: "50+", label: "Active Donors", color: "text-blue-200" },
    { icon: Heart, value: "20+", label: "Lives Saved", color: "text-green-200" },
    { icon: Clock, value: "24/7", label: "Emergency Service", color: "text-yellow-200" },
    { icon: Shield, value: "100%", label: "Safe & Secure", color: "text-purple-200" },
    { icon: Calendar, value: "500+", label: "Drives Monthly", color: "text-orange-200" },
    { icon: Phone, value: "30min", label: "Avg Response Time", color: "text-cyan-200" }
  ];

  const features = [
    { text: "Convenience and Flexibility", highlight: false },
    { text: "Quick & Painless Process", highlight: true },
    { text: "Refreshments Provided", highlight: false },
    { text: "Certificate of Appreciation", highlight: false }
  ];

  return (
    <section className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white py-24 px-4 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-500/20 via-red-600/10 to-red-700/5" />
      
      {/* Floating Elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse" />
      <div className="absolute bottom-16 right-16 w-16 h-16 bg-white/5 rounded-full blur-lg animate-bounce" />
      <div className="absolute top-1/3 right-1/4 w-12 h-12 bg-white/15 rounded-full blur-md animate-ping" />

      <div className="relative max-w-7xl mx-auto">
        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Hero Content */}
          <div className="space-y-8 animate-fade-in-up">
            {/* Icon and Badge */}
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <heroContent.icon className="h-8 w-8 text-white animate-heartbeat" />
              </div>
              
            </div>

            {/* Heading */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight">
                {heroContent.title}
                <br />
                <span className="text-red-200 bg-gradient-to-r from-white to-red-200 bg-clip-text text-transparent">
                  {heroContent.subtitle}
                </span>
              </h1>
              <p className="text-xl text-red-100 leading-relaxed max-w-2xl">
                {heroContent.description}
              </p>
            </div>

            {/* Features List */}
            <div className="flex flex-wrap gap-3">
              {features.map((feature, index) => (
                <span 
                  key={index}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm ${
                    feature.highlight 
                      ? "bg-white/20 backdrop-blur-sm font-medium" 
                      : "bg-white/10"
                  }`}
                >
                  {feature.highlight && <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />}
                  {feature.text}
                </span>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              {ctaButtons.map((button, index) => (
                <Button
                  key={index}
                  size="lg"
                  className={`${button.className} transition-transform hover:scale-105 group`}
                >
                  <button.icon className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  {button.text}
                </Button>
              ))}
            </div>
          </div>

          {/* Right Column - Stats Grid */}
          <div className="animate-fade-in-up delay-300">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {stats.map((stat, index) => (
                <div 
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-white/15 transition-all duration-300 hover:scale-105 border border-white/5 hover:border-white/10 group"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-xl mb-3 group-hover:scale-110 transition-transform">
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className={`text-2xl md:text-3xl font-bold mb-1 ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-white/80 text-sm font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
     
      </div>
    </section>
  );
};

export default BloodBank;