import React, { useState } from 'react';
import { Star, ShoppingCart, Heart, Eye, Zap, Filter } from 'lucide-react';
import { useCartStore, Product as CartProduct } from './cartStore';

type ProductWithMeta = CartProduct & {
  category: string;
  discount: number;
  rating: number;
  reviews: number;
};

const ProductGrid = () => {
  const [visibleProducts, setVisibleProducts] = useState(12);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const { addToCart, addToWatchlist, removeFromWatchlist, isInWatchlist } = useCartStore();

  const allProducts: ProductWithMeta[] = [
    {
      id: 1,
      name: "Paracetamol 500mg",
      brand: "Crocin",
      price: 25,
      originalPrice: 30,
      discount: 17,
      inStock: true,
      prescription: false,
      category: "pain-relief",
      image: "https://www.biofieldpharma.com/wp-content/uploads/2023/06/BIOFIELD-PYREGEM-TAB-1-scaled.jpg",
      rating: 4.7,
      reviews: 245,
    },
    {
      id: 2,
      name: "Amoxicillin 250mg",
      brand: "Amoxil",
      price: 120,
      originalPrice: 150,
      discount: 20,
      inStock: true,
      prescription: true,
      category: "antibiotic",
      image: "https://5.imimg.com/data5/SELLER/Default/2023/12/370185242/JB/XS/AN/153839255/cipmox-amoxicillin-250mg-capsules.jpg",
      rating: 4.5,
      reviews: 189
    },
    {
      id: 3,
      name: "Aspirin 75mg",
      brand: "Disprin",
      price: 15,
      originalPrice: 20,
      discount: 25,
      inStock: true,
      prescription: false,
      category: "pain-relief",
      image: "https://acreb2b.s3.eu-west-2.amazonaws.com/product-images/main/aspirin-tablets-28x75mg.jpg",
      rating: 4.6,
      reviews: 156
    },
    {
      id: 4,
      name: "Ibuprofen 400mg",
      brand: "Brufen",
      price: 45,
      originalPrice: 55,
      discount: 18,
      inStock: true,
      prescription: false,
      category: "pain-relief",
      image: "https://xalmeds.com/cdn/shop/files/IMG_6896.jpg?v=1698916247",
      rating: 4.8,
      reviews: 312
    },
    {
      id: 5,
      name: "Cetirizine 10mg",
      brand: "Zyrtec",
      price: 35,
      originalPrice: 45,
      discount: 22,
      inStock: true,
      prescription: false,
      category: "allergy",
      image: "https://smarthealer.pk/wp-content/uploads/2024/09/cetirizine-hydrochloride-tablets.webp",
      rating: 4.4,
      reviews: 198
    },
    {
      id: 6,
      name: "Omeprazole 20mg",
      brand: "Prilosec",
      price: 85,
      originalPrice: 100,
      discount: 15,
      inStock: false,
      prescription: true,
      category: "digestive",
      image: "https://www.scabpharmacy.com/wp-content/uploads/2025/01/Omeprazole-20mg-vega-3-scaled.jpg",
      rating: 4.3,
      reviews: 87
    },
    {
      id: 7,
      name: "Metformin 500mg",
      brand: "Glucophage",
      price: 65,
      originalPrice: 75,
      discount: 13,
      inStock: true,
      prescription: true,
      category: "diabetes",
      image: "https://medfy.in/wp-content/uploads/2025/01/DSC02265.jpg",
      rating: 4.5,
      reviews: 134
    },
    {
      id: 8,
      name: "Vitamin D3",
      brand: "Calcirol",
      price: 95,
      originalPrice: 120,
      discount: 21,
      inStock: true,
      prescription: false,
      category: "supplement",
      image: "https://5.imimg.com/data5/SELLER/Default/2022/9/KI/XZ/HZ/123462026/vitamin-d3-chewable-tablet-50000-iu.jpg",
      rating: 4.9,
      reviews: 278
    },
    {
      id: 9,
      name: "Atorvastatin 20mg",
      brand: "Lipitor",
      price: 150,
      originalPrice: 180,
      discount: 17,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://www.scabpharmacy.com/wp-content/uploads/2024/10/Atorvastatin-20mg-Blister-scaled.jpg",
      rating: 4.6,
      reviews: 167
    },
    {
      id: 10,
      name: "Levothyroxine 50mcg",
      brand: "Synthroid",
      price: 88,
      originalPrice: 110,
      discount: 20,
      inStock: true,
      prescription: true,
      category: "thyroid",
      image: "https://medias.watsons.com.ph/publishing/WTCPH-10003234-front-zoom.jpg?version=1734070395",
      rating: 4.7,
      reviews: 203
    },
    {
      id: 11,
      name: "Losartan 50mg",
      brand: "Cozaar",
      price: 75,
      originalPrice: 90,
      discount: 17,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://5.imimg.com/data5/SELLER/Default/2023/10/356301102/CU/DD/II/20669713/losartan-potassium-tablets-50-mg-500x500.jpg",
      rating: 4.5,
      reviews: 145
    },
    {
      id: 12,
      name: "Metoprolol 25mg",
      brand: "Lopressor",
      price: 68,
      originalPrice: 85,
      discount: 20,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://ecommerce.genericartmedicine.com/images/products/product-photo-35128582024155846.jpg",
      rating: 4.4,
      reviews: 129
    },
    {
      id: 13,
      name: "Amlodipine 5mg",
      brand: "Norvasc",
      price: 82,
      originalPrice: 100,
      discount: 18,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://onemg.gumlet.io/l_watermark_346,w_380,h_380/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/276c276ba0c94e0d99376c98295d8024.jpg",
      rating: 4.6,
      reviews: 178
    },
    {
      id: 14,
      name: "Sertraline 50mg",
      brand: "Zoloft",
      price: 95,
      originalPrice: 120,
      discount: 21,
      inStock: true,
      prescription: true,
      category: "mental-health",
      image: "https://5.imimg.com/data5/SELLER/Default/2024/8/446909233/RP/TF/DV/25738186/sertraline-tablets-50-mg.jpg",
      rating: 4.3,
      reviews: 192
    },
    {
      id: 15,
      name: "Pantoprazole 40mg",
      brand: "Protonix",
      price: 105,
      originalPrice: 130,
      discount: 19,
      inStock: true,
      prescription: true,
      category: "digestive",
      image: "https://janaushadhivitran.com/cdn/shop/files/Paphzole-40mg-tab-Prector-life-sciences.jpg?v=1744394939&width=720",
      rating: 4.7,
      reviews: 156
    },
    {
      id: 16,
      name: "Montelukast 10mg",
      brand: "Singulair",
      price: 115,
      originalPrice: 140,
      discount: 18,
      inStock: true,
      prescription: true,
      category: "respiratory",
      image: "https://xalmeds.com/cdn/shop/files/23417EBC-6230-459F-8C93-25E1AA7ADEEF_1445x.png?v=1741068347",
      rating: 4.8,
      reviews: 234
    },
    {
      id: 17,
      name: "Gabapentin 300mg",
      brand: "Neurontin",
      price: 125,
      originalPrice: 150,
      discount: 17,
      inStock: true,
      prescription: true,
      category: "pain-relief",
      image: "https://cmedia.cheapmedicineshop.com/media/iopt/catalog/product/cache/207e23213cf636ccdef205098cf3c8a3/g/a/gabasign_300_mg_capsule1.webp",
      rating: 4.5,
      reviews: 167
    },
    {
      id: 18,
      name: "Hydrochlorothiazide 25mg",
      brand: "Microzide",
      price: 55,
      originalPrice: 70,
      discount: 21,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://www.emedbucket.com/emedpro_img/uploads/product/main/STERIS_PHARMA/1656157443_133303_0.jpg",
      rating: 4.4,
      reviews: 138
    },
    {
      id: 19,
      name: "Azithromycin 500mg",
      brand: "Zithromax",
      price: 140,
      originalPrice: 170,
      discount: 18,
      inStock: true,
      prescription: true,
      category: "antibiotic",
      image: "https://sepik.in/wp-content/uploads/2022/11/AZIDO-500-1.jpg",
      rating: 4.7,
      reviews: 221
    },
    {
      id: 20,
      name: "Dolo 650mg",
      brand: "Dolo",
      price: 28,
      originalPrice: 35,
      discount: 20,
      inStock: true,
      prescription: false,
      category: "pain-relief",
      image: "https://tiimg.tistatic.com/fp/1/007/925/dolo-650-mg-paracetamol-tablet-908.jpg",
      rating: 4.8,
      reviews: 289
    },
    {
      id: 21,
      name: "Ciprofloxacin 500mg",
      brand: "Cipro",
      price: 98,
      originalPrice: 120,
      discount: 18,
      inStock: true,
      prescription: true,
      category: "antibiotic",
      image: "https://fidson.com/wp-content/uploads/2022/09/Ciprofloxacin-500-768x768.png",
      rating: 4.5,
      reviews: 176
    },
    {
      id: 22,
      name: "Vitamin C 1000mg",
      brand: "HealthAid",
      price: 45,
      originalPrice: 60,
      discount: 25,
      inStock: true,
      prescription: false,
      category: "supplement",
      image: "https://5.imimg.com/data5/SELLER/Default/2020/9/BU/YA/IQ/40658102/vitamin-c-tablets-500x500.jpg",
      rating: 4.9,
      reviews: 312
    },
    {
      id: 23,
      name: "Ranitidine 150mg",
      brand: "Zantac",
      price: 52,
      originalPrice: 65,
      discount: 20,
      inStock: true,
      prescription: false,
      category: "digestive",
      image: "https://images.theindependentpharmacy.co.uk/products/medium/1474990862-in%20pharmacy_013_170916.jpg",
      rating: 4.6,
      reviews: 198
    },
    {
      id: 24,
      name: "Prednisone 10mg",
      brand: "Deltasone",
      price: 72,
      originalPrice: 90,
      discount: 20,
      inStock: true,
      prescription: true,
      category: "anti-inflammatory",
      image: "https://genericseva.com/wp-content/uploads/2022/11/Predniheal-10.jpeg",
      rating: 4.4,
      reviews: 164
    },
    {
      id: 25,
      name: "Diclofenac 50mg",
      brand: "Voltaren",
      price: 58,
      originalPrice: 75,
      discount: 23,
      inStock: true,
      prescription: false,
      category: "pain-relief",
      image: "https://www.dawaiwala.com/pharmacy/img/60ae264420879.jpg",
      rating: 4.7,
      reviews: 245
    },
    {
      id: 26,
      name: "Loratadine 10mg",
      brand: "Claritin",
      price: 42,
      originalPrice: 55,
      discount: 24,
      inStock: true,
      prescription: false,
      category: "allergy",
      image: "https://thehealthpharmacy.co.uk/wp-content/uploads/2024/02/20250524_124713.jpg",
      rating: 4.5,
      reviews: 187
    },
    {
      id: 27,
      name: "Multivitamin",
      brand: "Centrum",
      price: 85,
      originalPrice: 110,
      discount: 23,
      inStock: true,
      prescription: false,
      category: "supplement",
      image: "https://gitaayurvedic.com/cdn/shop/files/ayurvedic-multivit-10-capsule-for-boosts-immunity-pack-of-3-296628.jpg?v=1722408380&width=1200",
      rating: 4.8,
      reviews: 356
    },
    {
      id: 28,
      name: "Fluticasone Nasal Spray",
      brand: "Flonase",
      price: 78,
      originalPrice: 95,
      discount: 18,
      inStock: true,
      prescription: false,
      category: "allergy",
      image: "https://www.healthgateprivatelimited.in/wp-content/uploads/2025/03/20250319_121447.jpg",
      rating: 4.6,
      reviews: 203
    },
    {
      id: 29,
      name: "Clopidogrel 75mg",
      brand: "Plavix",
      price: 135,
      originalPrice: 165,
      discount: 18,
      inStock: true,
      prescription: true,
      category: "heart",
      image: "https://ecommerce.genericartmedicine.com/images/products/product-photo-5929522024175209.jpg",
      rating: 4.5,
      reviews: 189
    },
    {
      id: 30,
      name: "Folic Acid 5mg",
      brand: "FolPlus",
      price: 32,
      originalPrice: 40,
      discount: 20,
      inStock: true,
      prescription: false,
      category: "supplement",
      image: "https://www.emedbucket.com/emedpro_img/uploads/product/main/healthglowpharmacy/1633344793_1.jpg",
      rating: 4.7,
      reviews: 234
    }
  ] as ProductWithMeta[];

  const categories = [
    { id: 'all', name: 'All Products', count: allProducts.length },
    { id: 'pain-relief', name: 'Pain Relief', count: allProducts.filter(p => p.category === 'pain-relief').length },
    { id: 'antibiotic', name: 'Antibiotics', count: allProducts.filter(p => p.category === 'antibiotic').length },
    { id: 'supplement', name: 'Supplements', count: allProducts.filter(p => p.category === 'supplement').length },
    { id: 'heart', name: 'Heart Health', count: allProducts.filter(p => p.category === 'heart').length },
    { id: 'digestive', name: 'Digestive', count: allProducts.filter(p => p.category === 'digestive').length },
    { id: 'allergy', name: 'Allergy', count: allProducts.filter(p => p.category === 'allergy').length },
  ];

  const filteredProducts = selectedFilter === 'all'
    ? allProducts
    : allProducts.filter(p => p.category === selectedFilter);

  const displayedProducts = filteredProducts.slice(0, visibleProducts);

  const handleAddToCart = (product: ProductWithMeta) => {
    addToCart(product, 1);
  };

  const handleWatchlistToggle = (product: ProductWithMeta) => {
    if (isInWatchlist(product.id)) {
      removeFromWatchlist(product.id);
    } else {
      addToWatchlist(product);
    }
  };

  const loadMore = () => {
    setVisibleProducts(prev => Math.min(prev + 12, filteredProducts.length));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center bg-gradient-to-r from-blue-50 to-purple-50 rounded-full px-5 py-2 mb-4">
            <Zap className="h-4 w-4 text-blue-600 mr-2" />
            <span className="text-blue-600 font-semibold text-sm">
              Trending Products
            </span>
          </div>

          <h2 className="text-4xl font-bold text-gray-900 mb-3">
            Popular{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Medicines
            </span>
          </h2>

          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our most trusted and recommended healthcare products
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Filter className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Filter by Category</h3>
          </div>

          <div className="flex flex-wrap gap-3">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedFilter(category.id);
                  setVisibleProducts(12);
                }}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${selectedFilter === category.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-400 hover:text-blue-600'
                  }`}
              >
                {category.name} ({category.count})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {displayedProducts.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-white rounded-lg"
            >
              <div className="relative overflow-hidden">
                <div className="aspect-square relative overflow-hidden cursor-pointer">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
                  <button className="rounded-full h-8 w-8 p-0 bg-white hover:bg-gray-100 flex items-center justify-center">
                    <Eye className="h-3 w-3" />
                  </button>

                  <button
                    className={`rounded-full h-8 w-8 p-0 flex items-center justify-center ${isInWatchlist(product.id)
                      ? "bg-red-100 text-red-600"
                      : "bg-white hover:bg-gray-100"
                      }`}
                    onClick={() => handleWatchlistToggle(product)}
                  >
                    <Heart
                      className={`h-3 w-3 ${isInWatchlist(product.id) ? "fill-current" : ""
                        }`}
                    />
                  </button>
                </div>

                <div className="absolute top-3 left-3 space-y-1">
                  {product.discount > 0 && (
                    <div className="bg-red-500 text-white font-medium px-2 py-1 text-xs rounded">
                      -{product.discount}%
                    </div>
                  )}
                  {product.prescription && (
                    <div className="bg-orange-500 text-white font-medium px-2 py-1 text-xs rounded">
                      Rx Required
                    </div>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <div
                    className={`w-2 h-2 rounded-full ${product.inStock ? "bg-green-500" : "bg-red-500"
                      } shadow-md`}
                  ></div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="text-xs font-medium text-blue-600">
                  {product.brand}
                </div>

                <h3 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 h-10">
                  {product.name}
                </h3>

                <div className="flex items-center space-x-1">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${i < Math.floor(product.rating)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                          }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-gray-700">
                    {product.rating}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({product.reviews})
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="text-lg font-bold text-gray-900">
                    ₹{product.price}
                  </div>
                  {product.originalPrice && (
                    <div className="text-sm text-gray-500 line-through">
                      ₹{product.originalPrice}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-medium ${product.inStock ? "text-green-600" : "text-red-600"
                      }`}
                  >
                    {product.inStock ? "In Stock" : "Out of Stock"}
                  </span>

                  {product.inStock && (
                    <span className="text-xs text-gray-500">
                      Fast Delivery
                    </span>
                  )}
                </div>

                <button
                  className={`w-full mt-2 rounded-lg font-semibold transition-all duration-300 text-xs h-9 flex items-center justify-center ${product.inStock
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  disabled={!product.inStock}
                  onClick={() => product.inStock && handleAddToCart(product)}
                >
                  {product.inStock ? (
                    <>
                      <ShoppingCart className="h-3 w-3 mr-1" />
                      Add to Cart
                    </>
                  ) : (
                    "Notify When Available"
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {visibleProducts < filteredProducts.length && (
          <div className="text-center">
            <button
              onClick={loadMore}
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 text-sm inline-flex items-center gap-2"
            >
              Show More Products
              <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs">
                +{Math.min(12, filteredProducts.length - visibleProducts)}
              </span>
            </button>
          </div>
        )}

        {visibleProducts >= filteredProducts.length && filteredProducts.length > 12 && (
          <div className="text-center text-gray-600">
            <p className="text-sm">All {filteredProducts.length} products displayed</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductGrid;