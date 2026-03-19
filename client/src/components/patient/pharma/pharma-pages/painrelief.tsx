import React, { useState } from 'react';
import { Star, ShoppingCart, Plus, Minus, Heart, Filter, Grid, List, Search, ShieldCheck, Truck, Award, ArrowLeft, Zap, Clock, Users } from 'lucide-react';

// Define TypeScript interfaces
interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  featured: boolean;
  painTypes: string[];
  inStock: boolean;
  fastDelivery: boolean;
  bestseller?: boolean;
  prescription?: boolean;
}

interface FilterOptions {
  category: string;
  painTypes: string[];
  minPrice: number;
  maxPrice: number;
  rating: number;
  inStock: boolean;
}

// Enhanced product data for Pain Relief
const products: Product[] = [
  {
    id: 1,
    name: "Extra Strength Pain Relief Tablets",
    category: "Oral Pain Relief",
    price: 249,
    originalPrice: 299,
    rating: 4.8,
    reviews: 324,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Fast-acting formula for severe headaches, muscle pain, and arthritis discomfort",
    featured: true,
    painTypes: ["Headache", "Muscle Pain", "Arthritis"],
    inStock: true,
    fastDelivery: true,
    bestseller: true
  },
  {
    id: 2,
    name: "Migraine Relief Capsules",
    category: "Headache Relief",
    price: 189,
    rating: 4.5,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Specially formulated for migraine headaches with nausea relief",
    featured: false,
    painTypes: ["Migraine", "Headache"],
    inStock: true,
    fastDelivery: false
  },
  {
    id: 3,
    name: "Back Pain Relief Spray",
    category: "Topical Relief",
    price: 329,
    rating: 4.7,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Cooling spray for instant relief from back pain and muscle stiffness",
    featured: true,
    painTypes: ["Back Pain", "Muscle Stiffness"],
    inStock: true,
    fastDelivery: true
  },
  {
    id: 4,
    name: "Joint Pain Relief Gel",
    category: "Topical Relief",
    price: 275,
    rating: 4.6,
    reviews: 67,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Deep penetrating gel for arthritis and joint pain relief",
    featured: false,
    painTypes: ["Joint Pain", "Arthritis"],
    inStock: false,
    fastDelivery: false
  },
  {
    id: 5,
    name: "Period Pain Relief Tablets",
    category: "Women's Health",
    price: 199,
    originalPrice: 249,
    rating: 4.4,
    reviews: 112,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Targeted relief for menstrual cramps and discomfort",
    featured: false,
    painTypes: ["Menstrual Cramps", "Abdominal Pain"],
    inStock: true,
    fastDelivery: true
  },
  {
    id: 6,
    name: "Prescription Strength Pain Relief",
    category: "Oral Pain Relief",
    price: 499,
    rating: 4.9,
    reviews: 203,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Strong formula for chronic pain and post-surgical recovery",
    featured: true,
    painTypes: ["Chronic Pain", "Post-Surgical", "Severe Pain"],
    inStock: true,
    fastDelivery: false,
    prescription: true
  },
  {
    id: 7,
    name: "Sports Injury Relief Cream",
    category: "Sports Medicine",
    price: 349,
    rating: 4.3,
    reviews: 78,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Professional strength cream for sports injuries and sprains",
    featured: false,
    painTypes: ["Sports Injury", "Sprains", "Bruises"],
    inStock: true,
    fastDelivery: true
  },
  {
    id: 8,
    name: "Natural Pain Relief Oil",
    category: "Ayurvedic",
    price: 425,
    rating: 4.7,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Herbal oil with natural ingredients for pain relief and relaxation",
    featured: false,
    painTypes: ["Muscle Pain", "Joint Pain", "General Pain"],
    inStock: true,
    fastDelivery: false,
    bestseller: true
  }
];

const categories = ["All", "Oral Pain Relief", "Headache Relief", "Topical Relief", "Women's Health", "Sports Medicine", "Ayurvedic", "Chronic Pain"];
const allPainTypes = ["Headache", "Muscle Pain", "Arthritis", "Migraine", "Back Pain", "Muscle Stiffness", "Joint Pain", "Menstrual Cramps", "Abdominal Pain", "Chronic Pain", "Post-Surgical", "Severe Pain", "Sports Injury", "Sprains", "Bruises", "General Pain"];

const PainReliefStore = () => {
  const [filter, setFilter] = useState<FilterOptions>({
    category: "All",
    painTypes: [],
    minPrice: 0,
    maxPrice: 500,
    rating: 0,
    inStock: true
  });

  const [cart, setCart] = useState<Product[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState<number[]>([]);

  const handleGoBack = () => {
    window.history.back();
  };

  // Filter and search products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = filter.category === "All" || product.category === filter.category;
    const priceMatch = product.price >= filter.minPrice && product.price <= filter.maxPrice;
    const ratingMatch = product.rating >= filter.rating;
    const stockMatch = !filter.inStock || product.inStock;
    
    const painTypeMatch = filter.painTypes.length === 0 || 
      product.painTypes.some(painType => filter.painTypes.includes(painType));
    
    return matchesSearch && categoryMatch && priceMatch && ratingMatch && painTypeMatch && stockMatch;
  });

  const addToCart = (product: Product) => {
    setCart([...cart, product]);
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const togglePainTypeFilter = (painType: string) => {
    if (filter.painTypes.includes(painType)) {
      setFilter({...filter, painTypes: filter.painTypes.filter(p => p !== painType)});
    } else {
      setFilter({...filter, painTypes: [...filter.painTypes, painType]});
    }
  };

  const toggleWishlist = (id: number) => {
    setWishlist(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const cartTotal = cart.reduce((total, item) => total + item.price, 0);
  const cartCount = cart.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* Modern Header */}
      <header className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              {/* Back Button */}
              <button 
                onClick={handleGoBack}
                className="flex items-center text-gray-600 hover:text-orange-600 transition-colors p-2 hover:bg-gray-50 rounded-xl"
                title="Go Back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              
              <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-xl">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Pain Relief Store
                </h1>
                <p className="text-sm text-gray-500">Relief That Works, Fast</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search pain relief products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent w-64"
                />
              </div>
              
              {/* Cart Button */}
              <div className="relative">
                <button 
                  className="flex items-center bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-700 transition-all transform hover:scale-105 shadow-lg"
                  onClick={() => setShowCart(!showCart)}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Cart
                  {cartCount > 0 && (
                    <span className="ml-2 bg-white text-orange-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      {cartCount}
                    </span>
                  )}
                </button>
                
                {/* Enhanced Cart Dropdown */}
                {showCart && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl z-20 border border-gray-100">
                    <div className="p-6">
                      <h3 className="font-bold text-xl mb-4 text-gray-800">Shopping Cart</h3>
                      {cart.length === 0 ? (
                        <div className="text-center py-8">
                          <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">Your cart is empty</p>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-4 max-h-64 overflow-y-auto">
                            {cart.map(item => (
                              <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{item.name}</h4>
                                  <p className="text-orange-600 font-bold">₹{item.price.toFixed(2)}</p>
                                </div>
                                <button 
                                  onClick={() => removeFromCart(item.id)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="border-t mt-6 pt-4">
                            <div className="flex justify-between items-center mb-4">
                              <span className="font-bold text-lg">Total:</span>
                              <span className="font-bold text-xl text-orange-600">₹{cartTotal.toFixed(2)}</span>
                            </div>
                            <button className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-700 transition-all transform hover:scale-105 shadow-lg">
                              Proceed to Checkout
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Modern Design */}
      <section className="relative bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white py-20 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white opacity-10 rounded-full animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-white opacity-10 rounded-full animate-pulse delay-500"></div>
          <div className="absolute top-20 right-1/4 w-20 h-20 bg-white opacity-5 rounded-full animate-pulse delay-700"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-6 py-2 mb-6">
              <Users className="h-5 w-5 mr-2" />
              <span className="font-medium">Trusted by 85,000+ Customers</span>
            </div>
            
            <h2 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Fast Pain Relief
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Lasting Comfort
              </span>
            </h2>
            
            <p className="text-xl lg:text-2xl mb-8 opacity-90 leading-relaxed">
              Effective pain relief solutions for headaches, muscle pain, arthritis and more
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="bg-white text-orange-600 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all transform hover:scale-105 shadow-xl flex items-center">
                <Zap className="mr-2 h-5 w-5" />
                Shop Pain Relief
              </button>
              <div className="flex items-center space-x-6 text-white opacity-90">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  <span>Fast-Acting</span>
                </div>
                <div className="flex items-center">
                  <ShieldCheck className="h-5 w-5 mr-2" />
                  <span>Doctor Recommended</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Enhanced Filters Sidebar */}
          <aside className="w-full lg:w-1/4">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <Filter className="h-5 w-5 mr-2 text-orange-500" />
                  Filters
                </h3>
                <button 
                  className="text-orange-500 text-sm hover:text-orange-600 font-medium"
                  onClick={() => setFilter({
                    category: "All",
                    painTypes: [],
                    minPrice: 0,
                    maxPrice: 500,
                    rating: 0,
                    inStock: true
                  })}
                >
                  Reset
                </button>
              </div>
              
              {/* Mobile Search */}
              <div className="mb-6 md:hidden">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search pain relief products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                  <div className="space-y-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all text-sm ${
                          filter.category === category 
                            ? 'bg-orange-500 text-white shadow-md' 
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                        onClick={() => setFilter({...filter, category})}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Pain Types Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Pain Types ({filter.painTypes.length} selected)
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto bg-gray-50 rounded-lg p-3">
                    {allPainTypes.map(painType => (
                      <label key={painType} className="flex items-center cursor-pointer hover:bg-white rounded px-2 py-1 transition-colors">
                        <input
                          type="checkbox"
                          checked={filter.painTypes.includes(painType)}
                          onChange={() => togglePainTypeFilter(painType)}
                          className="h-4 w-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500"
                        />
                        <span className="ml-3 text-sm text-gray-700 flex-1">{painType}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Price Range: ₹{filter.minPrice} - ₹{filter.maxPrice}
                  </label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 w-8">Min</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="500" 
                        step="25"
                        value={filter.minPrice}
                        onChange={(e) => setFilter({...filter, minPrice: parseInt(e.target.value)})}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 w-8">Max</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="500" 
                        step="25"
                        value={filter.maxPrice}
                        onChange={(e) => setFilter({...filter, maxPrice: parseInt(e.target.value)})}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Minimum Rating</label>
                  <div className="space-y-2">
                    {[0, 4, 4.5].map(rating => (
                      <button
                        key={rating}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center ${
                          filter.rating === rating 
                            ? 'bg-orange-500 text-white shadow-md' 
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                        onClick={() => setFilter({...filter, rating})}
                      >
                        <div className="flex items-center">
                          {rating === 0 ? "Any Rating" : (
                            <>
                              {Array.from({length: Math.floor(rating)}).map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-current" />
                              ))}
                              {rating % 1 !== 0 && <Star className="h-4 w-4 fill-current opacity-50" />}
                              <span className="ml-2">{rating}+ Stars</span>
                            </>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Stock Filter */}
                <div>
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={filter.inStock}
                      onChange={(e) => setFilter({...filter, inStock: e.target.checked})}
                      className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-700">In Stock Only</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="w-full lg:w-3/4">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Pain Relief Products</h2>
                <p className="text-gray-600">
                  <span className="font-semibold text-orange-600">{filteredProducts.length}</span> products found
                  {searchQuery && <span className="ml-2">for "{searchQuery}"</span>}
                  {filter.painTypes.length > 0 && (
                    <span className="ml-2">
                      for <span className="font-medium">{filter.painTypes.join(', ')}</span>
                    </span>
                  )}
                </p>
              </div>
              
              <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                <div className="flex bg-gray-100 rounded-xl p-1">
                  <button
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-md' : 'hover:bg-gray-200'}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-md' : 'hover:bg-gray-200'}`}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            
            {/* Products Grid/List */}
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" 
              : "space-y-4"
            }>
              {filteredProducts.map(product => (
                <div key={product.id} className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group ${
                  viewMode === 'list' ? 'flex items-center p-4' : ''
                }`}>
                  <div className={`relative ${viewMode === 'list' ? 'w-24 h-24 flex-shrink-0' : ''}`}>
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className={`object-cover ${viewMode === 'list' ? 'w-full h-full rounded-xl' : 'w-full h-56'}`}
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col space-y-2">
                      {product.bestseller && (
                        <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
                          BESTSELLER
                        </span>
                      )}
                      {product.featured && (
                        <span className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
                          FEATURED
                        </span>
                      )}
                      {product.prescription && (
                        <span className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
                          RX STRENGTH
                        </span>
                      )}
                      {!product.inStock && (
                        <span className="bg-gray-500 text-white text-xs px-3 py-1 rounded-full font-bold">
                          OUT OF STOCK
                        </span>
                      )}
                    </div>
                    
                    {/* Wishlist Button */}
                    <button 
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-3 right-3 bg-white bg-opacity-90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:scale-110 transition-transform"
                    >
                      <Heart className={`h-4 w-4 ${wishlist.includes(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                    </button>
                    
                    {/* Fast Delivery Badge */}
                    {product.fastDelivery && (
                      <div className="absolute bottom-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-lg flex items-center">
                        <Truck className="h-3 w-3 mr-1" />
                        Fast Delivery
                      </div>
                    )}
                  </div>
                  
                  <div className={`p-6 ${viewMode === 'list' ? 'flex-1 ml-4' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-gray-800 group-hover:text-orange-600 transition-colors">
                        {product.name}
                      </h3>
                      <div className="flex items-center bg-orange-50 px-2 py-1 rounded-lg">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-semibold ml-1">{product.rating}</span>
                        <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {product.description}
                    </p>
                    
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {product.painTypes.map(painType => (
                          <span key={painType} className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">
                            {painType}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xl text-orange-600">
                          ₹{product.price.toFixed(2)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-500 line-through">
                            ₹{product.originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                      
                      <button 
                        className={`flex items-center px-4 py-2 rounded-xl font-semibold transition-all ${
                          product.inStock 
                            ? 'bg-orange-500 text-white hover:bg-orange-600 hover:scale-105' 
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        onClick={() => product.inStock && addToCart(product)}
                        disabled={!product.inStock}
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
                <button 
                  className="bg-orange-500 text-white px-6 py-2 rounded-xl font-semibold hover:bg-orange-600"
                  onClick={() => {
                    setFilter({
                      category: "All",
                      painTypes: [],
                      minPrice: 0,
                      maxPrice: 500,
                      rating: 0,
                      inStock: true
                    });
                    setSearchQuery('');
                  }}
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Trust Badges Section */}
      <section className="bg-white py-12 border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-orange-50 rounded-2xl">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Clinically Proven</h3>
              <p className="text-gray-600">All our pain relief products are clinically tested and proven effective</p>
            </div>
            
            <div className="text-center p-6 bg-orange-50 rounded-2xl">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Fast Delivery</h3>
              <p className="text-gray-600">Get your pain relief quickly with our expedited shipping options</p>
            </div>
            
            <div className="text-center p-6 bg-orange-50 rounded-2xl">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Expert Recommended</h3>
              <p className="text-gray-600">Our products are recommended by healthcare professionals</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PainReliefStore;