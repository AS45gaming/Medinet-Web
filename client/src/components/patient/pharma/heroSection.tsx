import React from "react";
import { Button } from "../../../ui/button";
import { Upload, Truck, Shield, ArrowRight } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 border border-white/20 rounded-full"></div>
        <div className="absolute top-40 right-32 w-48 h-48 border border-white/20 rounded-full"></div>
        <div className="absolute bottom-32 left-1/3 w-24 h-24 border border-white/20 rounded-full"></div>
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-transparent"></div>

      <div className="relative container mx-auto px-4 py-20 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-white space-y-8">
            <div className="space-y-6">
              <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                Licensed & Verified Pharmacy
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Improving Health with
                <span className="block bg-gradient-to-r from-yellow-300 to-amber-300 bg-clip-text text-transparent">
                  Trusted Medicines
                </span>
              </h1>

              <p className="text-xl lg:text-2xl text-blue-100 leading-relaxed max-w-2xl">
                Your trusted online pharmacy for genuine medicines, health
                products, and expert care delivered to your doorstep.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
             

              <Button
                size="lg"
                className="border-2 border-white/30 text-white hover:bg-white hover:text-blue-800 px-8 py-4 text-lg rounded-xl backdrop-blur-sm transition-all duration-300 group"
                asChild
              >
                <a href="/Prescription-Upload" className="flex items-center">
                  <Upload className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Upload Prescription
                </a>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center space-x-8 pt-8">
              <div className="flex items-center space-x-2">
                <Truck className="h-6 w-6 text-yellow-300" />
                <span className="text-sm font-medium">Free Shipping</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-yellow-300" />
                <span className="text-sm font-medium">100% Secure</span>
              </div>
              <div className="hidden sm:block text-sm text-blue-200">
                <span className="font-bold text-yellow-300">50,000+</span> Happy
                Customers
              </div>
            </div>
          </div>

          {/* Visual Element */}
          <div className="relative lg:block hidden">
            <div className="relative">
              {/* Main Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-semibold text-lg">
                      Quick Order
                    </h3>
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white/10 rounded-xl p-4">
                      <div className="text-white/80 text-sm mb-1">
                        Upload Prescription
                      </div>
                      <div className="w-full h-2 bg-white/20 rounded-full">
                        <div className="w-2/3 h-2 bg-gradient-to-r from-yellow-400 to-amber-400 rounded-full"></div>
                      </div>
                    </div>

                    <div className="bg-white/10 rounded-xl p-4">
                      <div className="text-white/80 text-sm mb-1">
                        Pharmacy Review
                      </div>
                      <div className="w-full h-2 bg-white/20 rounded-full">
                        <div className="w-1/3 h-2 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full"></div>
                      </div>
                    </div>
                  </div>

                  <Button className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-black font-semibold rounded-xl">
                    Get Started
                  </Button>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-2xl">💊</span>
              </div>

              <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-xl">
                <span className="text-xl">🏥</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
