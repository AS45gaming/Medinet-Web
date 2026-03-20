
import { useState } from 'react';
import { 
  Check, 
  CreditCard, 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  BadgeCheck,
  User,
  ChevronDown,
  Info
} from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';

// Types
type Plan = {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  billingCycle: 'monthly' | 'yearly';
};

type FormData = {
  name: string;
  email: string;
  agreeTerms: boolean;
  savePayment: boolean;
};

type PaymentMethod = 'credit' | 'paypal' | 'applepay';

// Stripe Initialization: singleton to avoid loading on every page
let stripePromise: Promise<any> | null = null;
const getStripe = () => {
  if (!stripePromise) {
    const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    stripePromise = key ? loadStripe(key) : Promise.resolve(null);
  }
  return stripePromise;
};

// Card Input
const ModernCardInput = () => (
  <div className="space-y-2">
    <div className="relative">
      <CardElement 
        options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#111827',
              '::placeholder': {
                color: '#9CA3AF',
              },
              iconColor: '#4F46E5',
            },
            invalid: { color: '#EF4444' },
          },
          hidePostalCode: true,
        }}
        className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      />
    </div>
    <div className="flex items-center text-xs text-gray-500">
      <ShieldCheck className="h-3 w-3 mr-1" />
      Payments are secure and encrypted
    </div>
  </div>
);

// Stripe Checkout
const CheckoutForm = ({
  selectedPlan, onSuccess, formData, handleInputChange,
  paymentMethod, setPaymentMethod
}: {
  selectedPlan: Plan;
  onSuccess: (paymentIntent: any) => void;
  formData: FormData;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBillingDetails, setShowBillingDetails] = useState(false);

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      setError('Payment system is not available. Please try again later.');
      return;
    }
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedPlan.price * 100,
          currency: 'usd',
          planId: selectedPlan.id,
          email: formData.email,
          name: formData.name,
          payment_method: paymentMethod,
          savePayment: formData.savePayment
        })
      });

      const { clientSecret } = await response.json();

      if (paymentMethod === 'credit') {
        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement)!,
            billing_details: {
              name: formData.name,
              email: formData.email,
            }
          }
        });

        if (stripeError) {
          setError(stripeError.message || 'Payment failed');
          setIsProcessing(false);
          return;
        }
        if (paymentIntent?.status === 'succeeded') {
          onSuccess(paymentIntent);
          setIsProcessing(false);
        }
      } else {
        // handle PayPal/ApplePay (not implemented)
        onSuccess({ status: 'succeeded' });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-xl font-bold mb-6 text-gray-900">Payment Method</h3>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-3 mb-6">
            <button
              type="button"
              onClick={() => setPaymentMethod('credit')}
              className={`w-full flex items-center p-4 border rounded-xl transition-all ${paymentMethod === 'credit' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
            >
              <div className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${paymentMethod === 'credit' ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-300'}`}>{paymentMethod === 'credit' && <Check className="h-3 w-3" />}</div>
              <CreditCard className="h-5 w-5 mr-2 text-gray-700" />
              <span className="font-medium">Credit/Debit Card</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('paypal')}
              className={`w-full flex items-center p-4 border rounded-xl transition-all ${paymentMethod === 'paypal' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
            >
              <div className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${paymentMethod === 'paypal' ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-300'}`}>{paymentMethod === 'paypal' && <Check className="h-3 w-3" />}</div>
              <span className="font-medium">PayPal</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('applepay')}
              className={`w-full flex items-center p-4 border rounded-xl transition-all ${paymentMethod === 'applepay' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
            >
              <div className={`h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${paymentMethod === 'applepay' ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-300'}`}>{paymentMethod === 'applepay' && <Check className="h-3 w-3" />}</div>
              <span className="font-medium">Apple Pay</span>
            </button>
          </div>
          {paymentMethod === 'credit' && (
            <form onSubmit={handlePaymentSubmit} id="payment-form">
              <div className="space-y-4">
                <ModernCardInput />
                <button
                  type="button"
                  onClick={() => setShowBillingDetails(!showBillingDetails)}
                  className="flex items-center text-sm text-indigo-600 hover:text-indigo-800"
                >
                  {showBillingDetails ? 'Hide' : 'Add'} billing details
                  <ChevronDown className={`h-4 w-4 ml-1 transition-transform ${showBillingDetails ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {showBillingDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-4 pt-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name on Card
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="your@email.com"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex items-start pt-2">
                  <input
                    type="checkbox"
                    id="savePayment"
                    name="savePayment"
                    checked={formData.savePayment}
                    onChange={handleInputChange}
                    className="h-4 w-4 mt-1 text-indigo-600 rounded focus:ring-indigo-500"
                  />
                  <label htmlFor="savePayment" className="ml-2 block text-sm text-gray-700">
                    Save payment method for future purchases
                    <span className="block text-xs text-gray-500">Your payment details will be securely stored</span>
                  </label>
                </div>
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="agreeTerms"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                    className="h-4 w-4 mt-1 text-indigo-600 rounded focus:ring-indigo-500"
                    required
                  />
                  <label htmlFor="agreeTerms" className="ml-2 block text-sm text-gray-700">
                    I agree to the <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a> and{" "}
                    <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>
                  </label>
                </div>
                {error && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-start">
                    <Info className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isProcessing || !formData.agreeTerms}
                  className={`w-full py-3 px-4 rounded-lg text-white font-medium flex items-center justify-center ${
                    isProcessing || !formData.agreeTerms ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {isProcessing ? (<><Loader2 className="h-5 w-5 mr-2 animate-spin" />Processing...</>) : `Pay $${selectedPlan.price}`}
                </button>
              </div>
            </form>
          )}
          {paymentMethod !== 'credit' && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm text-blue-700">
              You'll be redirected to {paymentMethod === 'paypal' ? 'PayPal' : 'Apple Pay'} to complete your purchase.
            </div>
          )}
        </div>
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h4 className="font-medium text-gray-900 mb-4">Order Summary</h4>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Plan</span>
              <span className="font-medium">{selectedPlan.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Billing Cycle</span>
              <span className="font-medium capitalize">{selectedPlan.billingCycle}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-4">
              <span className="text-gray-600">Amount</span>
              <span className="font-medium">${selectedPlan.price}</span>
            </div>
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-gray-700">Features:</h5>
              <ul className="space-y-2">
                {selectedPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-start text-sm text-gray-600"><Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />{feature}</li>
                ))}
              </ul>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <div className="flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span>${selectedPlan.price}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Multi-Step Component
const PricingPage = ({ selectedPlan }: { selectedPlan: Plan }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    agreeTerms: false,
    savePayment: false,
  });

  const handleNext = () => currentStep < 2 && setCurrentStep(currentStep + 1);
  const handleBack = () => currentStep > 0 && setCurrentStep(currentStep - 1);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handlePaymentSuccess = (paymentIntent: any) => {
    handleNext();
  };

  const renderStepContent = () => {
    switch(currentStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <h3 className="text-xl font-bold mb-6 text-gray-900">Order Summary</h3>
            <div className="flex items-start mb-8">
              <div className="bg-indigo-50 p-3 rounded-lg mr-4"><User className="h-6 w-6 text-indigo-600" /></div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{selectedPlan.name} Plan</h4>
                <p className="text-sm text-gray-500">{selectedPlan.description}</p>
                <div className="mt-3">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Includes:</h5>
                  <ul className="space-y-2">
                    {selectedPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-start text-sm text-gray-600"><Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0"/>{feature}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-lg font-bold text-gray-900">${selectedPlan.price}</div>
                <div className="text-sm text-gray-500 capitalize">per {selectedPlan.billingCycle}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600">Subtotal</span><span className="font-medium">${selectedPlan.price}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600">Tax</span><span className="font-medium">$0.00</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-gray-600">Total</span>
                <span className="font-bold text-lg text-gray-900">${selectedPlan.price}</span>
              </div>
            </div>
          </motion.div>
        );
          case 1:
        return (
          <>
            {getStripe() ? (
              <Elements stripe={getStripe()}>
                <CheckoutForm 
                  selectedPlan={selectedPlan}
                  onSuccess={handlePaymentSuccess}
                  formData={formData}
                  handleInputChange={handleInputChange}
                  paymentMethod={paymentMethod}
                  setPaymentMethod={setPaymentMethod}
                />
              </Elements>
            ) : (
              <div className="text-center py-8">
                <div className="text-red-500 mb-4">Payment system is currently unavailable</div>
                <p className="text-gray-600">Please try again later or contact support</p>
              </div>
            )}
          </>
        );
      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-md mx-auto"
          >
            <div className="bg-green-50 text-green-600 p-5 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6"><BadgeCheck className="h-12 w-12" /></div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
            <p className="text-gray-600 mb-6">Thank you for subscribing to {selectedPlan.name} plan. Your account has been upgraded.</p>
            
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-6 text-left">
              <div className="flex justify-between mb-3"><span className="text-gray-600">Plan</span><span className="font-medium text-gray-900">{selectedPlan.name}</span></div>
              <div className="flex justify-between mb-3"><span className="text-gray-600">Amount Paid</span><span className="font-medium text-gray-900">${selectedPlan.price}</span></div>
              <div className="flex justify-between mb-3">
                <span className="text-gray-600">Billing Date</span>
                <span className="font-medium text-gray-900">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Next Billing</span>
                <span className="font-medium text-gray-900">{new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="flex items-center justify-center text-sm text-gray-500 mb-6">
              <ShieldCheck className="h-4 w-4 mr-2 text-gray-400" />
              Your payment is secure and encrypted
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  // Render UI
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Step Indicator */}
      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 h-1.5 w-full bg-gray-200 -z-10 rounded-full">
          <motion.div
            className="h-full bg-indigo-600 rounded-full"
            initial={false}
            animate={{ width: `${(currentStep / 2) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        {['Order Summary', 'Payment', 'Confirmation'].map((step, index) => (
          <div 
            key={index} 
            className={`flex flex-col items-center ${index <= currentStep ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <div className={`h-8 w-8 rounded-full flex items-center justify-center mb-2 transition-colors ${
              index < currentStep ? 'bg-green-500 text-white' : 
              index === currentStep ? 'bg-indigo-600 text-white' : 'bg-gray-200'
            }`}>
              {index < currentStep ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            <span className="text-sm font-medium">{step}</span>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="mb-8">
        <AnimatePresence mode="wait">
          {renderStepContent()}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      {currentStep < 2 && (
        <div className="flex justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className={`px-6 py-2.5 rounded-lg flex items-center transition-colors ${
              currentStep === 0 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'
            }`}
            type="button"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back
          </button>
          
          {currentStep === 0 ? (
            <button
              id="payment-btn"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 font-medium transition-colors"
              type="button"
            >
              Continue to Payment
            </button>
          ) : (
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">Total Amount</div>
              <div className="text-xl font-bold text-gray-900 mb-2">${selectedPlan.price}</div>
              {/* No button here. Stripe submission is handled in the Stripe form. */}
            </div>
          )}
        </div>
      )}

      {currentStep === 2 && (
        <div className="text-center">
          <button
            onClick={() => window.location.href = '/billing'}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </div>
  );
};

export default PricingPage;

