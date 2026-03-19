import React from "react";
import { 
  Clock, 
  Shield, 
  Truck, 
  Package, 
  Phone, 
  MapPin, 
  CreditCard,
  Star,
  CheckCircle,
  ArrowLeft // Added ArrowLeft import
} from "lucide-react";
import { useNavigate } from "react-router-dom"; // Added useNavigate import

const SameDayDelivery = () => {
  const navigate = useNavigate(); // Initialize navigate function

  const handleBackClick = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header with Back Button */}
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
            <h1 className="text-xl font-bold text-gray-800">MediCare Pharmacy</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-teal-600 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Same Day Medicine Delivery</h1>
          <p className="text-xl mb-8">Get your prescriptions delivered to your door in hours, not days</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition" onClick={() => window.location.href='/Track-delivery'}>
              Track Delivery
            </button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="text-blue-600" size={28} />
              </div>
              <h3 className="font-semibold text-lg mb-2">1. Place Order</h3>
              <p className="text-gray-600">Order via app, website or phone with your prescription</p>
            </div>
            
            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-green-600" size={28} />
              </div>
              <h3 className="font-semibold text-lg mb-2">2. Verification</h3>
              <p className="text-gray-600">Our pharmacists verify your prescription</p>
            </div>
            
            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="text-yellow-600" size={28} />
              </div>
              <h3 className="font-semibold text-lg mb-2">3. Preparation</h3>
              <p className="text-gray-600">We carefully package your medicines</p>
            </div>
            
            {/* Step 4 */}
            <div className="text-center">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="text-red-600" size={28} />
              </div>
              <h3 className="font-semibold text-lg mb-2">4. Delivery</h3>
              <p className="text-gray-600">Fast delivery to your doorstep within hours</p>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Information */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Delivery Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Delivery Areas */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <MapPin className="text-blue-600 mr-2" size={24} />
                <h3 className="text-xl font-semibold">Service Areas</h3>
              </div>
              <p className="mb-4">We currently serve these areas with same-day delivery:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Downtown area (within 5km radius)</li>
                <li>Northern suburbs</li>
                <li>Eastern districts</li>
                <li>Western regions</li>
                <li>Select Southern neighborhoods</li>
              </ul>
              <p className="mt-4 text-sm text-gray-500">Enter your address during checkout to confirm availability</p>
            </div>
            
            {/* Delivery Times */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <Clock className="text-blue-600 mr-2" size={24} />
                <h3 className="text-xl font-semibold">Delivery Hours</h3>
              </div>
              <p className="mb-4">We deliver during these hours:</p>
              <ul className="space-y-2">
                <li className="flex justify-between">
                  <span>Monday - Friday:</span>
                  <span className="font-medium">8:00 AM - 10:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Saturday:</span>
                  <span className="font-medium">9:00 AM - 8:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Sunday:</span>
                  <span className="font-medium">10:00 AM - 6:00 PM</span>
                </li>
              </ul>
              <p className="mt-4 text-sm text-gray-500">Orders placed after cut-off time will be delivered next day</p>
            </div>
          </div>
          
          {/* Delivery Process Details */}
          <div className="mt-12 bg-blue-50 p-8 rounded-lg">
            <h3 className="text-2xl font-semibold mb-4 text-center">Our Delivery Process</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <Shield className="mx-auto text-blue-600 mb-2" size={32} />
                <h4 className="font-semibold mb-2">Safe Handling</h4>
                <p className="text-sm">All medicines are handled with care and temperature control when needed</p>
              </div>
              <div className="text-center">
                <CreditCard className="mx-auto text-blue-600 mb-2" size={32} />
                <h4 className="font-semibold mb-2">Multiple Payment Options</h4>
                <p className="text-sm">Pay online or with cash/card upon delivery</p>
              </div>
              <div className="text-center">
                <Star className="mx-auto text-blue-600 mb-2" size={32} />
                <h4 className="font-semibold mb-2">Tracking & Updates</h4>
                <p className="text-sm">Real-time tracking and SMS updates about your delivery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-xl font-semibold mb-2">How do I know if same-day delivery is available in my area?</h3>
              <p className="text-gray-600">Enter your address during checkout to check availability. We're constantly expanding our delivery zones to serve more customers.</p>
            </div>
            
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-xl font-semibold mb-2">What if I'm not home when delivery arrives?</h3>
              <p className="text-gray-600">Our delivery personnel will attempt to call you. If you're unavailable, we can leave the package with a neighbor or security guard with your permission, or reschedule the delivery.</p>
            </div>
            
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-xl font-semibold mb-2">How are temperature-sensitive medicines handled?</h3>
              <p className="text-gray-600">We use specialized insulated bags with ice packs for medicines requiring temperature control. These are clearly marked and handled with extra care.</p>
            </div>
            
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-xl font-semibold mb-2">Can I get same-day delivery for controlled substances?</h3>
              <p className="text-gray-600">Due to regulations, some controlled substances may require additional verification and cannot be delivered via same-day service. Our team will notify you if this applies to your order.</p>
            </div>
            
            <div className="pb-6">
              <h3 className="text-xl font-semibold mb-2">What's your delivery satisfaction guarantee?</h3>
              <p className="text-gray-600">If your delivery is significantly late without proper communication, we'll refund your delivery fee. Customer satisfaction is our top priority.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Need Medicines Delivered Today?</h2>
          <p className="text-xl mb-8">Download our app now and get your first delivery free!</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">
              Download iOS App
            </button>
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">
              Download Android App
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SameDayDelivery;