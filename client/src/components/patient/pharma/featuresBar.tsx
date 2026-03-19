import React from 'react';
import { Link } from "react-router-dom";
import { Truck, Shield, RotateCcw, Phone, Clock, Heart, Capsule, Pill } from 'lucide-react';

const FeaturesBar = () => {
  const features = [
  
    
    {
      icon: RotateCcw,
      title: '3-Day Return policy',
      subtitle: 'Money Back Guarantee',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'bg-purple-50',
      link: '/Return-Policy'
    },
    {
      icon: Phone,
      title: '24/7 Support',
      subtitle: 'Customer Service',
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-50',
      link: '/Pharma-Customercare-support'
    },
    {
      icon: Clock,
      title: 'Same Day Delivery',
      subtitle: 'In Metro Cities',
      color: 'from-pink-500 to-rose-500',
      bgColor: 'bg-pink-50',
      link: '/Same-Day-Delivery'
    },
    {
      icon: Pill,
      title: 'Medicine Tracking',
      subtitle: 'Real-Time Updates',
      color: 'from-red-500 to-pink-500',
      bgColor: 'bg-red-50',
      link: '/Medicine-Finder-nav'
    }
  ];

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl"></div>
      </div>
      
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Why Choose <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Wellify</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Experience the best in healthcare with our comprehensive services and commitment to your well-being
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Link key={index} to={feature.link} className="block">
              <div
                className={`group ${feature.bgColor} p-6 rounded-2xl border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer relative overflow-hidden`}
              >
                {/* Gradient Background on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`}></div>
                
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                  
                  {/* Content */}
                  <div className="space-y-2">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-gray-800 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors font-medium">
                      {feature.subtitle}
                    </p>
                  </div>

                  {/* Hover Arrow */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow-sm">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesBar;
