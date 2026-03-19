import React from 'react';
import { Card, CardContent } from '../../../ui/card';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const ShopByCategory = () => {
  const navigate = useNavigate();

  const categories = [
    {
      name: 'First Aid',
      icon: '🩹',
      color: 'from-red-500 to-rose-500',
      bgColor: 'bg-red-50',
      description: 'Emergency supplies & wound care',
      count: '120+ products',
      link: '/First-Aid-store'
    },
    {
      name: 'Allergy & Cold',
      icon: '🤧',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
      description: 'Relief from seasonal allergies',
      count: '85+ products',
      link: '/Allergy-cold-store'
    },
    {
      name: 'Skin & Hair',
      icon: '🧴',
      color: 'from-pink-500 to-purple-500',
      bgColor: 'bg-pink-50',
      description: 'Beauty & personal care',
      count: '200+ products',
      link: '/SkinHairCareStore'
    },
    {
      name: 'Baby Products',
      icon: '👶',
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'bg-yellow-50',
      description: 'Safe care for little ones',
      count: '95+ products',
      link: '/BabyProductsStore'
    },
    {
      name: 'Vitamins & Supplements',
      icon: '🍬',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      description: 'Daily nutrition & wellness',
      count: '150+ products',
      link: '/vitamins-supplements-store'
    },
    {
      name: 'Heart & Diabetes',
      icon: '❤️',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'bg-purple-50',
      description: 'Chronic condition management',
      count: '75+ products',
      link: '/heart-diabetes-store'
    },
    {
      name: 'Personal Hygiene',
      icon: '🧼',
      color: 'from-teal-500 to-cyan-500',
      bgColor: 'bg-teal-50',
      description: 'Daily hygiene essentials',
      count: '110+ products',
      link: '/PersonalHygieneStore'
    },
    {
      name: 'Pain Relief',
      icon: '💊',
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-50',
      description: 'Fast-acting pain solutions',
      count: '65+ products',
      link: '/PainReliefStore'
    }
  ];

  const handleCategoryClick = (category) => {
    if (category?.link) {
      navigate(category.link); // go to category page
    } else {
      console.warn(`No link found for category: ${category.name}`);
    }
  };

  return (
    <section className="py-16 bg-white relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-blue-100 to-transparent rounded-full filter blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-purple-100 to-transparent rounded-full filter blur-3xl opacity-50"></div>
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-blue-50 rounded-full px-4 py-2 mb-6">
            <TrendingUp className="h-4 w-4 text-blue-600 mr-2" />
            <span className="text-blue-600 font-medium text-sm">Popular Categories</span>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Shop by <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Category</span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover our comprehensive range of healthcare products, carefully organized to help you find exactly what you need
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
          {categories.map((category, index) => (
            <div key={index} onClick={() => handleCategoryClick(category)}>
              <Card 
                className={`group ${category.bgColor} border-0 hover:border-gray-200 transition-all duration-500 cursor-pointer transform hover:scale-105 hover:shadow-2xl relative overflow-hidden`}
              >
                {/* Gradient Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                
                <CardContent className="p-8 text-center relative z-10">
                  {/* Icon with Animation */}
                  <div className="relative mb-6">
                    <div className={`w-20 h-20 bg-gradient-to-br ${category.color} rounded-2xl flex items-center justify-center mx-auto shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:rotate-6`}>
                      <span className="text-3xl filter group-hover:scale-110 transition-transform duration-300">
                        {category.icon}
                      </span>
                    </div>
                    
                    {/* Floating Badge */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <ArrowRight className="h-3 w-3 text-gray-600" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors">
                      {category.name}
                    </h3>
                    
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {category.description}
                    </p>
                    
                    <div className="pt-2">
                      <span className={`inline-block bg-gradient-to-r ${category.color} bg-clip-text text-transparent font-semibold text-sm`}>
                        {category.count}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Indicator */}
                  <div className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 group-hover:w-full transition-all duration-500"></div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center space-x-4">
            <span className="text-gray-600">Can't find what you're looking for?</span>
            <button 
              onClick={() => navigate('/all-categories')}
              className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center group transition-colors"
            >
              Browse All Categories
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShopByCategory;
