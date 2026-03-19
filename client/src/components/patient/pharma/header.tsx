import React, { useState } from "react";
import { ShoppingCart, User, Menu, Heart, Home } from "lucide-react";
import { Button } from "../../../ui/button";
import SearchBar from "../pharma/searchbar";
import CartDrawer from "../pharma/cartDrawer";
import WatchlistDrawer from "../pharma/watchlistDrawer";
import { useCartStore } from "../pharma/cartStore";
import { Link } from "react-router-dom";

interface HeaderProps {
  onCartCheckout: () => void;
}

type HeaderSection = "top-bar" | "main-header" | "category-nav";

const Header: React.FC<HeaderProps> = ({ onCartCheckout }) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);

  const { getTotalItems, watchlist } = useCartStore();
  const totalItems = getTotalItems();

  const handleCartOpen = () => setIsCartOpen(true);
  const handleWatchlistOpen = () => setIsWatchlistOpen(true);

  const handleCartCheckoutLocal = () => {
    setIsCartOpen(false);
    onCartCheckout();
  };

  // STYLE MAP
  const getSectionStyles = (section: HeaderSection): string => {
    switch (section) {
      case "top-bar":
        return "bg-gradient-to-r from-blue-900 to-blue-800 text-white py-2";
      case "main-header":
        return "container mx-auto px-4 py-4";
      case "category-nav":
        return "border-t border-gray-100 bg-gray-50/50";
      default:
        return "";
    }
  };

  // FIXED: renderSection function
  const renderSection = (section: HeaderSection): JSX.Element | null => {
    switch (section) {
      case "top-bar":
        return (
          <div className={getSectionStyles("top-bar")}>
            <div className="container mx-auto px-4">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-6"></div>
              </div>
            </div>
          </div>
        );

      case "main-header":
        return (
          <div className={getSectionStyles("main-header")}>
            <div className="flex items-center justify-between">
         
              <div className="flex items-center space-x-3">
             
              </div>

              {/* Center: Search */}
              <div className="hidden md:flex flex-1 max-w-2xl mx-8">
                <SearchBar />
              </div>

              {/* Right Actions */}
              <div className="flex items-center space-x-4">
             
                

                {/* Watchlist */}
                <Button
                  variant="ghost"
                  className="relative text-gray-700 hover:text-red-600 hover:bg-red-50 p-3 rounded-lg transition-all duration-200"
                  onClick={handleWatchlistOpen}
                >
                  <Heart className="h-6 w-6" />
                  {watchlist.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                      {watchlist.length}
                    </span>
                  )}
                </Button>

                {/* Cart */}
                <Button
                  variant="ghost"
                  className="relative text-gray-700 hover:text-blue-600 hover:bg-blue-50 p-3 rounded-lg transition-all duration-200"
                  onClick={handleCartOpen}
                >
                  <ShoppingCart className="h-6 w-6" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                      {totalItems}
                    </span>
                  )}
                </Button>

                <Button variant="ghost" className="md:hidden p-2">
                  <Menu className="h-6 w-6" />
                </Button>
              </div>
            </div>

            {/* Mobile Search */}
            <div className="md:hidden mt-4">
              <SearchBar />
            </div>
          </div>
        );

      case "category-nav":
        return (
          <div className={getSectionStyles("category-nav")}>
            <div className="container mx-auto px-4 py-3">{/* category content */}</div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        {renderSection("top-bar")}
        {renderSection("main-header")}
        {renderSection("category-nav")}
      </header>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCartCheckoutLocal}
      />

      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
      />
    </>
  );
};

export default Header;