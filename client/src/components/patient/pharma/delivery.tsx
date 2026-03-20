

import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../../ui/card';
import { CreditCard, Truck, ArrowLeft, Package2, CheckCircle2, Loader2, IndianRupee } from 'lucide-react';
import { Separator } from '../../../ui/separator';
import { useCartStore } from '../pharma/cartStore';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Initialize Stripe singleton
let stripePromise: Promise<any> | null = null;
const getStripe = () => {
  if (!stripePromise) {
    const key = import.meta.env.VITE_NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    stripePromise = key ? loadStripe(key) : Promise.resolve(null);
  }
  return stripePromise;
};
const PHARMACY_API_BASE = '/api/pharmacy';

interface DeliveryFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

type FormData = {
  fullName: string;
  address: string;
  city: string;
  zipCode: string;
  phone: string;
  email: string;
};

type PaymentMethod = 'stripe' | 'razorpay';

// When VITE_ENABLE_REAL_PAYMENT is not set or false, we run in "fake" payment mode:
// no backend calls, no Stripe/Razorpay requests, just simulate success.
const USE_FAKE_PAYMENT = !import.meta.env.VITE_ENABLE_REAL_PAYMENT;

const PaymentFormComponent: React.FC<{
  clientSecret: string;
  formData: FormData;
  cartItems: any[];
  total: number;
  onBack: () => void;
  onSuccess: () => void;
}> = ({ clientSecret, formData, cartItems, total, onBack, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');

  const handleStripePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    // In fake mode, skip calling Stripe entirely and just simulate success
    if (USE_FAKE_PAYMENT) {
      try {
        setIsProcessing(true);
        setPaymentError('');
        await handlePaymentSuccess('fake-stripe-payment-id');
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    if (!stripe || !elements || !clientSecret) {
      setPaymentError('Payment system not ready. Please try again.');
      return;
    }

    setIsProcessing(true);
    setPaymentError('');

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
          billing_details: {
            name: formData.fullName,
            email: formData.email,
            address: {
              line1: formData.address,
              city: formData.city,
              postal_code: formData.zipCode,
              country: 'US',
            },
            phone: formData.phone,
          },
        },
        receipt_email: formData.email,
      });

      if (error) {
        throw error;
      }

      await handlePaymentSuccess(paymentIntent?.id || '');
    } catch (error: any) {
      console.error('Payment error:', error);
      setPaymentError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRazorpayPayment = async () => {
    setIsProcessing(true);
    setPaymentError('');

    try {
      if (USE_FAKE_PAYMENT) {
        await handlePaymentSuccess('fake-razorpay-payment-id');
        setIsProcessing(false);
        return;
      }

      setPaymentError('Razorpay is not configured yet. Please use card payment.');
      setIsProcessing(false);
    } catch (error: any) {
      console.error('Razorpay error:', error);
      setPaymentError(error.message || 'Payment initialization failed');
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = async (paymentId: string) => {
    try {
      // In fake mode, don't call any backend, just move to success flow
      if (USE_FAKE_PAYMENT) {
        onSuccess();
        return;
      }

      await axios.post(`${PHARMACY_API_BASE}/orders`, {
        paymentId,
        paymentMethod,
        amount: total,
        currency: 'usd',
        paymentStatus: 'paid',
        items: cartItems,
        customer: {
          name: formData.fullName,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
          phone: formData.phone
        },
        metadata: {
          source: 'pharmacy_checkout',
        },
      });
      
      onSuccess();
    } catch (err) {
      console.error('Error saving order:', err);
      // Still show success but log the error
      onSuccess();
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'stripe') {
      handleStripePayment(e);
    } else {
      handleRazorpayPayment();
    }
  };

  return (
    <>
      <CardHeader>
        <CardTitle className="text-xl flex items-center">
          <CreditCard className="mr-2 h-5 w-5" />
          Payment Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="paymentForm" onSubmit={handlePaymentSubmit} className="space-y-6">
          <div className="space-y-4 mb-6">
            <div className="flex items-center p-4 border rounded-lg hover:border-blue-500 cursor-pointer">
              <input
                type="radio"
                id="stripe"
                name="paymentMethod"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
                className="h-4 w-4 text-blue-600 mr-3"
              />
              <label htmlFor="stripe" className="flex items-center flex-1">
                <CreditCard className="h-5 w-5 mr-2" />
                Credit/Debit Card (Stripe)
              </label>
            </div>
            
            <div className="flex items-center p-4 border rounded-lg hover:border-blue-500 cursor-pointer">
              <input
                type="radio"
                id="razorpay"
                name="paymentMethod"
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
                className="h-4 w-4 text-blue-600 mr-3"
              />
              <label htmlFor="razorpay" className="flex items-center flex-1">
                <IndianRupee className="h-5 w-5 mr-2" />
                UPI/Cards/NetBanking (Razorpay)
              </label>
            </div>
          </div>

          {paymentMethod === 'stripe' && (
            <div className="border rounded-md p-4 mb-4">
              <CardElement 
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                    invalid: {
                      color: '#9e2146',
                    },
                  },
                  hidePostalCode: true,
                }}
              />
            </div>
          )}

          {paymentMethod === 'razorpay' && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
              <p className="text-blue-800">
                You'll be redirected to Razorpay's secure payment page to complete your transaction.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                required 
                value={formData.email} 
                readOnly
                placeholder="your@email.com"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                name="phone" 
                type="tel" 
                required 
                value={formData.phone} 
                readOnly
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>

          {paymentError && (
            <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
              {paymentError}
            </div>
          )}

          <div className="border rounded-md p-4 mt-4">
            <h4 className="font-semibold mb-3 text-lg">Order Summary</h4>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-sm">
                    {item.name} x {item.quantity}
                  </span>
                  <span className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <Separator className="my-2" />
              <div className="flex justify-between font-semibold text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={onBack}
          disabled={isProcessing}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Delivery
        </Button>
        <Button 
          type="submit" 
          form="paymentForm"
          className="bg-blue-600 hover:bg-blue-700"
          disabled={isProcessing || (paymentMethod === 'stripe' && (!stripe || !elements))}
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            `Pay $${total.toFixed(2)}`
          )}
        </Button>
      </CardFooter>
    </>
  );
};

const DeliveryForm: React.FC<DeliveryFormProps> = ({ onSuccess, onCancel }) => {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const cartItems = items;
  const total = getTotalPrice();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState<'delivery' | 'payment' | 'confirmation'>('delivery');
  const [isLoadingPaymentIntent, setIsLoadingPaymentIntent] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    address: '',
    city: '',
    zipCode: '',
    phone: '',
    email: '',
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const createPaymentIntent = async () => {
    setIsLoadingPaymentIntent(true);
    setPaymentError('');

    try {
      // In fake mode, skip backend and just use a dummy client secret
      if (USE_FAKE_PAYMENT) {
        setClientSecret('fake_client_secret_for_demo_only');
        return;
      }

      const response = await axios.post(`${PHARMACY_API_BASE}/payment-intents`, {
        amount: Math.round(total * 100),
        currency: 'usd',
        description: 'Pharmacy cart checkout',
        metadata: {
          customer_name: formData.fullName,
          customer_email: formData.email,
          customer_phone: formData.phone,
          customer_city: formData.city,
          customer_zip: formData.zipCode,
          products: JSON.stringify(
            cartItems.map((item) => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            }))
          ),
        },
      });
      
      if (!response.data.clientSecret) {
        throw new Error('Payment system error. Please try again later.');
      }

      setClientSecret(response.data.clientSecret);
    } catch (error: any) {
      console.error('Payment intent error:', error);
      setPaymentError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsLoadingPaymentIntent(false);
    }
  };

  useEffect(() => {
    if (currentStep === 'payment' && total > 0 && !clientSecret) {
      createPaymentIntent();
    }
    // eslint-disable-next-line
  }, [currentStep, total, formData, cartItems, clientSecret]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!formData.fullName.trim() || 
        !formData.address.trim() || 
        !formData.city.trim() || 
        !formData.zipCode.trim() || 
        !formData.phone.trim() || 
        !formData.email.trim()) {
      setPaymentError('Please fill out all required fields');
      return;
    }
    
    // Simple email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setPaymentError('Please enter a valid email address');
      return;
    }
    
    setPaymentError('');
    setCurrentStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePaymentSuccess = () => {
    clearCart();
    setCurrentStep('confirmation');
    setShowSuccessModal(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Show success card briefly, then redirect to /pharmacy-new
    setTimeout(() => {
      setShowSuccessModal(false);
      onSuccess();
      navigate('/pharmacy-new');
    }, 2000);
  };

  const renderDeliveryForm = () => (
    <>
      <CardHeader>
        <CardTitle className="text-xl flex items-center">
          <Truck className="mr-2 h-5 w-5" />
          Delivery Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="deliveryForm" onSubmit={handleDeliverySubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input 
                id="fullName" 
                name="fullName" 
                required 
                value={formData.fullName} 
                onChange={handleInputChange} 
                placeholder="John Doe"
              />
            </div>
            
            <div>
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                name="address" 
                required 
                value={formData.address} 
                onChange={handleInputChange} 
                placeholder="123 Main St"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input 
                  id="city" 
                  name="city" 
                  required 
                  value={formData.city} 
                  onChange={handleInputChange} 
                  placeholder="New York"
                />
              </div>
              <div>
                <Label htmlFor="zipCode">Zip Code</Label>
                <Input 
                  id="zipCode" 
                  name="zipCode" 
                  required 
                  value={formData.zipCode} 
                  onChange={handleInputChange} 
                  placeholder="10001"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                required 
                value={formData.email} 
                onChange={handleInputChange} 
                placeholder="your@email.com"
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                name="phone" 
                type="tel" 
                required 
                value={formData.phone} 
                onChange={handleInputChange} 
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
          
          {paymentError && (
            <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
              {paymentError}
            </div>
          )}
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onCancel}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Cart
        </Button>
        <Button 
          id="payment-btn"
          type="submit"
          form="deliveryForm"
          className="bg-blue-600 hover:bg-blue-700"
        >
          Continue to Payment
        </Button>
      </CardFooter>
    </>
  );

  const renderConfirmation = () => (
    <>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-green-100 p-3">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <CardTitle className="text-2xl">Order Confirmed!</CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-gray-600 mb-6">
          Thank you for your purchase. A confirmation email has been sent to {formData.email}.
        </p>
        <div className="bg-gray-50 rounded-md p-4 mb-6 text-left">
          <p className="font-medium">{formData.fullName}</p>
          <p className="text-gray-600">{formData.address}</p>
          <p className="text-gray-600">{formData.city}, {formData.zipCode}</p>
          <p className="text-gray-600">{formData.phone}</p>
        </div>
        <div className="flex items-center justify-center text-blue-600 gap-2 mb-6">
          <Truck className="h-5 w-5" />
          <span className="font-medium">Estimated delivery: 24-48 hours</span>
        </div>
        <div className="border rounded-md p-4">
          <h4 className="font-semibold mb-2 text-left">Order Summary</h4>
          <div className="space-y-2">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <span className="text-sm">
                  {item.name} x {item.quantity}
                </span>
                <span className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <Separator className="my-2" />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-center">
        <Button 
          onClick={onSuccess}
          className="bg-blue-600 hover:bg-blue-700 w-full"
        >
          <Package2 className="mr-2 h-4 w-4" />
          Continue Shopping
        </Button>
      </CardFooter>
    </>
  );

  return (
    <>
      <div className="max-w-3xl mx-auto">
        <Card>
          {currentStep === 'delivery' && renderDeliveryForm()}
          {currentStep === 'payment' && clientSecret && (
            <Elements 
              stripe={getStripe()} 
              options={{
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: '#2563eb',
                    colorBackground: '#ffffff',
                    colorText: '#30313d',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }
                }
              }}
            >
              <PaymentFormComponent 
                clientSecret={clientSecret}
                formData={formData}
                cartItems={cartItems}
                total={total}
                onBack={() => {
                  setClientSecret('');
                  setCurrentStep('delivery');
                }}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          )}
          {currentStep === 'payment' && !clientSecret && (
            <div className="p-6 text-center">
              {isLoadingPaymentIntent ? (
                <div className="flex flex-col items-center justify-center h-64">
                  <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
                  <p>Setting up payment system...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-red-500 p-4 bg-red-50 rounded-md">
                    {paymentError || 'Unable to initialize payment system'}
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep('delivery')}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Delivery Information
                  </Button>
                </div>
              )}
            </div>
          )}
          {currentStep === 'confirmation' && renderConfirmation()}
        </Card>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-sm text-center">
            <CardHeader>
              <div className="flex justify-center mb-2">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-xl">Shopping Successful!</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Your order has been placed successfully. Redirecting to pharmacy...
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export default DeliveryForm;