import React, { useState } from "react";
import { 
  Phone, 
  MessageCircle, 
  Mail, 
  Clock, 
  Shield, 
  Truck,
  Package,
  HelpCircle,
  ArrowLeft
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const CustomerService = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("call");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleBackClick = () => {
    navigate(-1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real application, you would handle form submission here
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm py-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center">
            <button 
              onClick={handleBackClick}
              className="flex items-center text-blue-600 hover:text-blue-800 mr-4"
            >
              <ArrowLeft size={20} className="mr-1" />
              Back
            </button>
            <h1 className="text-2xl font-bold text-gray-800">24/7 Pharmacy Customer Service</h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8 text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-blue-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">We're Here to Help You</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our customer service team is available 24/7 to assist with pharmacy-related queries, shipping, delivery, returns, and product information.
          </p>
        </section>

        {/* Contact Methods */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Contact Us Anytime</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <button 
              onClick={() => setActiveTab("call")}
              className={`p-4 rounded-lg border-2 flex flex-col items-center transition-all ${activeTab === "call" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}
            >
              <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mb-3">
                <Phone className="text-blue-600" size={24} />
              </div>
              <h3 className="font-semibold mb-1">Call Us</h3>
              <p className="text-sm text-gray-600">Speak directly with our pharmacists</p>
            </button>

            <button 
              onClick={() => setActiveTab("message")}
              className={`p-4 rounded-lg border-2 flex flex-col items-center transition-all ${activeTab === "message" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-green-300"}`}
            >
              <div className="bg-green-100 w-14 h-14 rounded-full flex items-center justify-center mb-3">
                <MessageCircle className="text-green-600" size={24} />
              </div>
              <h3 className="font-semibold mb-1">Message</h3>
              <p className="text-sm text-gray-600">Chat with our support team</p>
            </button>

            <button 
              onClick={() => setActiveTab("email")}
              className={`p-4 rounded-lg border-2 flex flex-col items-center transition-all ${activeTab === "email" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-purple-300"}`}
            >
              <div className="bg-purple-100 w-14 h-14 rounded-full flex items-center justify-center mb-3">
                <Mail className="text-purple-600" size={24} />
              </div>
              <h3 className="font-semibold mb-1">Email</h3>
              <p className="text-sm text-gray-600">Send us your questions</p>
            </button>
          </div>

          {/* Contact Details */}
          <div className="bg-gray-50 rounded-lg p-6">
            {activeTab === "call" && (
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Call Our Pharmacy Team</h3>
                <div className="bg-white p-4 rounded-lg shadow-sm inline-block mb-4">
                  <div className="text-2xl font-bold text-blue-600">1-800-PHARMACY</div>
                  <p className="text-sm text-gray-600">(1-800-742-7629)</p>
                </div>
                <div className="mt-4">
                  <p className="text-gray-600 mb-2">Available 24 hours, 7 days a week</p>
                  <p className="text-sm text-gray-500">For prescription questions, delivery updates, and product information</p>
                </div>
              </div>
            )}

            {activeTab === "message" && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">Message Our Support Team</h3>
                <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-2" htmlFor="name">Your Name</label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-2" htmlFor="message">Your Message</label>
                    <textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                  >
                    Send Message
                  </button>
                  {isSubmitted && (
                    <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-lg text-center">
                      Your message has been sent! We'll respond within 15 minutes.
                    </div>
                  )}
                </form>
              </div>
            )}

            {activeTab === "email" && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">Email Our Support Team</h3>
                <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-2" htmlFor="email">Your Email</label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-2" htmlFor="email-message">Your Message</label>
                    <textarea
                      id="email-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition"
                  >
                    Send Email
                  </button>
                  {isSubmitted && (
                    <div className="mt-4 p-3 bg-purple-100 text-purple-700 rounded-lg text-center">
                      Your email has been sent! We'll respond within 24 hours.
                    </div>
                  )}
                </form>
                <div className="mt-6 text-center">
                  <p className="text-gray-600">Or email us directly at:</p>
                  <p className="font-semibold text-blue-600">support@pharmacycare.com</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Services Overview */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">How We Can Help</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <HelpCircle className="text-blue-600 mr-2" size={20} />
                <h3 className="font-semibold">Product Information</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Medication details and usage instructions</li>
                <li>• Side effects and precautions</li>
                <li>• Generic alternatives</li>
                <li>• Over-the-counter product recommendations</li>
              </ul>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Truck className="text-green-600 mr-2" size={20} />
                <h3 className="font-semibold">Shipping & Delivery</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Track your order status</li>
                <li>• Delivery time estimates</li>
                <li>• Shipping options and costs</li>
                <li>• Delivery issues and resolutions</li>
              </ul>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Package className="text-purple-600 mr-2" size={20} />
                <h3 className="font-semibold">Returns & Refunds</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Return policy information</li>
                <li>• Defective product replacement</li>
                <li>• Refund status updates</li>
                <li>• Prescription return guidelines</li>
              </ul>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Clock className="text-yellow-600 mr-2" size={20} />
                <h3 className="font-semibold">Pharmacy Services</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Prescription refills</li>
                <li>• Medication therapy management</li>
                <li>• Immunization appointments</li>
                <li>• Health screenings</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Frequently Asked Questions</h2>
          
          <div className="space-y-4">
            <div className="border-b border-gray-200 pb-4">
              <h3 className="font-semibold mb-2">How quickly will I receive a response to my message?</h3>
              <p className="text-gray-600">Our team typically responds to messages within 15-30 minutes during business hours, and within 1-2 hours during evenings and weekends.</p>
            </div>
            
            <div className="border-b border-gray-200 pb-4">
              <h3 className="font-semibold mb-2">Can I get emergency prescription refills after hours?</h3>
              <p className="text-gray-600">Yes, our 24/7 pharmacists can assist with emergency prescription needs. Call us anytime for assistance.</p>
            </div>
            
            <div className="border-b border-gray-200 pb-4">
              <h3 className="font-semibold mb-2">What information should I have ready when I call?</h3>
              <p className="text-gray-600">Please have your prescription number, personal information, and any relevant medical details available to help us assist you faster.</p>
            </div>
            
            <div className="pb-4">
              <h3 className="font-semibold mb-2">Do you provide support in multiple languages?</h3>
              <p className="text-gray-600">Yes, we offer support in English, Spanish, and several other languages. Let us know your preference when you contact us.</p>
            </div>
          </div>
        </section>

        {/* Emergency Notice */}
        <section className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-xl font-semibold text-red-800 mb-2">For Medical Emergencies</h2>
          <p className="text-red-700 mb-3">Please call 911 or go to the nearest emergency room immediately</p>
          <p className="text-sm text-red-600">Our customer service team is for pharmacy-related questions only and cannot provide emergency medical advice.</p>
        </section>
      </div>
    </div>
  );
};

export default CustomerService;