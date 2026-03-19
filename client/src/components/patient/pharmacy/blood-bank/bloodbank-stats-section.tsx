import { Card, CardContent } from "../../../../ui/card";
import { Users, MessageCircle, Bell, Clock, CheckCircle, Heart } from "lucide-react";

const StatsSection = () => {
  const stats = [
    {
      icon: Users,
      value: "50+",
      label: "Active Donors",
      change: "+12% this month",
      color: "text-medical-blue"
    },
    {
      icon: MessageCircle,
      value: "500",
      label: "Matches Made",
      change: "Successful donor-patient connections",
      color: "text-medical-green"
    },
    {
      icon: Bell,
      value: "90%",
      label: "Response Rate",
      change: "Donors accepting match requests",
      color: "text-amber-500"
    },
    {
      icon: Clock,
      value: "< 30min",
      label: "Average Response Time",
      change: "From request to donor acceptance",
      color: "text-medical-purple"
    },
    {
      icon: CheckCircle,
      value: "20",
      label: "Completed Donations",
      change: "Through our matching system",
      color: "text-medical-red"
    },
    {
      icon: Heart,
      value: "541",
      label: "Lives Impacted",
      change: "Patients helped through donations",
      color: "text-red-500"
    }
  ];

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            System Impact
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Real-time metrics showing how our donor matching platform is saving lives and connecting communities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in">
              <CardContent className="pt-6">
                <stat.icon className={`mx-auto h-12 w-12 mb-4 ${stat.color}`} />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-lg font-medium text-gray-700 mb-1">{stat.label}</div>
                <div className="text-sm text-gray-500">{stat.change}</div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Platform Efficiency
            </h3>
            <p className="text-gray-600">
              Our matching system connects patients with compatible donors in under 30 minutes, 
              with a 98% acceptance rate from our dedicated donor community.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsSection;