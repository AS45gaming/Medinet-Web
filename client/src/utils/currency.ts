// Currency formatting utility for Indian Rupees

export const formatINR = (amount: number): string => {
  return `₹${amount.toFixed(2)}`;
};

export const formatINRWithCommas = (amount: number): string => {
  // Indian number formatting (lakhs and crores)
  const formatted = amount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  });
  return formatted;
};

export const parseINR = (amountString: string): number => {
  // Remove ₹ symbol and commas, then parse
  const cleaned = amountString.replace(/[₹,]/g, '');
  return parseFloat(cleaned);
};

export const convertToINR = (amount: number, fromCurrency: string = 'USD'): number => {
  // Conversion rates (you can update these or fetch from an API)
  const rates: { [key: string]: number } = {
    USD: 83.0,  // 1 USD = 83 INR (approximate)
    EUR: 90.0,  // 1 EUR = 90 INR (approximate)
    GBP: 105.0, // 1 GBP = 105 INR (approximate)
  };

  if (fromCurrency === 'INR') return amount;
  
  const rate = rates[fromCurrency] || 1;
  return amount * rate;
};

export const calculateGST = (amount: number, gstRate: number = 18): number => {
  // Calculate GST (Goods and Services Tax) for India
  return (amount * gstRate) / 100;
};

export const calculateShipping = (amount: number, freeShippingThreshold: number = 500): number => {
  // Free shipping over threshold, otherwise ₹40
  return amount >= freeShippingThreshold ? 0 : 40;
};


