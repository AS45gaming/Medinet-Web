
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CreditCard, MapPin, User, Phone, Mail, ArrowLeft, Lock, Smartphone } from 'lucide-react';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { useCartStore } from '../pharma/cartStore.ts';
import { useToast } from '../../../hooks/use-toast';
import axios from 'axios';
import { API_ENDPOINTS, RAZORPAY_KEY_ID } from '../../../config/api';
import OrderConfirmationModal from './OrderConfirmationModal';

interface CheckoutForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface CheckoutPageProps {
  onBack: () => void;
  onOrderComplete: (orderId: string) => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onBack, onOrderComplete }) => {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
  const [confirmedOrderDetails, setConfirmedOrderDetails] = useState<any>(null);
  const { toast } = useToast();
  
  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>();

  const total = getTotalPrice();
  const shipping = total > 500 ? 0 : 40; // Free shipping over ₹500
  const tax = total * 0.18; // 18% GST for India
  const finalTotal = total + shipping + tax;

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleRazorpayPayment = async (formData: CheckoutForm) => {
    try {
      console.log('💳 Starting Razorpay payment process...');
      
      const amountInPaise = Math.round(finalTotal * 100); // Convert to paise
      console.log('💰 Amount in paise:', amountInPaise);

      // Get auth token if available
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      console.log('🔑 Token present:', !!token);
      console.log('🌐 API Endpoint:', API_ENDPOINTS.pharmacy.createRazorpayOrder);

      // Create order in backend
      const { data: orderData } = await axios.post(API_ENDPOINTS.pharmacy.createRazorpayOrder, {
        amount: amountInPaise,
        currency: 'INR',
        items: items,
        customer: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
      }, { headers });

      console.log('📨 Razorpay Order API Response:', orderData);

      if (!orderData.success) {
        console.error('❌ Razorpay order creation failed');
        throw new Error('Failed to create order');
      }
      
      console.log('✅ Razorpay order created, opening payment dialog...');

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR',
        name: 'Medinet+ Pharmacy',
        description: 'Medicine Order Payment',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // Get auth token if available
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            // Verify payment and create order
            const { data: verifyData } = await axios.post(API_ENDPOINTS.pharmacy.verifyPayment, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              items: items,
              amount: finalTotal,
              currency: 'INR',
              customer: {
                name: `${formData.firstName} ${formData.lastName}`,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                zipCode: formData.zipCode,
              },
            }, { headers });

            if (verifyData.success) {
              // Prepare order details for the modal
              const orderDetails = {
                orderId: verifyData.order._id,
                items: items,
                total: finalTotal,
                customer: {
                  name: `${formData.firstName} ${formData.lastName}`,
                  email: formData.email,
                  phone: formData.phone,
                  address: formData.address,
                  city: formData.city,
                  state: formData.state,
                  zipCode: formData.zipCode,
                },
                paymentMethod: 'razorpay',
              };
              
              setConfirmedOrderDetails(orderDetails);
              setShowOrderConfirmation(true);
              clearCart();
              
              // Also show a toast for immediate feedback
              toast({
                title: "Payment Successful!",
                description: "Your order has been confirmed.",
              });
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response: any) {
        toast({
          title: "Payment Failed",
          description: response.error.description,
          variant: "destructive",
        });
      });
      razorpay.open();
    } catch (error: any) {
      console.error('❌ Razorpay payment error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      toast({
        title: "Payment Error",
        description: error.response?.data?.message || error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
      throw error; // Re-throw to be caught by onSubmit
    }
  };

  const handleCODOrder = async (formData: CheckoutForm) => {
    try {
      console.log('📦 Starting COD order process...');
      
      // Get auth token if available
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      console.log('🔑 Token present:', !!token);
      console.log('🌐 API Endpoint:', API_ENDPOINTS.pharmacy.createOrder);

      const orderPayload = {
        items: items,
        amount: finalTotal,
        currency: 'INR',
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        customer: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
      };
      
      console.log('📤 Sending COD order payload:', orderPayload);

      const { data } = await axios.post(API_ENDPOINTS.pharmacy.createOrder, orderPayload, { headers });

      console.log('📨 COD Order API Response:', data);

      if (data.success) {
        console.log('✅ COD Order created successfully!');
        // Prepare order details for the modal
        const orderDetails = {
          orderId: data.order._id,
          items: items,
          total: finalTotal,
          customer: {
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
          },
          paymentMethod: 'cod',
        };
        
        setConfirmedOrderDetails(orderDetails);
        setShowOrderConfirmation(true);
        clearCart();
        
        // Also show a toast for immediate feedback
        toast({
          title: "Order Placed Successfully!",
          description: "Your COD order has been confirmed.",
        });
      } else {
        console.error('❌ COD Order failed - API returned success: false');
        throw new Error(data.message || 'Order creation failed');
      }
    } catch (error: any) {
      console.error('❌ COD order error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      toast({
        title: "Order Failed",
        description: error.response?.data?.message || error.message || "Failed to place order. Please try again.",
        variant: "destructive",
      });
      throw error; // Re-throw to be caught by onSubmit
    }
  };

  const onSubmit = async (data: CheckoutForm) => {
    console.log('🚀 Form submitted! Processing order with data:', data);
    console.log('🛒 Cart items:', items);
    console.log('💳 Payment method:', paymentMethod);
    console.log('💰 Total amount:', finalTotal);
    
    setIsProcessing(true);
    
    try {
      if (paymentMethod === 'razorpay') {
        console.log('💳 Processing Razorpay payment...');
        await handleRazorpayPayment(data);
      } else {
        console.log('💵 Processing COD order...');
        await handleCODOrder(data);
      }
    } catch (error: any) {
      console.error('❌ Order submission error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Failed to process order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      console.log('✅ Processing complete, isProcessing set to false');
    }
  };

  // If cart is empty, don't allow checkout
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">Add some items to your cart before checking out.</p>
          <Button onClick={onBack} className="bg-blue-600 hover:bg-blue-700 text-white">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  const handleModalClose = () => {
    setShowOrderConfirmation(false);
    if (confirmedOrderDetails) {
      onOrderComplete(confirmedOrderDetails.orderId);
    }
  };

  return (
    <>
      <OrderConfirmationModal
        isOpen={showOrderConfirmation}
        orderDetails={confirmedOrderDetails}
        onClose={handleModalClose}
        onViewOrders={() => {
          handleModalClose();
          // Navigate to pharmacy profile orders page
          window.location.href = '/pharmacy-profile#orders';
        }}
      />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="flex items-center mb-8">
            <Button variant="ghost" onClick={onBack} className="mr-4">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Cart
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Information */}
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center mb-6">
                  <User className="h-6 w-6 text-blue-600 mr-3" />
                  <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      {...register('firstName', { required: 'First name is required' })}
                      className="mt-1"
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      {...register('lastName', { required: 'Last name is required' })}
                      className="mt-1"
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...register('email', { 
                        required: 'Email is required',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Please enter a valid email'
                        }
                      })}
                      className="mt-1"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      {...register('phone', { required: 'Phone number is required' })}
                      className="mt-1"
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center mb-6">
                  <MapPin className="h-6 w-6 text-blue-600 mr-3" />
                  <h2 className="text-xl font-semibold text-gray-900">Shipping Address</h2>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="address">Street Address *</Label>
                    <Input
                      id="address"
                      {...register('address', { required: 'Address is required' })}
                      className="mt-1"
                    />
                    {errors.address && (
                      <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        {...register('city', { required: 'City is required' })}
                        className="mt-1"
                      />
                      {errors.city && (
                        <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        {...register('state', { required: 'State is required' })}
                        className="mt-1"
                      />
                      {errors.state && (
                        <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="zipCode">ZIP Code *</Label>
                      <Input
                        id="zipCode"
                        {...register('zipCode', { required: 'ZIP code is required' })}
                        className="mt-1"
                      />
                      {errors.zipCode && (
                        <p className="text-red-500 text-sm mt-1">{errors.zipCode.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex items-center mb-6">
                  <CreditCard className="h-6 w-6 text-blue-600 mr-3" />
                  <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
                  <Lock className="h-4 w-4 text-green-500 ml-auto" />
                </div>
                
                <div className="space-y-4">
                  {/* Razorpay Option */}
                  <div 
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === 'razorpay' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-5 h-5 rounded-full border-2 ${
                          paymentMethod === 'razorpay' 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300'
                        } flex items-center justify-center`}>
                          {paymentMethod === 'razorpay' && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Online Payment (Razorpay)</p>
                          <p className="text-sm text-gray-600">Pay using UPI, Cards, Net Banking, Wallets</p>
                        </div>
                      </div>
                      <Smartphone className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>

                  {/* Cash on Delivery Option */}
                  <div 
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === 'cod' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-5 h-5 rounded-full border-2 ${
                          paymentMethod === 'cod' 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300'
                        } flex items-center justify-center`}>
                          {paymentMethod === 'cod' && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Cash on Delivery</p>
                          <p className="text-sm text-gray-600">Pay when you receive the order</p>
                        </div>
                      </div>
                      <CreditCard className="h-6 w-6 text-green-600" />
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <Lock className="h-4 w-4 inline mr-2" />
                      Your payment information is secure and encrypted
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-semibold text-lg"
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Processing Payment...
                  </div>
                ) : (
                  `${paymentMethod === 'razorpay' ? 'Pay Now' : 'Place Order'} - ₹${finalTotal.toFixed(2)}`
                )}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border sticky top-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      💊
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">{shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST (18%)</span>
                  <span className="font-medium">₹{tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-blue-600">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>
              
              {shipping === 0 && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700 font-medium">🎉 Free shipping on orders over ₹500!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default CheckoutPage;
