import React from 'react';
import { CheckCircle2, Package, MapPin, Phone, Mail, Calendar, FileText } from 'lucide-react';
import { Button } from '../../../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../ui/dialog';

interface OrderDetails {
  orderId: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: string;
}

interface OrderConfirmationModalProps {
  isOpen: boolean;
  orderDetails: OrderDetails | null;
  onClose: () => void;
  onViewOrders?: () => void;
}

const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  orderDetails,
  onClose,
  onViewOrders,
}) => {
  if (!orderDetails) return null;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-col items-center text-center mb-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4 animate-bounce">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <DialogTitle className="text-3xl font-bold text-green-600 mb-2">
              Order Confirmed!
            </DialogTitle>
            <DialogDescription className="text-lg text-gray-600">
              Thank you for your order. Your medicines will be delivered soon.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Order ID */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="text-lg font-bold text-gray-900">{orderDetails.orderId}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Payment Method</p>
                <p className="text-lg font-semibold text-gray-900 capitalize">
                  {orderDetails.paymentMethod === 'razorpay' ? 'Online Payment' : 'Cash on Delivery'}
                </p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Package className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Order Items</h3>
            </div>
            <div className="space-y-3">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-xl">💊</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <p className="text-lg font-bold text-gray-900">Total Amount</p>
                <p className="text-2xl font-bold text-blue-600">₹{orderDetails.total.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Delivery Address</h3>
            </div>
            <div className="space-y-2 text-gray-700">
              <p className="font-medium">{orderDetails.customer.name}</p>
              <p>{orderDetails.customer.address}</p>
              <p>{orderDetails.customer.city}, {orderDetails.customer.state} - {orderDetails.customer.zipCode}</p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-gray-500" />
                <p className="text-gray-700">{orderDetails.customer.phone}</p>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-500" />
                <p className="text-gray-700">{orderDetails.customer.email}</p>
              </div>
            </div>
          </div>

          {/* Expected Delivery */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Calendar className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-gray-900">Expected Delivery</p>
                <p className="text-sm text-gray-600">
                  Your order will be delivered within 3-5 business days
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {onViewOrders && (
              <Button
                onClick={onViewOrders}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                View My Orders
              </Button>
            )}
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Continue Shopping
            </Button>
          </div>

          {/* Additional Info */}
          <div className="text-center text-sm text-gray-500 pt-2">
            <p>A confirmation email has been sent to {orderDetails.customer.email}</p>
            <p className="mt-1">You can track your order using the Order ID provided above</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderConfirmationModal;


