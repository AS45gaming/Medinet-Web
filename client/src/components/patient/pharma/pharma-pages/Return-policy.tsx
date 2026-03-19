import React, { useState } from "react";
import { 
  Clock, 
  Shield, 
  Package, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  FileText,
  Calendar,
  ArrowLeft,
  Truck,
  Home
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const ReturnPolicy = () => {
  const navigate = useNavigate();
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnRequest, setReturnRequest] = useState({
    orderId: "",
    reason: "",
    items: [],
    pickupAddress: "",
    preferredDate: ""
  });

  const handleBackClick = () => {
    navigate(-1); // Go back to previous page
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReturnRequest({
      ...returnRequest,
      [name]: value
    });
  };

  const handleSubmitReturn = (e) => {
    e.preventDefault();
    // Here you would typically send the return request to your backend
    alert("Return request submitted successfully! We will contact you within 24 hours to schedule pickup.");
    setShowReturnForm(false);
    setReturnRequest({
      orderId: "",
      reason: "",
      items: [],
      pickupAddress: "",
      preferredDate: ""
    });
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
            <h1 className="text-2xl font-bold text-gray-800">MediCare Pharmacy Policies</h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8 text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-blue-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">3-Day Return Policy</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Your satisfaction is our priority. We offer a hassle-free 3-day return policy on eligible items with certain conditions.
          </p>
          
          {/* Delivery Return Button */}
          <div className="mt-6">
            <button 
              onClick={() => setShowReturnForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg flex items-center justify-center mx-auto"
            >
              <Truck size={20} className="mr-2" />
              Request Delivery Medication Return
            </button>
          </div>
        </section>

        {/* Delivery Return Form Modal */}
        {showReturnForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <Truck className="mr-2 text-blue-600" size={24} />
                Delivery Return Request
              </h2>
              
              <form onSubmit={handleSubmitReturn}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Order ID</label>
                  <input
                    type="text"
                    name="orderId"
                    value={returnRequest.orderId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    placeholder="Enter your order ID"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Reason for Return</label>
                  <select
                    name="reason"
                    value={returnRequest.reason}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a reason</option>
                    <option value="wrong-item">Wrong item delivered</option>
                    <option value="damaged">Item damaged</option>
                    <option value="expired">Expired product</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Pickup Address</label>
                  <textarea
                    name="pickupAddress"
                    value={returnRequest.pickupAddress}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    rows={3}
                    placeholder="Enter the address where we should pickup the return"
                  />
                </div>
                
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2">Preferred Pickup Date</label>
                  <input
                    type="date"
                    name="preferredDate"
                    value={returnRequest.preferredDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowReturnForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delivery Return Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <Truck className="mr-2 text-blue-600" size={24} />
            Delivery Medication Returns
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Home className="text-blue-600 mr-2" size={24} />
                <h3 className="font-semibold">Home Pickup Service</h3>
              </div>
              <p className="text-sm text-gray-700">
                For medications delivered to your home, we offer a convenient pickup service. 
                Simply request a return through our system, and we'll schedule a time to collect 
                the items from your doorstep.
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Calendar className="text-green-600 mr-2" size={24} />
                <h3 className="font-semibold">Scheduled Pickup</h3>
              </div>
              <p className="text-sm text-gray-700">
                After submitting your return request, our team will contact you within 24 hours 
                to schedule a convenient pickup time. We typically collect returns between 
                9 AM - 5 PM, Monday to Saturday.
              </p>
            </div>
          </div>
          
          <div className="mt-6 bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="text-yellow-600 mr-2 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold mb-1">Important Notes for Delivery Returns</h3>
                <ul className="list-disc list-inside text-sm text-gray-700 pl-2">
                  <li>Medications must be in their original, unopened packaging</li>
                  <li>Temperature-sensitive items require special handling - please inform us</li>
                  <li>Prescription medications can only be returned if unused and in original packaging</li>
                  <li>A delivery return fee may apply for non-defective items</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Policy Overview */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <FileText className="mr-2 text-blue-600" size={24} />
            Policy Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <Clock className="mx-auto text-blue-600 mb-2" size={32} />
              <h3 className="font-semibold mb-2">3-Day Window</h3>
              <p className="text-sm">Returns accepted within 3 days of purchase</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <CheckCircle className="mx-auto text-green-600 mb-2" size={32} />
              <h3 className="font-semibold mb-2">Original Condition</h3>
              <p className="text-sm">Items must be unopened and undamaged</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <Calendar className="mx-auto text-purple-600 mb-2" size={32} />
              <h3 className="font-semibold mb-2">Proof of Purchase</h3>
              <p className="text-sm">Original receipt or invoice required</p>
            </div>
          </div>
        </section>

        {/* Rest of your existing content remains the same */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Eligible Items */}
          <section className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <CheckCircle className="mr-2 text-green-600" size={24} />
              What Can Be Returned
            </h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <CheckCircle className="text-green-500 mr-2 mt-1" size={18} />
                <span>Unopened medications (prescription & OTC) with original seal intact</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="text-green-500 mr-2 mt-1" size={18} />
                <span>Medical equipment and devices in original packaging</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="text-green-500 mr-2 mt-1" size={18} />
                <span>Health supplements with unbroken seal</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="text-green-500 mr-2 mt-1" size={18} />
                <span>Personal care products with original packaging</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="text-green-500 mr-2 mt-1" size={18} />
                <span>Defective medical devices (with proof of defect)</span>
              </li>
            </ul>
          </section>

          {/* Non-Returnable Items */}
          <section className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <XCircle className="mr-2 text-red-600" size={24} />
              What Cannot Be Returned
            </h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <XCircle className="text-red-500 mr-2 mt-1" size={18} />
                <span>Opened medications (for safety reasons)</span>
              </li>
              <li className="flex items-start">
                <XCircle className="text-red-500 mr-2 mt-1" size={18} />
                <span>Prescription medications that have left the pharmacy</span>
              </li>
              <li className="flex items-start">
                <XCircle className="text-red-500 mr-2 mt-1" size={18} />
                <span>Temperature-sensitive products (unless defective)</span>
              </li>
              <li className="flex items-start">
                <XCircle className="text-red-500 mr-2 mt-1" size={18} />
                <span>Personal hygiene products (ear care, first aid, etc.)</span>
              </li>
              <li className="flex items-start">
                <XCircle className="text-red-500 mr-2 mt-1" size={18} />
                <span>Items without proof of purchase</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Return Process */}
        <section className="bg-white rounded-xl shadow-md p-6 my-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <Package className="mr-2 text-blue-600" size={24} />
            Return Process
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">1</div>
              <h3 className="font-semibold mb-2">Bring Items to Pharmacy</h3>
              <p className="text-sm text-gray-600">Return to any MediCare Pharmacy location with items and receipt</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">2</div>
              <h3 className="font-semibold mb-2">Pharmacist Verification</h3>
              <p className="text-sm text-gray-600">Our pharmacist will verify eligibility and condition</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">3</div>
              <h3 className="font-semibold mb-2">Processing</h3>
              <p className="text-sm text-gray-600">We process your return and complete paperwork</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">4</div>
              <h3 className="font-semibold mb-2">Refund/Exchange</h3>
              <p className="text-sm text-gray-600">Receive refund to original payment method or exchange</p>
            </div>
          </div>
        </section>

        {/* Important Notes */}
        <section className="bg-yellow-50 rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <AlertCircle className="mr-2 text-yellow-600" size={24} />
            Important Notes
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <div className="bg-yellow-100 rounded-full p-1 mr-2 mt-0.5">
                <AlertCircle size={14} className="text-yellow-600" />
              </div>
              <span>Returns are only accepted at physical pharmacy locations, not by mail</span>
            </li>
            <li className="flex items-start">
              <div className="bg-yellow-100 rounded-full p-1 mr-2 mt-0.5">
                <AlertCircle size={14} className="text-yellow-600" />
              </div>
              <span>Prescription medications can only be returned if they haven't left the pharmacy</span>
            </li>
            <li className="flex items-start">
              <div className="bg-yellow-100 rounded-full p-1 mr-2 mt-0.5">
                <AlertCircle size={14} className="text-yellow-600" />
              </div>
              <span>Refunds may take 5-7 business days to appear on your statement</span>
            </li>
            <li className="flex items-start">
              <div className="bg-yellow-100 rounded-full p-1 mr-2 mt-0.5">
                <AlertCircle size={14} className="text-yellow-600" />
              </div>
              <span>For defective medical devices, manufacturer warranty may apply</span>
            </li>
            <li className="flex items-start">
              <div className="bg-yellow-100 rounded-full p-1 mr-2 mt-0.5">
                <AlertCircle size={14} className="text-yellow-600" />
              </div>
              <span>Delivery returns require scheduling and may incur a pickup fee for non-defective items</span>
            </li>
          </ul>
        </section>

        {/* Contact Information */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Need Help With a Return?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Visit Our Pharmacy</h3>
              <p className="text-gray-600">Bring your items and receipt to any MediCare Pharmacy location during business hours.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Contact Us</h3>
              <p className="text-gray-600">Phone: 1-800-MEDICARE (1-800-633-4227)</p>
              <p className="text-gray-600">Email: returns@medicarepharmacy.com</p>
              <p className="text-gray-600">Hours: Mon-Fri 8am-9pm, Sat-Sun 9am-6pm</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ReturnPolicy;