import React, { useState } from 'react';
import { X, Shield, Users, Calendar, CreditCard, Check } from 'lucide-react';

interface PolicyDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: string;
  coverage: string;
  premium: string;
  expiry: string;
  onBookInsurance: (paymentMethod: string) => void;
}

const PolicyDetailsModal: React.FC<PolicyDetailsModalProps> = ({
  isOpen,
  onClose,
  provider,
  coverage,
  premium,
  expiry,
  onBookInsurance
}) => {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);

  if (!isOpen) return null;

  const paymentMethods = [
    { id: 'upi', label: 'UPI', icon: '📱' },
    { id: 'debit', label: 'Debit Card', icon: '💳' },
    { id: 'credit', label: 'Credit Card', icon: '💳' },
    { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
  ];

  const benefits = [
    'Cashless treatment at 10,000+ hospitals',
    'Pre & Post hospitalization cover',
    'Day care procedures covered',
    'Free health checkups annually',
    'Maternity benefits included',
    'Mental health coverage',
    'Emergency ambulance service',
    'No waiting period for accidents'
  ];

  const handleBookNow = () => {
    setShowPaymentOptions(true);
  };

  const handlePaymentSelection = (method: string) => {
    setSelectedPaymentMethod(method);
    onBookInsurance(method);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
              {provider.substring(0, 2)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{provider} Insurance</h2>
              <p className="text-sm text-gray-600">Comprehensive Health Coverage</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Coverage Details */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="w-6 h-6 text-indigo-600" />
              <h3 className="font-semibold text-gray-900">Coverage Details</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sum Insured:</span>
                  <span className="font-semibold text-indigo-600">{coverage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Annual Premium:</span>
                  <span className="font-semibold text-green-600">{premium}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Policy Term:</span>
                  <span className="font-semibold">1 Year</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Renewability:</span>
                  <span className="font-semibold">Lifetime</span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Benefits */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Key Benefits</span>
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-sm text-gray-600">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {!showPaymentOptions ? (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">Total Premium</span>
                  <span className="text-2xl font-bold text-indigo-600">{premium}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">Inclusive of all taxes</p>
              </div>
              
              <button
                onClick={handleBookNow}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-colors"
              >
                Book Insurance - {premium}
              </button>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Select Payment Method</h3>
              <div className="grid grid-cols-2 gap-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => handlePaymentSelection(method.id)}
                    className="flex flex-col items-center space-y-2 p-4 border border-gray-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
                  >
                    <span className="text-2xl">{method.icon}</span>
                    <span className="text-sm font-medium">{method.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trust Indicators */}
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-800">Why Choose This Plan?</span>
            </div>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• IRDAI approved insurance provider</li>
              <li>• 99.2% claim settlement ratio</li>
              <li>• Instant policy issuance</li>
              <li>• 24/7 customer support</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyDetailsModal;