import React from 'react';
import { CheckCircle, X, Download, Share2 } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: string;
  amount: string;
  paymentMethod: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  provider,
  amount,
  paymentMethod
}) => {
  if (!isOpen) return null;

  const getPaymentMethodName = () => {
    switch (paymentMethod) {
      case 'upi': return 'UPI';
      case 'debit': return 'Debit Card';
      case 'credit': return 'Credit Card';
      case 'netbanking': return 'Net Banking';
      default: return 'Payment Method';
    }
  };

  const transactionId = `TXN${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  const policyNumber = `POL${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Payment Successful!</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Congratulations!</h3>
          <p className="text-gray-600 mb-6">Your insurance policy has been successfully purchased and activated.</p>
          
          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 mb-6 space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Insurance Provider:</span>
              <span className="font-semibold">{provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Policy Number:</span>
              <span className="font-semibold text-green-600">{policyNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount Paid:</span>
              <span className="font-semibold text-green-600">{amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method:</span>
              <span className="font-semibold">{getPaymentMethodName()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Transaction ID:</span>
              <span className="font-semibold">{transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Policy Start Date:</span>
              <span className="font-semibold">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex space-x-3">
              <button className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2">
                <Download size={18} />
                <span>Download Policy</span>
              </button>
              <button className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2">
                <Share2 size={18} />
                <span>Share</span>
              </button>
            </div>
            
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-colors"
            >
              Continue to Dashboard
            </button>
            
            <div className="bg-blue-50 rounded-lg p-4 text-left">
              <h4 className="font-semibold text-blue-900 mb-2">What's Next?</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Policy documents will be emailed within 24 hours</li>
                <li>• Your health card will be activated immediately</li>
                <li>• Download the mobile app for easy access</li>
                <li>• 24/7 customer support is available</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;