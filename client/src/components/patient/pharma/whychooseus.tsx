import React from 'react';
import { Card, CardContent } from '../../../ui/card';
import { 
  Shield, 
  Award, 
  Clock, 
  Leaf, 
  Users, 
  Phone, 
  Truck, 
  Heart,
  CheckCircle,
  Star,
  Globe,
  Lock,
  Pill,
  Calendar,
  ShieldCheck,
  MessageCircle
} from 'lucide-react';

const WhyChooseUs = () => {
  const mainFeatures = [
    {
      icon: ShieldCheck,
      title: 'Verified Medication Safety',
      description: 'Every medication undergoes rigorous verification to ensure you receive only authentic, high-quality products',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Users,
      title: 'Personalized Care',
      description: 'Our pharmacists provide one-on-one consultations to address your specific health needs and questions',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50'
    },
    {
      icon: Clock,
      title: 'Fast & Reliable Delivery',
      description: 'Get your medications when you need them with our same-day dispatch and temperature-controlled shipping',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'bg-purple-50'
    },
    {
      icon: Leaf,
      title: 'Eco-Conscious Healthcare',
      description: 'We deliver your health products in sustainable packaging that protects both you and the planet',
      color: 'from-green-600 to-teal-500',
      bgColor: 'bg-emerald-50'
    }
  ];

  

  const additionalFeatures = [
    'Free pharmacist consultations',
    'Automatic prescription refill reminders',
    '24/7 customer support team',
    'Medication interaction checking',
    'Insurance and billing assistance',
    'Temperature-sensitive shipping',
    '100% quality guarantee',
    'Discreet packaging options'
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-200/20 to-transparent rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-purple-200/20 to-transparent rounded-full filter blur-3xl"></div>
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-gradient-to-r from-blue-50 to-purple-50 rounded-full px-6 py-3 mb-6">
            <Heart className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-blue-600 font-semibold">Your Health Is Our Priority</span>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Healthcare You Can <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Trust</span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We're committed to providing exceptional care, convenience, and peace of mind for all your health needs
          </p>
        </div>

        {/* Main Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {mainFeatures.map((feature, index) => (
            <Card key={index} className={`group ${feature.bgColor} border-0 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden`}>
              <CardContent className="p-8 relative">
                {/* Background Gradient on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                
                <div className="relative z-10">
                  <div className="flex items-start space-x-6">
                    {/* Icon */}
                    <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
                      <feature.icon className="h-8 w-8 text-white" />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-gray-800 transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed text-lg">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        

        {/* Additional Features */}
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Features List */}
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-xl">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-8">Everything You Need for Better Health</h3>
              
              <div className="grid grid-cols-1 gap-4">
                {additionalFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 rounded-xl hover:bg-blue-50 transition-colors duration-200">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-gray-700 font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer Testimonial Card */}
          <div className="space-y-8">
            <Card className="bg-gradient-to-br from-blue-600 to-purple-700 text-white border-0 shadow-2xl">
              <CardContent className="p-8">
                <div className="flex items-center space-x-2 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-300 fill-current" />
                  ))}
                </div>
                
                <blockquote className="text-lg mb-6 leading-relaxed">
                  "As someone who manages multiple prescriptions, Wellify has been a game-changer. Their pharmacists remember my needs, delivery is always prompt, and I've never had any issues with medication quality."
                </blockquote>
                
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-semibold">Michael Thompson</div>
                    <div className="text-sm opacity-">Customer for 3 years</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact CTA */}
            <Card className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200">
              <CardContent className="p-8 text-center">
                <MessageCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h4 className="text-xl font-bold text-gray-900 mb-3">Need Expert Advice?</h4>
                <p className="text-gray-600 mb-6">
                  Our licensed pharmacists are ready to answer your medication questions
                </p>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-green-600">+1-800-MEDINET+</div>
                  <div className="text-sm text-gray-500">Available 24/7 • Always Free</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-3xl font-bold mb-4">Experience Healthcare Made Easy</h3>
            <p className="text-xl mb-8 opacity-90">Join our community of healthy, satisfied customers today</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-xl hover:bg-gray-100 transition-colors">
                Browse Our Products
              </button>
              <button className="border-2 border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-white hover:text-blue-600 transition-colors">
                Speak to a Pharmacist
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;