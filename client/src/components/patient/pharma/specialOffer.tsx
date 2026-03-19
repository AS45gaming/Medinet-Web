import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Badge } from '../../../ui/badge';

import {
  Gift,
  Percent,
  Star,
  ArrowRight,
  Zap,
  ShoppingBag,
  Timer
} from 'lucide-react';

const SpecialOffers = () => {
  // Flash Sale Timer (3 hours remaining)
  const targetTime = new Date().getTime() + 3 * 60 * 60 * 1000;

  const [timeLeft, setTimeLeft] = useState({
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const countdown = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (distance <= 0) {
        clearInterval(countdown);
        setTimeLeft({
          hours: "00",
          minutes: "00",
          seconds: "00",
        });
        return;
      }

      const hours = Math.floor(distance / (1000 * 60 * 60))
        .toString()
        .padStart(2, "0");

      const minutes = Math.floor((distance / (1000 * 60)) % 60)
        .toString()
        .padStart(2, "0");

      const seconds = Math.floor((distance / 1000) % 60)
        .toString()
        .padStart(2, "0");

      setTimeLeft({ hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(countdown);
  }, []);

  const timeBlocks = [
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  const offers = [
    {
      id: 1,
      title: 'Buy 2 Get 1 Free',
      subtitle: 'On all vitamins & supplements',
      description: 'Stock up on your daily nutrition essentials with our best BOGO offer',
      discount: 'Up to 33% OFF',
      validUntil: '2 days left',
      bgGradient: 'from-green-500 to-emerald-600',
      icon: Gift,
      buttonText: 'Shop Vitamins',
      featured: true
    },
    {
      id: 2,
      title: 'Flash Sale',
      subtitle: 'Pain relief medications',
      description: 'Limited time offer on top-rated pain management solutions',
      discount: '40% OFF',
      validUntil: '6 hours left',
      bgGradient: 'from-red-500 to-pink-600',
      icon: Zap,
      buttonText: 'Shop Now',
      featured: false
    },
    {
      id: 3,
      title: 'First Order Bonus',
      subtitle: 'New customer special',
      description: 'Get extra savings on your first purchase plus free shipping',
      discount: '25% OFF',
      validUntil: 'Limited time',
      bgGradient: 'from-blue-500 to-purple-600',
      icon: Star,
      buttonText: 'Claim Offer',
      featured: false
    },
    {
      id: 4,
      title: 'Bundle & Save',
      subtitle: 'Diabetes care package',
      description: 'Complete diabetes management kit with monitoring supplies',
      discount: 'Save $50',
      validUntil: '1 week left',
      bgGradient: 'from-orange-500 to-amber-600',
      icon: ShoppingBag,
      buttonText: 'View Bundle',
      featured: false
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50/30 relative overflow-hidden">
      
      {/* Soft Background Effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-200/20 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-200/20 to-transparent rounded-full blur-3xl"></div>

      <div className="container mx-auto px-4 relative">

        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-gradient-to-r from-red-50 to-orange-50 rounded-full px-6 py-3 mb-6">
            <Percent className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-600 font-semibold">Limited Time Offers</span>
          </div>

          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Special <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">Offers</span>
          </h2>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Don't miss out on these incredible deals and save big on your healthcare essentials.
          </p>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {offers.map((offer) => (
            <Card
              key={offer.id}
              className={`group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 ${
                offer.featured ? 'lg:col-span-2' : ''
              }`}
            >
              <div className={`bg-gradient-to-br ${offer.bgGradient} p-8 text-white relative`}>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-6">
                    
                    <div className="space-y-4">
                      {/* Offer Badge */}
                      <div className="inline-flex items-center bg-white/20 rounded-full px-4 py-2">
                        <offer.icon className="h-5 w-5 mr-2" />
                        <span className="font-semibold text-sm">{offer.subtitle}</span>
                      </div>

                      {/* Title + Description */}
                      <h3 className="text-3xl font-bold">{offer.title}</h3>
                      <p className="text-lg opacity-90 max-w-md">{offer.description}</p>

                      {/* Discount */}
                      <div className="flex items-center space-x-4">
                        <Badge className="bg-white text-gray-900 font-bold text-lg px-4 py-2">
                          {offer.discount}
                        </Badge>
                        <div className="flex items-center text-sm opacity-90">
                          <Timer className="h-4 w-4 mr-2" />
                          {offer.validUntil}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/20 rounded-2xl p-4">
                      <offer.icon className="h-12 w-12" />
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Button className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300">
                    {offer.buttonText}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* FLASH SALE COUNTDOWN */}
        <Card className="bg-gradient-to-r from-red-600 to-orange-600 text-white border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="flex items-center justify-center mb-6">
              <Zap className="h-8 w-8 mr-3 animate-pulse" />
              <h3 className="text-3xl font-bold">Flash Sale Ending Soon!</h3>
            </div>

            <p className="text-xl mb-8 opacity-90">
              Last chance to save up to 50% on selected medicines!
            </p>

            <div className="flex justify-center space-x-8 mb-8">
              {timeBlocks.map((time, i) => (
                <div key={i} className="text-center">
                  <div className="bg-white/20 rounded-2xl p-4 min-w-[80px]">
                    <div className="text-3xl font-bold">{time.value}</div>
                  </div>
                  <div className="text-sm mt-2 opacity-80">{time.label}</div>
                </div>
              ))}
            </div>

            <Button
              size="lg"
              className="bg-white text-red-600 hover:bg-gray-100 font-bold px-12 py-4 text-lg rounded-xl shadow-xl"
            >
              Shop Flash Sale
            </Button>
          </CardContent>
        </Card>

      </div>
    </section>
  );
};

export default SpecialOffers;
