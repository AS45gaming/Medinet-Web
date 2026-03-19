
import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { useSearchStore } from '../pharma/searchstore';
import { useCartStore } from '../pharma/cartStore';

const SearchBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    searchTerm,
    searchResults,
    isSearching,
    recentSearches,
    setSearchTerm,
    performSearch,
    clearSearch
  } = useSearchStore();
  const { addToCart } = useCartStore();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (term: string) => {
    if (term.trim()) {
      performSearch(term);
      setIsOpen(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.length > 2) {
      handleSearch(value);
    } else if (value.length === 0) {
      clearSearch();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      handleSearch(searchTerm);
    }
  };

  const handleRecentSearchClick = (search: string) => {
    setSearchTerm(search);
    handleSearch(search);
  };

  const handleAddToCart = (product: any) => {
    addToCart(product);
    console.log('Added to cart from search:', product.name);
  };

  return (
    <div className="relative w-full max-w-2xl" ref={searchRef}>
      <form onSubmit={handleSubmit} className="relative group">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-focus-within:text-blue-600 transition-colors" />
        <Input
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder="Search medicines, health products, brands..."
          className="pl-12 pr-12 py-3 w-full border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200 text-base"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              clearSearch();
              setIsOpen(false);
            }}
            className="absolute right-12 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <Button 
          type="submit"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-lg transition-all duration-200"
        >
          Search
        </Button>
      </form>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 max-h-96 overflow-y-auto">
          {isSearching ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Searching...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Search Results ({searchResults.length})
              </h3>
              {searchResults.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      💊
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 group-hover:text-blue-600">
                        {product.name}
                      </p>
                      <p className="text-sm text-gray-500">{product.brand}</p>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-semibold text-green-600">${product.price}</p>
                        {product.originalPrice && (
                          <p className="text-xs text-gray-400 line-through">${product.originalPrice}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                    className="bg-blue-600 hover:bg-blue-700 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Add to Cart
                  </Button>
                </div>
              ))}
            </div>
          ) : searchTerm.length > 2 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No products found for "{searchTerm}"</p>
              <p className="text-sm text-gray-400 mt-1">Try searching for different keywords</p>
            </div>
          ) : (
            recentSearches.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Recent Searches
                </h3>
                {recentSearches.map((search, index) => (
                  <div
                    key={index}
                    onClick={() => handleRecentSearchClick(search)}
                    className="flex items-center p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                  >
                    <Clock className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">{search}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
