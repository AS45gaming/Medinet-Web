import React, { useState, useEffect } from "react";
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
  Home,
  MapPin,
  Phone,
  User,
  ChevronRight,
  RefreshCw,
  Navigation
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const DeliveryTracking = () => {
  const navigate = useNavigate();
  const [trackingId, setTrackingId] = useState("");
  const [currentOrder, setCurrentOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Sample delivery data - in a real app, this would come from an API
  const sampleOrders = [
    {
      id: "MED123456",
      status: "out_for_delivery",
      statusText: "Out for Delivery",
      estimatedDelivery: "Today by 3:00 PM",
      customer: {
        name: "John Smith",
        address: "123 Main St, Apt 4B, New York, NY 10001",
        phone: "+1 (555) 123-4567"
      },
      items: [
        { name: "Amoxicillin 500mg", quantity: 1, requiresSignature: true },
        { name: "Ibuprofen 200mg", quantity: 2, requiresSignature: false }
      ],
      driver: {
        name: "Michael Rodriguez",
        phone: "+1 (555) 987-6543",
        currentLocation: "2.3 miles away",
        eta: "25 minutes"
      },
      timeline: [
        { time: "9:45 AM", status: "out_for_delivery", description: "Package is out for delivery" },
        { time: "8:30 AM", status: "in_transit", description: "Package departed from distribution center" },
        { time: "6:15 AM", status: "processing", description: "Package processed at facility" },
        { time: "Yesterday, 4:20 PM", status: "confirmed", description: "Order confirmed and prepared" }
      ]
    },
    {
      id: "MED654321",
      status: "delivered",
      statusText: "Delivered",
      deliveredAt: "Today at 10:30 AM",
      customer: {
        name: "Sarah Johnson",
        address: "456 Oak Ave, Brooklyn, NY 11201",
        phone: "+1 (555) 765-4321"
      },
      items: [
        { name: "Lisinopril 10mg", quantity: 1, requiresSignature: true },
        { name: "Metformin 500mg", quantity: 1, requiresSignature: true }
      ],
      timeline: [
        { time: "10:30 AM", status: "delivered", description: "Package was delivered to recipient" },
        { time: "10:15 AM", status: "out_for_delivery", description: "Package is out for delivery" },
        { time: "9:00 AM", status: "in_transit", description: "Package departed from distribution center" },
        { time: "7:45 AM", status: "processing", description: "Package processed at facility" },
        { time: "Yesterday, 5:40 PM", status: "confirmed", description: "Order confirmed and prepared" }
      ]
    }
  ];

  const handleBackClick = () => {
    navigate(-1);
  };

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (!trackingId.trim()) {
      setError("Please enter a tracking ID");
      return;
    }
    
    setIsLoading(true);
    setError("");
    
    // Simulate API call
    setTimeout(() => {
      const foundOrder = sampleOrders.find(order => order.id === trackingId.toUpperCase());
      if (foundOrder) {
        setCurrentOrder(foundOrder);
      } else {
        setError("No order found with that tracking ID");
      }
      setIsLoading(false);
    }, 1000);
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "confirmed":
        return <CheckCircle size={20} className="text-blue-500" />;
      case "processing":
        return <Package size={20} className="text-blue-500" />;
      case "in_transit":
        return <Truck size={20} className="text-blue-500" />;
      case "out_for_delivery":
        return <Navigation size={20} className="text-green-500" />;
      case "delivered":
        return <CheckCircle size={20} className="text-green-500" />;
      default:
        return <Package size={20} className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "out_for_delivery":
        return "bg-green-100 text-green-800";
      case "delivered":
        return "bg-purple-100 text-purple-800";
      case "in_transit":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
            <h1 className="text-2xl font-bold text-gray-800">Track Your Delivery</h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tracking Input Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Enter Tracking Information</h2>
          <form onSubmit={handleTrackOrder} className="flex flex-col md:flex-row gap-4">
            <div className="flex-grow">
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter your tracking ID (e.g. MED123456)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg flex items-center justify-center disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw size={20} className="mr-2 animate-spin" />
                  Tracking...
                </>
              ) : (
                <>
                  <Truck size={20} className="mr-2" />
                  Track Order
                </>
              )}
            </button>
          </form>
        </section>

        {currentOrder ? (
          <>
            {/* Delivery Status Overview */}
            <section className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Order #{currentOrder.id}</h2>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(currentOrder.status)}`}>
                    {currentOrder.status === "out_for_delivery" && <Navigation size={16} className="mr-1" />}
                    {currentOrder.status === "delivered" && <CheckCircle size={16} className="mr-1" />}
                    {currentOrder.statusText}
                  </div>
                </div>
                <div className="mt-4 md:mt-0 text-right">
                  {currentOrder.estimatedDelivery && (
                    <p className="text-lg font-semibold text-gray-800">
                      Estimated Delivery: <span className="text-blue-600">{currentOrder.estimatedDelivery}</span>
                    </p>
                  )}
                  {currentOrder.deliveredAt && (
                    <p className="text-lg font-semibold text-gray-800">
                      Delivered: <span className="text-green-600">{currentOrder.deliveredAt}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Order Confirmed</span>
                  <span className="text-sm text-gray-600">
                    {currentOrder.status === "delivered" ? "Delivered" : "Out for Delivery"}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${
                      currentOrder.status === "confirmed" ? "bg-blue-600 w-1/4" :
                      currentOrder.status === "processing" ? "bg-blue-600 w-2/4" :
                      currentOrder.status === "in_transit" ? "bg-blue-600 w-3/4" :
                      "bg-green-600 w-full"
                    }`}
                  ></div>
                </div>
              </div>

              {/* Driver Information (if out for delivery) */}
              {currentOrder.driver && (
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <User size={18} className="mr-2 text-blue-600" />
                    Your Delivery Driver
                  </h3>
                  <div className="flex items-center">
                    <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mr-3">
                      <Truck className="text-blue-600" size={20} />
                    </div>
                    <div className="flex-grow">
                      <p className="font-medium">{currentOrder.driver.name}</p>
                      <p className="text-sm text-gray-600">{currentOrder.driver.currentLocation} • ETA: {currentOrder.driver.eta}</p>
                    </div>
                    <a 
                      href={`tel:${currentOrder.driver.phone.replace(/\D/g, '')}`}
                      className="bg-white hover:bg-gray-100 text-blue-600 font-medium py-2 px-4 rounded-lg flex items-center text-sm"
                    >
                      <Phone size={16} className="mr-1" />
                      Call
                    </a>
                  </div>
                </div>
              )}

              {/* Delivery Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <MapPin size={18} className="mr-2 text-blue-600" />
                    Delivery Address
                  </h3>
                  <p className="text-gray-700">{currentOrder.customer.address}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <Package size={18} className="mr-2 text-blue-600" />
                    Order Items
                  </h3>
                  <ul className="space-y-2">
                    {currentOrder.items.map((item, index) => (
                      <li key={index} className="flex justify-between">
                        <span className="text-gray-700">
                          {item.quantity} x {item.name}
                          {item.requiresSignature && (
                            <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                              Signature Required
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Delivery Timeline */}
            <section className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Delivery Timeline</h2>
              <div className="space-y-4">
                {currentOrder.timeline.map((event, index) => (
                  <div key={index} className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className={`p-2 rounded-full ${index === 0 ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"}`}>
                        {getStatusIcon(event.status)}
                      </div>
                      {index < currentOrder.timeline.length - 1 && (
                        <div className="w-0.5 h-12 bg-gray-200 my-1"></div>
                      )}
                    </div>
                    <div className="flex-grow pb-4">
                      <p className="font-medium text-gray-800">{event.time}</p>
                      <p className="text-gray-600">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Support Section */}
            <section className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Need Help With Your Delivery?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <Phone size={18} className="mr-2 text-blue-600" />
                    Contact Support
                  </h3>
                  <p className="text-gray-700 mb-3">Our team is available to help with any delivery issues or questions.</p>
                  <a href="tel:1-800-MEDICARE" className="text-blue-600 font-medium hover:underline">
                    1-800-MEDICARE (1-800-633-4227)
                  </a>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <AlertCircle size={18} className="mr-2 text-green-600" />
                    Delivery Issues
                  </h3>
                  <p className="text-gray-700 mb-3">If your medication was damaged, incorrect, or didn't arrive.</p>
                  <button 
                    onClick={() => navigate('/returns')}
                    className="text-green-600 font-medium hover:underline flex items-center"
                  >
                    Request a return or replacement <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* Placeholder before tracking */
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="text-blue-600" size={32} />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Track Your Medication Delivery</h2>
            <p className="text-gray-600 mb-4">Enter your tracking ID above to see the real-time status of your delivery.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText size={24} className="text-blue-600" />
                </div>
                <h3 className="font-medium mb-1">Find Your Tracking ID</h3>
                <p className="text-sm text-gray-600">Check your confirmation email or receipt</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock size={24} className="text-green-600" />
                </div>
                <h3 className="font-medium mb-1">Real-Time Updates</h3>
                <p className="text-sm text-gray-600">See exactly where your delivery is</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone size={24} className="text-purple-600" />
                </div>
                <h3 className="font-medium mb-1">Driver Contact</h3>
                <p className="text-sm text-gray-600">Contact your driver if needed</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryTracking;