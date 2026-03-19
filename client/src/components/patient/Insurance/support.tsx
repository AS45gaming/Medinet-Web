import React from 'react';
import { Phone, Mail, MessageCircle, Clock, MapPin, Headphones, HelpCircle, FileText, Shield } from 'lucide-react';

const Support = () => {
  const contactMethods = [
    {
      icon: Phone,
      title: '24/7 Phone Support',
      description: 'Speak with our insurance experts anytime',
      contact: '+1 (800) 123-4567',
      action: 'tel:+18001234567'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'Get detailed responses within 2 hours',
      contact: 'support@wellify.com',
      action: 'mailto:support@wellify.com'
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Instant chat with customer service',
      contact: 'Start Chat',
      action: '#'
    },
    {
      icon: Headphones,
      title: 'Customer Care',
      description: 'Dedicated care for premium members',
      contact: '+1 (800) 456-7890',
      action: 'tel:+18004567890'
    }
  ];

  const quickHelp = [
    { icon: HelpCircle, title: 'How to file a claim?', category: 'Claims' },
    { icon: Shield, title: 'Policy renewal process', category: 'Policies' },
    { icon: Phone, title: 'Add family members', category: 'Account' },
    { icon: MapPin, title: 'Network hospitals', category: 'Hospitals' },
    { icon: FileText, title: 'Premium payment methods', category: 'Billing' },
    { icon: Mail, title: 'Document upload', category: 'Documents' }
  ];

  const faqItems = [
    {
      question: 'How do I file a claim?',
      answer: 'You can file a claim by calling our 24/7 helpline, using our mobile app, or visiting our website. Ensure you have all required documents ready.'
    },
    {
      question: 'What documents are required for claims?',
      answer: 'You need your policy documents, medical bills, discharge summary, doctor\'s prescription, and diagnostic reports.'
    },
    {
      question: 'How long does claim processing take?',
      answer: 'Most claims are processed within 7-15 business days. Emergency claims are prioritized and processed faster.'
    },
    {
      question: 'Can I add family members to my policy?',
      answer: 'Yes, you can add family members during policy renewal or as a mid-term addition with applicable charges.'
    }
  ];

  return (
    <div className="p-9 space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Support Center</h1>
        <p className="text-gray-600 text-lg">We're here to help you with all your insurance needs</p>
      </div>

      {/* Contact Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {contactMethods.map((method, index) => (
          <div key={index} className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-lg mb-4">
              <method.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{method.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{method.description}</p>
            <a
              href={method.action}
              className="inline-flex items-center text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
            >
              {method.contact}
            </a>
          </div>
        ))}
      </div>

      {/* Quick Help Topics */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Help Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickHelp.map((topic, index) => (
            <button
              key={index}
              className="bg-white rounded-xl p-6 text-left hover:shadow-md transition-shadow border border-gray-200 group"
            >
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                  <topic.icon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 mb-1">{topic.title}</p>
                  <span className="text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                    {topic.category}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqItems.map((faq, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
              <p className="text-gray-600">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Office Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-50 rounded-xl p-6">
          <div className="flex items-center mb-4">
            <Clock className="w-6 h-6 text-indigo-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Office Hours</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Monday - Friday</span>
              <span className="text-gray-600">8:00 AM - 8:00 PM EST</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Saturday</span>
              <span className="text-gray-600">9:00 AM - 6:00 PM EST</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Sunday</span>
              <span className="text-gray-600">10:00 AM - 4:00 PM EST</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6">
          <div className="flex items-center mb-4">
            <MapPin className="w-6 h-6 text-indigo-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Head Office</h2>
          </div>
          <div className="space-y-2 text-gray-600">
            <p className="font-medium text-gray-900">Wellify Insurance Solutions</p>
            <p>123 Insurance Avenue</p>
            <p>Suite 400, Financial District</p>
            <p>New York, NY 10004</p>
            <p className="mt-4 font-medium text-indigo-600">Emergency Claims: Available 24/7</p>
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg p-6">
        <div className="flex items-center">
          <Phone className="w-8 h-8 text-red-600 mr-4" />
          <div>
            <h3 className="text-xl font-bold text-red-800">Emergency Claims Hotline</h3>
            <p className="text-red-700 mb-2">For medical emergencies and urgent claims</p>
            <a href="tel:+18009998888" className="text-red-600 font-bold text-2xl hover:text-red-700">
              +1 (800) 999-8888
            </a>
            <p className="text-red-600 text-sm mt-1">Available 24/7, 365 days a year</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;