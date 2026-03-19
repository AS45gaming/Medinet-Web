import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product } from './cartStore';

interface SearchStore {
  searchTerm: string;
  searchResults: Product[];
  isSearching: boolean;
  recentSearches: string[];
  setSearchTerm: (term: string) => void;
  performSearch: (term: string) => void;
  clearSearch: () => void;
  addRecentSearch: (term: string) => void;
}

// Mock product data for search - 50+ pharmacy products
const mockProducts: Product[] = [
  // Pain & Fever Relief
  {
    id: 1,
    name: 'Paracetamol 500mg',
    brand: 'HealthCare Plus',
    price: 12.99,
    originalPrice: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 2,
    name: 'Ibuprofen 200mg',
    brand: 'PainRelief Co.',
    price: 8.75,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 3,
    name: 'Aspirin 75mg',
    brand: 'HeartCare',
    price: 6.49,
    originalPrice: 8.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 4,
    name: 'Naproxen 250mg',
    brand: 'Arthritis Relief',
    price: 18.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Vitamins & Supplements
  {
    id: 5,
    name: 'Vitamin D3 1000 IU',
    brand: 'NutriWell',
    price: 24.50,
    originalPrice: 29.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 6,
    name: 'Vitamin C 1000mg',
    brand: 'ImmuneBoost',
    price: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 7,
    name: 'Multivitamin Complex',
    brand: 'Daily Health',
    price: 32.99,
    originalPrice: 39.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 8,
    name: 'Omega-3 Fish Oil',
    brand: 'Marine Health',
    price: 34.99,
    originalPrice: 42.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 9,
    name: 'Calcium + Vitamin D',
    brand: 'Bone Strength',
    price: 22.75,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 10,
    name: 'Iron Supplement',
    brand: 'Energy Plus',
    price: 18.50,
    originalPrice: 22.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Cold & Cough
  {
    id: 11,
    name: 'Cough Syrup',
    brand: 'ThroatCare',
    price: 15.49,
    originalPrice: 18.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 12,
    name: 'Cold & Flu Tablets',
    brand: 'Symptom Relief',
    price: 12.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 13,
    name: 'Nasal Spray',
    brand: 'Breathe Easy',
    price: 9.99,
    originalPrice: 12.50,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 14,
    name: 'Throat Lozenges',
    brand: 'Soothe Care',
    price: 6.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // First Aid
  {
    id: 15,
    name: 'Antiseptic Cream',
    brand: 'FirstAid Pro',
    price: 6.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 16,
    name: 'Bandages Pack',
    brand: 'Wound Care',
    price: 8.49,
    originalPrice: 10.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 17,
    name: 'Hydrogen Peroxide',
    brand: 'FirstAid Pro',
    price: 4.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 18,
    name: 'Gauze Pads',
    brand: 'Sterile Care',
    price: 7.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Digestive Health
  {
    id: 19,
    name: 'Antacid Tablets',
    brand: 'Stomach Ease',
    price: 11.99,
    originalPrice: 14.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 20,
    name: 'Probiotic Capsules',
    brand: 'Gut Health',
    price: 28.50,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 21,
    name: 'Laxative Syrup',
    brand: 'Digestive Care',
    price: 13.75,
    originalPrice: 16.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Skin Care
  {
    id: 22,
    name: 'Antifungal Cream',
    brand: 'Skin Health',
    price: 14.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 23,
    name: 'Hydrocortisone Cream',
    brand: 'Itch Relief',
    price: 9.49,
    originalPrice: 11.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 24,
    name: 'Acne Treatment Gel',
    brand: 'Clear Skin',
    price: 16.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 25,
    name: 'Moisturizing Lotion',
    brand: 'Derma Care',
    price: 12.99,
    originalPrice: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Allergy & Asthma
  {
    id: 26,
    name: 'Antihistamine Tablets',
    brand: 'Allergy Relief',
    price: 18.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 27,
    name: 'Inhaler',
    brand: 'Breathe Well',
    price: 45.50,
    originalPrice: 52.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 28,
    name: 'Nasal Allergy Spray',
    brand: 'Seasonal Relief',
    price: 22.75,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Diabetes Care
  {
    id: 29,
    name: 'Blood Glucose Meter',
    brand: 'Diabetic Care',
    price: 89.99,
    originalPrice: 109.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 30,
    name: 'Test Strips',
    brand: 'Diabetic Care',
    price: 45.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Baby Care
  {
    id: 31,
    name: 'Baby Cough Syrup',
    brand: 'Kids Care',
    price: 12.99,
    originalPrice: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 32,
    name: 'Teething Gel',
    brand: 'Baby Relief',
    price: 8.49,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 33,
    name: 'Baby Vitamins',
    brand: 'Growth Plus',
    price: 18.75,
    originalPrice: 22.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Women's Health
  {
    id: 34,
    name: 'Pregnancy Test Kit',
    brand: 'Quick Result',
    price: 14.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 35,
    name: 'Folic Acid Tablets',
    brand: 'Women Health',
    price: 12.50,
    originalPrice: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Men's Health
  {
    id: 36,
    name: 'Hair Growth Serum',
    brand: 'Mens Care',
    price: 34.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 37,
    name: 'Multivitamin for Men',
    brand: 'Mens Health',
    price: 29.99,
    originalPrice: 35.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Elderly Care
  {
    id: 38,
    name: 'Joint Pain Cream',
    brand: 'Senior Care',
    price: 19.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 39,
    name: 'Memory Support',
    brand: 'Brain Health',
    price: 42.50,
    originalPrice: 49.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Medical Devices
  {
    id: 40,
    name: 'Digital Thermometer',
    brand: 'AccuRead',
    price: 24.99,
    originalPrice: 29.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 41,
    name: 'Blood Pressure Monitor',
    brand: 'Health Track',
    price: 89.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 42,
    name: 'Pulse Oximeter',
    brand: 'Oxy Check',
    price: 45.75,
    originalPrice: 55.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Personal Care
  {
    id: 43,
    name: 'Hand Sanitizer',
    brand: 'Clean Hands',
    price: 5.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 44,
    name: 'Face Masks Pack',
    brand: 'Protection Plus',
    price: 12.49,
    originalPrice: 15.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 45,
    name: 'Disposable Gloves',
    brand: 'Safe Touch',
    price: 8.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Eye & Ear Care
  {
    id: 46,
    name: 'Eye Drops',
    brand: 'Vision Care',
    price: 9.99,
    originalPrice: 12.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 47,
    name: 'Ear Drops',
    brand: 'Ear Health',
    price: 11.25,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Dental Care
  {
    id: 48,
    name: 'Teeth Whitening Kit',
    brand: 'Bright Smile',
    price: 34.99,
    originalPrice: 42.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 49,
    name: 'Mouth Ulcer Gel',
    brand: 'Oral Relief',
    price: 7.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 50,
    name: 'Dental Pain Relief',
    brand: 'Tooth Care',
    price: 13.50,
    originalPrice: 16.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },

  // Additional Products
  {
    id: 51,
    name: 'Sleep Aid Tablets',
    brand: 'Rest Well',
    price: 16.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 52,
    name: 'Energy Boost Supplement',
    brand: 'Vitality Plus',
    price: 28.75,
    originalPrice: 34.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 53,
    name: 'Weight Management Capsules',
    brand: 'Slim Care',
    price: 45.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 54,
    name: 'Cholesterol Control',
    brand: 'Heart Wellness',
    price: 32.50,
    originalPrice: 39.99,
    image: '/api/placeholder/300/300',
    inStock: true
  },
  {
    id: 55,
    name: 'Blood Sugar Support',
    brand: 'Glucose Balance',
    price: 38.99,
    image: '/api/placeholder/300/300',
    inStock: true
  }
];

export const useSearchStore = create<SearchStore>()(
  persist(
    (set, get) => ({
      searchTerm: '',
      searchResults: [],
      isSearching: false,
      recentSearches: [],
      
      setSearchTerm: (term) => {
        console.log('Setting search term:', term);
        set({ searchTerm: term });
      },
      
      performSearch: (term) => {
        console.log('Performing search for:', term);
        set({ isSearching: true });
        
        // Simulate API call delay
        setTimeout(() => {
          const results = mockProducts.filter(product =>
            product.name.toLowerCase().includes(term.toLowerCase()) ||
            product.brand.toLowerCase().includes(term.toLowerCase())
          );
          
          console.log('Search results:', results.length, 'products found');
          set({ 
            searchResults: results, 
            isSearching: false,
            searchTerm: term
          });
          
          if (term.trim()) {
            get().addRecentSearch(term);
          }
        }, 300);
      },
      
      clearSearch: () => {
        console.log('Clearing search');
        set({ searchTerm: '', searchResults: [] });
      },
      
      addRecentSearch: (term) => {
        const recent = get().recentSearches;
        const filtered = recent.filter(search => search !== term);
        const newRecent = [term, ...filtered].slice(0, 5);
        console.log('Adding recent search:', term, 'New list:', newRecent);
        set({ recentSearches: newRecent });
      }
    }),
    {
      name: 'wellify-search-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);