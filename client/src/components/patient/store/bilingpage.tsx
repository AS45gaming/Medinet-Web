import React, { useState } from 'react';

const BillingPage = () => {
  const [printConfirmed, setPrintConfirmed] = useState(false);

  // Sample billing data
  const [billingData, setBillingData] = useState({
    customerName: 'John Doe',
    customerEmail: 'john.doe@example.com',
    invoiceNumber: 'INV-2023-001',
    date: new Date().toLocaleDateString(),
    items: [
      { id: 1, description: 'Web Development Service', quantity: 1, price: 1200.00 },
      { id: 2, description: 'Domain Registration', quantity: 1, price: 15.99 },
      { id: 3, description: 'SSL Certificate', quantity: 1, price: 49.99 },
    ],
    taxRate: 0.08,
    paymentMethod: 'Credit Card'
  });

  // Calculate totals
  const subtotal = billingData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * billingData.taxRate;
  const total = subtotal + tax;

  const handlePrint = () => {
    window.print();
    setPrintConfirmed(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white shadow-md rounded-lg overflow-hidden">
        {/* Invoice Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">INVOICE</h1>
              <p className="mt-1">#{billingData.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold">Your Company</p>
              <p className="text-sm">123 Business St.</p>
              <p className="text-sm">City, State 10001</p>
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-2">Bill To:</h2>
            <p className="font-medium">{billingData.customerName}</p>
            <p className="text-gray-600">{billingData.customerEmail}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600"><span className="font-medium">Date:</span> {billingData.date}</p>
            <p className="text-gray-600 mt-2"><span className="font-medium">Payment Method:</span> {billingData.paymentMethod}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="px-6 pb-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {billingData.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{item.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">${item.price.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-end">
            <div className="w-64">
              <div className="flex justify-between py-2">
                <span className="font-medium">Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="font-medium">Tax ({billingData.taxRate * 100}%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-gray-200">
                <span className="font-medium text-lg">Total:</span>
                <span className="font-medium text-lg">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes and Actions */}
        <div className="p-6 bg-white border-t border-gray-200">
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-700">Notes</h3>
            <p className="text-sm text-gray-500 mt-1">Thank you for your business. Payment is due within 30 days.</p>
          </div>
          <div className="flex justify-end space-x-3">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Print Invoice
            </button>
            <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
              Send Email
            </button>
          </div>
        </div>
      </div>

      {/* Print Confirmation Message */}
      {printConfirmed && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md">
            <h3 className="text-lg font-medium mb-4">Print Confirmation</h3>
            <p className="mb-4">Your invoice has been sent to the printer.</p>
            <button 
              onClick={() => setPrintConfirmed(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingPage;