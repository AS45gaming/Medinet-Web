import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import Header from '../pharma/header';
import HeroSection from '../pharma/heroSection';
import FeaturesBar from '../pharma/featuresBar';
import ShopByCategory from '../pharma/shopbyCategory';
import FilterSort from '../pharma/filterSort';
import ProductGrid from '../pharma/productGrid';
import SpecialOffers from '../pharma/specialOffer';
import WhyChooseUs from '../pharma/whychooseus';
import Footer from '../../patient/pages/Footer.tsx';
import CartDrawer from './cartDrawer';
import CheckoutPage from './checkOutpage';
import { useCartStore } from './cartStore';
import Navbar from '../Navbar.tsx';
import { useLanguage } from '../store/LanguageContext.tsx';

const Pharmacy = () => {
  const navigate = useNavigate();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const { t } = useLanguage();

  // Track browser online/offline status so we can show an offline page
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handler for checkout
  const handleCheckout = () => {
    setIsCartOpen(false);
    setShowCheckout(true);
  };

  // Handler for order complete
  const handleOrderComplete = (orderId: string) => {
    setShowCheckout(false);
    // Optionally show a success message or redirect
    console.log('Order completed with ID:', orderId);
  };

  // Handler for going back from checkout
  const handleCheckoutBack = () => {
    setShowCheckout(false);
    setIsCartOpen(true);
  };

  const handleRetryConnection = () => {
    if (navigator.onLine) {
      setIsOffline(false);
    } else {
      setIsOffline(true);
    }
  };

  // Show offline error page if network is unavailable
  if (isOffline) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8 max-w-lg w-full text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <WifiOff className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">
              {t("common", "offlineTitle")}
            </h1>
          </div>
          <p className="text-gray-600">
            {t("common", "offlineMessage")}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleRetryConnection}
              className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              {t("common", "retryConnection")}
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              {t("common", "goBack")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white mt-20">
      <Navbar />
      
      {!showCheckout ? (
        <>
          <Header onCartCheckout={() => setIsCartOpen(true)} />
          <HeroSection />
          <FeaturesBar />
          <ShopByCategory />
          <FilterSort />
          <ProductGrid />
          <SpecialOffers />
          <WhyChooseUs />
          <Footer />
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            onCheckout={handleCheckout}
          />
        </>
      ) : (
        <CheckoutPage
          onBack={handleCheckoutBack}
          onOrderComplete={handleOrderComplete}
        />
      )}
    </div>
  );
};

export default Pharmacy;