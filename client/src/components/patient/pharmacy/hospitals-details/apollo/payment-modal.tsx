import React, { useState } from "react";
import { X, CreditCard, Smartphone, Building2, Lock, Check, AlertCircle } from "lucide-react";

export default function PaymentModal({
  isOpen,
  onClose,
  amount,
  paymentMethod,
  onPaymentSuccess,
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState("details");
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });
  const [upiId, setUpiId] = useState("");

  if (!isOpen) return null;

  const handlePayment = async () => {
    if (paymentMethod === "cash") {
      const paymentDetails = {
        amount,
        paymentMethod,
        transactionId: `CASH${Date.now()}`,
        status: "completed",
      };
      onPaymentSuccess(paymentDetails);
      onClose();
      return;
    }

    // Validate fields
    if (paymentMethod === "card") {
      if (
        !cardDetails.cardNumber ||
        !cardDetails.expiryDate ||
        !cardDetails.cvv ||
        !cardDetails.cardholderName
      ) {
        alert("Please fill in all card details.");
        return;
      }
    }

    if (paymentMethod === "upi") {
      if (!upiId) {
        alert("Please enter your UPI ID.");
        return;
      }
    }

    setIsProcessing(true);
    setPaymentStep("processing");

    await new Promise((resolve) => setTimeout(resolve, 3000));

    const isSuccess = Math.random() > 0.1;

    if (isSuccess) {
      const paymentDetails = {
        amount,
        paymentMethod,
        transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`,
        status: "completed",
      };
      setPaymentStep("success");
      setTimeout(() => {
        onPaymentSuccess(paymentDetails);
        onClose();
      }, 2000);
    } else {
      setPaymentStep("failed");
    }

    setIsProcessing(false);
  };

  const renderPaymentForm = () => {
    if (paymentMethod === "card") {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
            <input
              type="text"
              value={cardDetails.cardNumber}
              onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
              placeholder="1234 5678 9012 3456"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl"
              maxLength={19}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
              <input
                type="text"
                value={cardDetails.expiryDate}
                onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                placeholder="MM/YY"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                maxLength={5}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
              <input
                type="text"
                value={cardDetails.cvv}
                onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                placeholder="123"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                maxLength={3}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
            <input
              type="text"
              value={cardDetails.cardholderName}
              onChange={(e) => setCardDetails({ ...cardDetails, cardholderName: e.target.value })}
              placeholder="John Doe"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl"
            />
          </div>
        </div>
      );
    }

    if (paymentMethod === "upi") {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID</label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@upi"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl"
            />
          </div>
          <div className="bg-blue-50 p-4 rounded-xl">
            <p className="text-sm text-blue-800">
              You will be redirected to your UPI app to complete the payment of ₹{amount}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-yellow-50 p-4 rounded-xl">
        <p className="text-sm text-yellow-800">
          Please bring ₹{amount} in cash for your appointment.
        </p>
      </div>
    );
  };

  const getPaymentIcon = () => {
    switch (paymentMethod) {
      case "card":
        return <CreditCard className="w-6 h-6" />;
      case "upi":
        return <Smartphone className="w-6 h-6" />;
      case "cash":
        return <Building2 className="w-6 h-6" />;
      default:
        return null;
    }
  };

  const getPaymentTitle = () => {
    switch (paymentMethod) {
      case "card":
        return "Credit/Debit Card Payment";
      case "upi":
        return "UPI Payment";
      case "cash":
        return "Pay at Hospital";
      default:
        return "";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {paymentStep === "details" && (
          <>
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center space-x-3">
                {getPaymentIcon()}
                <h2 className="text-xl font-bold text-gray-900">{getPaymentTitle()}</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-indigo-50 p-4 rounded-xl mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-indigo-900 font-medium">Total Amount:</span>
                  <span className="text-2xl font-bold text-indigo-900">₹{amount}</span>
                </div>
              </div>

              {renderPaymentForm()}

              <div className="flex items-center space-x-2 mt-6 p-3 bg-green-50 rounded-xl">
                <Lock className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-800">
                  Your payment information is secure and encrypted
                </span>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {paymentMethod === "cash" ? "Confirm Booking" : `Pay ₹${amount}`}
                </button>
              </div>
            </div>
          </>
        )}

        {paymentStep === "processing" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Processing Payment</h3>
            <p className="text-gray-600">Please wait while we process your payment...</p>
          </div>
        )}

        {paymentStep === "success" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
            <p className="text-gray-600">Your appointment has been confirmed.</p>
          </div>
        )}

        {paymentStep === "failed" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Failed</h3>
            <p className="text-gray-600 mb-4">
              There was an issue processing your payment. Please try again.
            </p>
            <button
              onClick={() => setPaymentStep("details")}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
