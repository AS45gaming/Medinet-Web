
import React from 'react';
import { Heart, ShoppingCart, X } from 'lucide-react';
import { Button } from '../../../ui/button';
import { useCartStore } from './cartStore';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({ isOpen, onClose }) => {
  const { watchlist, removeFromWatchlist, addToCart } = useCartStore();

  if (!isOpen) return null;

  const handleAddToCart = (item: any) => {
    console.log('Adding to cart from watchlist:', item.name);
    addToCart(item);
    removeFromWatchlist(item.id);
  };

  const handleRemoveFromWatchlist = (itemId: number) => {
    console.log('Removing from watchlist:', itemId);
    removeFromWatchlist(itemId);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-red-500" />
              <h2 className="text-xl font-bold text-gray-900">Watchlist</h2>
              <span className="bg-red-100 text-red-600 text-sm font-medium px-2 py-1 rounded-full">
                {watchlist.length}
              </span>
            </div>
            <Button variant="ghost" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Watchlist Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {watchlist.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Your watchlist is empty</h3>
                <p className="text-gray-500">Save items you're interested in</p>
              </div>
            ) : (
              <div className="space-y-4">
                {watchlist.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                      💊
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-500">{item.brand}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <p className="text-lg font-bold text-blue-600">${item.price}</p>
                        {item.originalPrice && (
                          <p className="text-sm text-gray-400 line-through">${item.originalPrice}</p>
                        )}
                      </div>
                      <span className="text-xs text-green-600 font-medium">
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    
                    <div className="flex flex-col space-y-2">
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(item)}
                        disabled={!item.inStock}
                        className="bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-300"
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Add to Cart
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveFromWatchlist(item.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {watchlist.length > 0 && (
            <div className="border-t p-6">
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-semibold"
              >
                Continue Shopping
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WatchlistDrawer;
