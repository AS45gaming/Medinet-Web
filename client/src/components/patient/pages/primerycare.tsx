import React, { useState } from 'react';
import { Layout } from '../pages/Layout';
import { 
  FaUserMd, FaHeartbeat, FaStethoscope, FaSearch, 
  FaCalendarAlt, FaQuestionCircle, FaChevronDown, FaChevronUp 
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const PrimaryCare = () => {
  const [activeTab, setActiveTab] = useState<'primary' | 'specialized'>('primary');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: "Can I see a specialist without a PCP referral?",
      answer: "It depends on your insurance plan. Some plans require referrals from a primary care provider, while others allow direct access to specialists. Wellify can check your insurance requirements and guide you through the process."
    },
    {
      question: "How do I know if I need a specialist?",
      answer: "Your primary care provider can assess your condition and advise if specialist care is needed. You can also use Wellify's symptom checker tool (if available) to get recommendations based on your symptoms."
    },
    {
      question: "Can I use Wellify for both in-person and virtual visits?",
      answer: "Yes! Wellify provides options for both in-person and telehealth appointments. You can filter providers based on your preferred visit type when searching our directory."
    }
  ];

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <Layout>
    <div className="min-h-screen bg-gray-50 font-sans mt-16">
      {/* Hero Section with Animation */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative bg-gradient-to-r from-blue-600 to-teal-600 py-20 px-4 sm:px-6 lg:px-8 text-white overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-20 w-32 h-32 bg-white rounded-full mix-blend-overlay"></div>
          <div className="absolute bottom-10 right-20 w-40 h-40 bg-white rounded-full mix-blend-overlay"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-bold mb-4 leading-tight"
              >
                Navigating Your Healthcare Journey Starts Here
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl mb-8 opacity-90"
              >
                Learn the difference between primary and specialized care—and how Wellify makes both accessible.
              </motion.p>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold text-lg shadow-lg transition-all duration-300 flex items-center"
              >
                <FaSearch className="mr-2" /> Find Your Provider Now
              </motion.button>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="relative w-full max-w-md"
              >
                <motion.div 
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 5, 0]
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 4,
                    ease: "easeInOut"
                  }}
                  className="absolute -left-10 -top-10 bg-white p-4 rounded-full shadow-xl"
                >
                  <FaUserMd className="text-blue-500 text-4xl" />
                </motion.div>
                <motion.div 
                  animate={{ 
                    y: [0, 10, 0],
                    rotate: [0, -5, 0]
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 5,
                    delay: 0.5,
                    ease: "easeInOut"
                  }}
                  className="absolute -right-10 -bottom-10 bg-white p-4 rounded-full shadow-xl"
                >
                  <FaHeartbeat className="text-teal-500 text-4xl" />
                </motion.div>
                <img 
                  src="https://media.istockphoto.com/id/1201262143/vector/digital-online-medicine-set.jpg?s=612x612&w=0&k=20&c=vp8Mr9mOS7PrQB9iDeUXWa3ETj5lxpQBcmH-9rlv-Jc=" 
                  alt="Doctors consulting"
                  className="rounded-xl shadow-2xl border-4 border-white transform hover:scale-105 transition-transform duration-500"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="sticky top-0 z-20 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('primary')}
              className={`py-4 px-6 font-medium text-sm flex items-center border-b-2 transition-colors duration-300 ${
                activeTab === 'primary'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaUserMd className="mr-2" /> Primary Care
            </button>
            <button
              onClick={() => setActiveTab('specialized')}
              className={`py-4 px-6 font-medium text-sm flex items-center border-b-2 transition-colors duration-300 ${
                activeTab === 'specialized'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaHeartbeat className="mr-2" /> Specialized Care
            </button>
          </div>
        </div>
      </div>

      {/* Primary Care Section */}
      <AnimatePresence mode="wait">
        {activeTab === 'primary' && (
          <motion.div
            key="primary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="py-16 px-4 sm:px-6 lg:px-8 bg-white"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row items-center">
                <div className="md:w-1/2 mb-10 md:mb-0 md:pr-10">
                  <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Primary Care Solution</h2>
                  <p className="text-xl text-gray-600 mb-6">Your first point of contact for general health needs, prevention, and ongoing wellness.</p>
                  
                  <ul className="space-y-4 mb-8">
                    {[
                      "Annual checkups, vaccinations, and screenings",
                      "Management of chronic conditions (e.g., diabetes, hypertension)",
                      "Referrals to specialists when needed",
                      "Mental health and lifestyle counseling"
                    ].map((item, index) => (
                      <motion.li 
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-start group"
                      >
                        <div className="bg-blue-100 p-2 rounded-full mr-3 group-hover:bg-blue-200 transition-colors">
                          <FaStethoscope className="text-blue-600" />
                        </div>
                        <span className="group-hover:text-blue-600 transition-colors">{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                  
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200 shadow-sm"
                  >
                    <h3 className="font-semibold text-blue-800 mb-2">Wellify's Role</h3>
                    <p className="text-blue-700">Wellify helps you find trusted primary care providers (PCPs) near you, with options for in-person or virtual visits.</p>
                  </motion.div>
                </div>
                <div className="md:w-1/2">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="relative overflow-hidden rounded-xl shadow-lg"
                  >
                    <img 
                      src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" 
                      alt="Primary care doctor"
                      className="w-full h-auto transition-transform duration-500 hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent"></div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Specialized Care Section */}
      <AnimatePresence mode="wait">
        {activeTab === 'specialized' && (
          <motion.div
            key="specialized"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row items-center">
                <div className="md:w-1/2 mb-10 md:mb-0 order-2 md:order-1">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="relative overflow-hidden rounded-xl shadow-lg"
                  >
                    <img 
                      src="https://www.news-medical.net/image-handler/picture/2021/4/shutterstock_221313232.jpg" 
                      alt="Specialist doctor"
                      className="w-full h-auto transition-transform duration-500 hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent"></div>
                  </motion.div>
                </div>
                <div className="md:w-1/2 md:pl-10 order-1 md:order-2">
                  <h2 className="text-3xl font-bold text-gray-800 mb-6">Specialized Care Expertise</h2>
                  <p className="text-xl text-gray-600 mb-6">Focused expertise for specific health conditions or advanced treatments.</p>
                  
                  <ul className="space-y-4 mb-8">
                    {[
                      "Examples: Cardiologists, dermatologists, orthopedic surgeons",
                      "Requires a referral (often from a PCP) or direct booking (varies by insurance)",
                      "Short-term care for complex issues (e.g., surgery, rare diseases)"
                    ].map((item, index) => (
                      <motion.li 
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-start group"
                      >
                        <div className="bg-teal-100 p-2 rounded-full mr-3 group-hover:bg-teal-200 transition-colors">
                          <FaHeartbeat className="text-teal-600" />
                        </div>
                        <span className="group-hover:text-teal-600 transition-colors">{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                  
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-gradient-to-r from-teal-50 to-teal-100 p-6 rounded-lg border border-teal-200 shadow-sm"
                  >
                    <h3 className="font-semibold text-teal-800 mb-2">Wellify's Role</h3>
                    <p className="text-teal-700">Skip the guesswork—search for specialists based on your needs, read reviews, and book appointments seamlessly.</p>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold text-center text-gray-800 mb-12"
          >
            Primary Care vs. Specialized Care
          </motion.h2>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="overflow-hidden rounded-xl shadow-lg border border-gray-200"
          >
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feature</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-blue-600 uppercase tracking-wider">Primary Care</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-teal-600 uppercase tracking-wider">Specialized Care</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[
                  { feature: "Scope", primary: "Broad, general health", specialized: "Narrow, condition-specific" },
                  { feature: "Provider Types", primary: "Family doctors, internists", specialized: "Cardiologists, neurologists, etc." },
                  { feature: "When to Use", primary: "Routine care, mild illnesses", specialized: "Complex or rare conditions" },
                  { feature: "Referral Needed?", primary: "No", specialized: "Sometimes (check insurance)" }
                ].map((row, index) => (
                  <motion.tr 
                    key={index}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * index + 0.6 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{row.feature}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{row.primary}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{row.specialized}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </div>

      {/* Value Proposition Cards */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-teal-50">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-gray-800 mb-6"
          >
            How Wellify Bridges the Gap
          </motion.h2>
          
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {[
              {
                icon: <FaSearch className="text-blue-600 text-2xl" />,
                title: "Unified Platform",
                description: "Search for PCPs or specialists in one place with our comprehensive provider directory."
              },
              {
                icon: <FaUserMd className="text-blue-600 text-2xl" />,
                title: "Guided Search",
                description: "Filters for insurance, location, languages, and telehealth options to find your perfect match."
              },
              {
                icon: <FaCalendarAlt className="text-blue-600 text-2xl" />,
                title: "Coordination Support",
                description: "Need a referral? Your Wellify PCP can connect you to top-rated specialists."
              }
            ].map((card, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 * index }}
                whileHover={{ y: -10 }}
                className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
              >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  {card.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{card.title}</h3>
                <p className="text-gray-600">{card.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-6"
          >
            Ready to Take Charge of Your Health?
          </motion.h2>
          
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row justify-center gap-4 mt-8"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold text-lg shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <FaUserMd className="mr-2" /> Find a Primary Care Provider
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-teal-500 hover:bg-teal-400 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <FaHeartbeat className="mr-2" /> Browse Specialists
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-center text-gray-800 mb-12"
          >
            Frequently Asked Questions
          </motion.h2>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * index }}
                className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-300"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none"
                >
                  <h3 className="text-lg font-semibold text-gray-800">{faq.question}</h3>
                  {expandedFaq === index ? (
                    <FaChevronUp className="text-blue-500" />
                  ) : (
                    <FaChevronDown className="text-blue-500" />
                  )}
                </button>
                <AnimatePresence>
                  {expandedFaq === index && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-6 pb-4 text-gray-600"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default PrimaryCare;