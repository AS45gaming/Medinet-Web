
import React, { useState } from 'react';
import { Button } from '../../../ui/button';
import { Card } from '../../../ui/card';
import { Slider } from '../../../ui/slider';
import { Checkbox } from '../../../ui/checkbox';
import { Badge } from '../../../ui/badge';
import { 
  Filter, 
  SortAsc, 
  X, 
  Star, 
  DollarSign, 
  Sparkles,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react';

const FilterSort = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0);
  const [sortBy, setSortBy] = useState('popularity');

  const brands = ['Johnson & Johnson', 'Pfizer', 'Bayer', 'GSK', 'Abbott', 'Novartis'];
  const sortOptions = [
    { value: 'popularity', label: 'Popularity', icon: TrendingUp },
    { value: 'price-low', label: 'Price: Low to High', icon: SortAsc },
    { value: 'price-high', label: 'Price: High to Low', icon: SortAsc },
    { value: 'rating', label: 'Highest Rated', icon: Star },
    { value: 'newest', label: 'Newest First', icon: Clock },
    { value: 'featured', label: 'Featured', icon: Award }
  ];

  const activeFiltersCount = selectedBrands.length + (selectedRating > 0 ? 1 : 0) + (priceRange[0] > 0 || priceRange[1] < 500 ? 1 : 0);

  return (
    <section className="bg-gradient-to-r from-gray-50 to-blue-50/30 border-b border-gray-200">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Results Info */}
          <div className="flex items-center space-x-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Healthcare Products</h3>
              <p className="text-gray-600">
                Showing <span className="font-semibold text-blue-600">1,247</span> products
              </p>
            </div>
            
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-700 font-medium">
                {activeFiltersCount} filters applied
              </Badge>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4">
            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-xl px-4 py-3 pr-10 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[200px]"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <SortAsc className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Filter Toggle */}
            <Button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              variant="outline"
              className="border-gray-300 hover:border-blue-500 hover:bg-blue-50 px-6 py-3 rounded-xl font-medium transition-all duration-200"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Expanded Filters */}
        {isFilterOpen && (
          <Card className="mt-6 p-6 bg-white/80 backdrop-blur-sm border border-gray-200 shadow-xl rounded-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Price Range */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold text-gray-900">Price Range</h4>
                </div>
                <div className="space-y-4">
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={500}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>${priceRange[0]}</span>
                    <span>${priceRange[1]}+</span>
                  </div>
                </div>
              </div>

              {/* Brands */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold text-gray-900">Brands</h4>
                </div>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {brands.map((brand) => (
                    <div key={brand} className="flex items-center space-x-3">
                      <Checkbox
                        id={brand}
                        checked={selectedBrands.includes(brand)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedBrands([...selectedBrands, brand]);
                          } else {
                            setSelectedBrands(selectedBrands.filter(b => b !== brand));
                          }
                        }}
                      />
                      <label htmlFor={brand} className="text-sm text-gray-700 cursor-pointer">
                        {brand}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <h4 className="font-semibold text-gray-900">Minimum Rating</h4>
                </div>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setSelectedRating(selectedRating === rating ? 0 : rating)}
                      className={`flex items-center space-x-2 w-full p-2 rounded-lg transition-colors ${
                        selectedRating === rating 
                          ? 'bg-yellow-50 border border-yellow-200' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">& above</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Filters */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Quick Filters</h4>
                <div className="flex flex-wrap gap-2">
                  {['On Sale', 'Free Shipping', 'Prescription Required', 'In Stock', 'New Arrivals'].map((filter) => (
                    <Badge
                      key={filter}
                      variant="outline"
                      className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    >
                      {filter}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Filter Actions */}
            <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200">
              <Button
                variant="ghost"
                onClick={() => {
                  setPriceRange([0, 500]);
                  setSelectedBrands([]);
                  setSelectedRating(0);
                }}
                className="text-gray-600 hover:text-gray-800"
              >
                <X className="h-4 w-4 mr-2" />
                Clear All
              </Button>
              
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setIsFilterOpen(false)}
                  className="px-6"
                >
                  Cancel
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700 px-6">
                  Apply Filters
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Active Filters Display */}
        {(activeFiltersCount > 0 && !isFilterOpen) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedBrands.map((brand) => (
              <Badge key={brand} variant="secondary" className="bg-blue-100 text-blue-700">
                {brand}
                <button
                  onClick={() => setSelectedBrands(selectedBrands.filter(b => b !== brand))}
                  className="ml-2 hover:text-blue-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {selectedRating > 0 && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                {selectedRating}+ stars
                <button
                  onClick={() => setSelectedRating(0)}
                  className="ml-2 hover:text-yellow-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(priceRange[0] > 0 || priceRange[1] < 500) && (
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                ${priceRange[0]} - ${priceRange[1]}
                <button
                  onClick={() => setPriceRange([0, 500])}
                  className="ml-2 hover:text-green-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default FilterSort;
