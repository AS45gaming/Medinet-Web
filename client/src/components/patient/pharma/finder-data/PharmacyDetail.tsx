// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import { 
//   MapPin, 
//   Search, 
//   Activity, 
//   Navigation, 
//   RefreshCw, 
//   ArrowLeft, 
//   Truck, 
//   Clock, 
//   Star, 
//   CheckCircle, 
//   X, 
//   Phone, 
//   Store, 
//   ShoppingCart, 
//   Upload,
//   Home,
//   User
// } from "lucide-react";
// import { Button } from "../../../ui/button";
// import { Input } from "../../../ui/input";
// import { Badge } from "../../../ui/badge";
// import { Card, CardContent } from "../../../ui/card";
// import { useNavigate, useParams } from "react-router-dom";
// import { Textarea } from "../../../ui/textarea";
// import { Label } from "../../../ui/label";

// // Types
// interface Location {
//   lat: number;
//   lng: number;
// }

// interface Medicine {
//   id: string;
//   name: string;
//   genericName: string;
//   manufacturer: string;
//   form: string;
//   strength: string;
//   price: number;
//   inStock: boolean;
//   stockCount: number;
// }

// interface Pharmacy {
//   id: string;
//   name: string;
//   address: string;
//   location: Location;
//   phone: string;
//   rating: number;
//   reviewCount: number;
//   openingHours: string;
//   weeklySchedule: {
//     monday: string;
//     tuesday: string;
//     wednesday: string;
//     thursday: string;
//     friday: string;
//     saturday: string;
//     sunday: string;
//   };
//   deliveryAvailable: boolean;
//   distance?: number;
//   medicines: Medicine[];
// }

// interface CartItem {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   pharmacyId: string;
// }

// interface Cart {
//   pharmacyId: string | null;
//   items: CartItem[];
// }

// interface PatientInfo {
//   name: string;
//   age: string;
//   contactNumber: string;
//   deliveryAddress: string;
//   specialInstructions: string;
// }

// // Custom Hook: useUserLocation
// const useUserLocation = () => {
//   const [userLocation, setUserLocation] = useState<Location | null>(null);
//   const [locationName, setLocationName] = useState<string>("");
//   const [isLocating, setIsLocating] = useState<boolean>(false);
//   const [locationError, setLocationError] = useState<string | null>(null);

//   const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
//     const R = 6371;
//     const dLat = (lat2 - lat1) * Math.PI / 180;
//     const dLon = (lon2 - lon1) * Math.PI / 180;
//     const a = 
//       Math.sin(dLat/2) * Math.sin(dLat/2) +
//       Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
//       Math.sin(dLon/2) * Math.sin(dLon/2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
//     return R * c;
//   };

//   const fetchLocation = useCallback(async (): Promise<void> => {
//     setIsLocating(true);
//     setLocationError(null);

//     try {
//       if (navigator.geolocation) {
//         navigator.geolocation.getCurrentPosition(
//           (position: GeolocationPosition) => {
//             const { latitude, longitude } = position.coords;
//             setUserLocation({ lat: latitude, lng: longitude });
//             setLocationName("Your Current Location");
//             setIsLocating(false);
//           },
//           (error: GeolocationPositionError) => {
//             console.error("Geolocation error:", error);
//             throw new Error("Location access denied");
//           }
//         );
//       } else {
//         throw new Error("Geolocation not supported");
//       }
//     } catch (error: any) {
//       console.error("Error getting location:", error);
//       setLocationError("Using default location");
//       const defaultLocation: Location = { lat: 15.5057, lng: 80.0499 };
//       setUserLocation(defaultLocation);
//       setLocationName("QIS College, Ongole, Andhra Pradesh");
//       setIsLocating(false);
//     }
//   }, []);

//   return {
//     userLocation,
//     locationName,
//     isLocating,
//     locationError,
//     fetchLocation,
//     calculateDistance
//   };
// };

// // Custom Hook: useNearbyPharmacies
// const useNearbyPharmacies = (userLocation: Location | null, calculateDistance: (lat1: number, lon1: number, lat2: number, lon2: number) => number) => {
//   const [nearbyPharmacies, setNearbyPharmacies] = useState<Pharmacy[]>([]);
//   const [isLoadingPharmacies, setIsLoadingPharmacies] = useState<boolean>(false);

//   const allPharmacies = useMemo((): Pharmacy[] => [
//     {
//       id: "1",
//       name: "Apollo Pharmacy - Ongole",
//       address: "Jana Priya Complex, Collector Office Road, Ongole",
//       location: { lat: 15.5050, lng: 80.0505 },
//       phone: "+91-8592-223344",
//       rating: 4.5,
//       reviewCount: 234,
//       openingHours: "8:00 AM - 10:00 PM",
//       weeklySchedule: {
//         monday: "8:00 AM - 10:00 PM",
//         tuesday: "8:00 AM - 10:00 PM",
//         wednesday: "8:00 AM - 10:00 PM",
//         thursday: "8:00 AM - 10:00 PM",
//         friday: "8:00 AM - 10:00 PM",
//         saturday: "8:00 AM - 10:00 PM",
//         sunday: "9:00 AM - 9:00 PM"
//       },
//       deliveryAvailable: true,
//       medicines: [
//         {
//           id: "med1",
//           name: "Paracetamol",
//           genericName: "Acetaminophen",
//           manufacturer: "Cipla",
//           form: "Tablet",
//           strength: "500mg",
//           price: 25.50,
//           inStock: true,
//           stockCount: 150
//         },
//         {
//           id: "med2",
//           name: "Amoxicillin",
//           genericName: "Amoxicillin Trihydrate",
//           manufacturer: "Sun Pharma",
//           form: "Capsule",
//           strength: "250mg",
//           price: 89.75,
//           inStock: true,
//           stockCount: 45
//         },
//         {
//           id: "med3",
//           name: "Vitamin C",
//           genericName: "Ascorbic Acid",
//           manufacturer: "Himalaya",
//           form: "Tablet",
//           strength: "500mg",
//           price: 120.00,
//           inStock: true,
//           stockCount: 89
//         }
//       ]
//     },
//     {
//       id: "2",
//       name: "MedPlus Pharmacy - Ongole",
//       address: "GT Road, Near Bus Stand, Ongole",
//       location: { lat: 15.5070, lng: 80.0480 },
//       phone: "+91-8592-334455",
//       rating: 4.2,
//       reviewCount: 189,
//       openingHours: "9:00 AM - 9:00 PM",
//       weeklySchedule: {
//         monday: "9:00 AM - 9:00 PM",
//         tuesday: "9:00 AM - 9:00 PM",
//         wednesday: "9:00 AM - 9:00 PM",
//         thursday: "9:00 AM - 9:00 PM",
//         friday: "9:00 AM - 9:00 PM",
//         saturday: "9:00 AM - 9:00 PM",
//         sunday: "10:00 AM - 8:00 PM"
//       },
//       deliveryAvailable: true,
//       medicines: [
//         {
//           id: "med1",
//           name: "Paracetamol",
//           genericName: "Acetaminophen",
//           manufacturer: "Dr. Reddy's",
//           form: "Tablet",
//           strength: "500mg",
//           price: 23.00,
//           inStock: true,
//           stockCount: 89
//         },
//         {
//           id: "med4",
//           name: "Ibuprofen",
//           genericName: "Ibuprofen",
//           manufacturer: "Mankind Pharma",
//           form: "Tablet",
//           strength: "400mg",
//           price: 45.25,
//           inStock: true,
//           stockCount: 34
//         }
//       ]
//     }
//   ], []);

//   const findNearbyPharmacies = useCallback(async (): Promise<void> => {
//     if (!userLocation) return;

//     setIsLoadingPharmacies(true);
    
//     setTimeout(() => {
//       const pharmaciesWithDistance: Pharmacy[] = allPharmacies.map(pharmacy => {
//         const distance = calculateDistance(
//           userLocation.lat,
//           userLocation.lng,
//           pharmacy.location.lat,
//           pharmacy.location.lng
//         );
//         return {
//           ...pharmacy,
//           distance: Number(distance.toFixed(2))
//         };
//       });

//       const nearby: Pharmacy[] = pharmaciesWithDistance.filter(pharmacy => (pharmacy.distance || 0) <= 5);
//       nearby.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      
//       setNearbyPharmacies(nearby);
//       setIsLoadingPharmacies(false);
//     }, 1000);
//   }, [userLocation, allPharmacies, calculateDistance]);

//   return {
//     nearbyPharmacies,
//     isLoadingPharmacies,
//     findNearbyPharmacies
//   };
// };

// // Custom Hook: useCart
// const useCart = () => {
//   const [cart, setCart] = useState<Cart>({ pharmacyId: null, items: [] });

//   const addToCart = (medicine: Medicine, pharmacyId: string): void => {
//     setCart(prev => {
//       if (prev.pharmacyId && prev.pharmacyId !== pharmacyId) {
//         return {
//           pharmacyId,
//           items: [{ id: medicine.id, name: medicine.name, price: medicine.price, quantity: 1, pharmacyId }]
//         };
//       }

//       const existingItem = prev.items.find(item => item.id === medicine.id);
//       if (existingItem) {
//         return {
//           ...prev,
//           pharmacyId,
//           items: prev.items.map(item =>
//             item.id === medicine.id
//               ? { ...item, quantity: item.quantity + 1 }
//               : item
//           )
//         };
//       }

//       return {
//         pharmacyId,
//         items: [...prev.items, { id: medicine.id, name: medicine.name, price: medicine.price, quantity: 1, pharmacyId }]
//       };
//     });
//   };

//   const removeFromCart = (medicineId: string): void => {
//     setCart(prev => ({
//       ...prev,
//       items: prev.items.filter(item => item.id !== medicineId)
//     }));
//   };

//   const updateQuantity = (medicineId: string, quantity: number): void => {
//     if (quantity <= 0) {
//       removeFromCart(medicineId);
//       return;
//     }

//     setCart(prev => ({
//       ...prev,
//       items: prev.items.map(item =>
//         item.id === medicineId ? { ...item, quantity } : item
//       )
//     }));
//   };

//   const clearCart = (): void => {
//     setCart({ pharmacyId: null, items: [] });
//   };

//   const totalItems: number = cart.items.reduce((sum, item) => sum + item.quantity, 0);
//   const subtotal: number = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

//   return {
//     cart,
//     addToCart,
//     removeFromCart,
//     updateQuantity,
//     clearCart,
//     totalItems,
//     subtotal
//   };
// };

// // Search Box Component
// interface SearchBoxProps {
//   placeholder?: string;
//   onSearch: (query: string) => void;
//   value: string;
//   onChange: (value: string) => void;
// }

// const SearchBox: React.FC<SearchBoxProps> = ({ 
//   placeholder = "Search medicines...", 
//   onSearch,
//   value,
//   onChange
// }) => {
//   const handleSubmit = (e: React.FormEvent): void => {
//     e.preventDefault();
//     onSearch(value);
//   };

//   return (
//     <form onSubmit={handleSubmit} className="w-full max-w-2xl mb-6">
//       <div className="relative">
//         <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
//         <Input
//           type="text"
//           placeholder={placeholder}
//           value={value}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
//           className="pl-10 pr-20 py-6 text-base border-2 border-border focus:border-primary transition-colors w-full"
//         />
//         <Button 
//           type="submit" 
//           className="absolute right-2 top-1/2 transform -translate-y-1/2"
//         >
//           <Search className="h-4 w-4 mr-2" />
//           Search
//         </Button>
//       </div>
//     </form>
//   );
// };

// // Prescription Upload Box Component
// interface PrescriptionUploadBoxProps {
//   pharmacyId?: string;
// }

// const PrescriptionUploadBox: React.FC<PrescriptionUploadBoxProps> = ({ pharmacyId }) => {
//   const navigate = useNavigate();
//   const [deliveryOption, setDeliveryOption] = useState<'home' | 'pickup'>('home');
//   const [patientInfo, setPatientInfo] = useState<PatientInfo>({
//     name: '',
//     age: '',
//     contactNumber: '',
//     deliveryAddress: '',
//     specialInstructions: ''
//   });
//   const [showSuccess, setShowSuccess] = useState<boolean>(false);

//   const handlePatientInfoChange = (field: keyof PatientInfo, value: string): void => {
//     setPatientInfo(prev => ({
//       ...prev,
//       [field]: value
//     }));
//   };

//   const handleSubmitPrescription = (): void => {
//     if (!patientInfo.name || !patientInfo.contactNumber || 
//         (deliveryOption === 'home' && !patientInfo.deliveryAddress)) {
//       alert('Please fill in all required fields');
//       return;
//     }

//     setShowSuccess(true);
//     setTimeout(() => {
//       setShowSuccess(false);
//       navigate('/pharmacy-new');
//     }, 5000);
//   };

//   return (
//     <>
//       <Card className="mb-6">
//         <CardContent className="p-6">
//           <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
//             <Upload className="h-5 w-5" />
//             Upload Prescription
//           </h3>
          
//           {/* Upload Section */}
//           <div className="space-y-4 mb-6">
//             <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
//               <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
//               <p className="text-sm text-gray-600 mb-4">
//                 Upload clear photos or PDF of your prescription
//               </p>
//               <Button variant="outline" className="mt-2">
//                 Choose Files
//               </Button>
//             </div>
//           </div>

//           {/* Delivery Options */}
//           <div className="mb-6">
//             <h4 className="font-semibold mb-3">Choose Delivery Option</h4>
//             <div className="grid grid-cols-2 gap-4">
//               <div
//                 className={`border-2 rounded-lg p-4 cursor-pointer text-center ${
//                   deliveryOption === 'home' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
//                 }`}
//                 onClick={() => setDeliveryOption('home')}
//               >
//                 <Home className="h-8 w-8 mx-auto mb-2 text-blue-600" />
//                 <span className="font-medium">Home Delivery</span>
//               </div>
//               <div
//                 className={`border-2 rounded-lg p-4 cursor-pointer text-center ${
//                   deliveryOption === 'pickup' ? 'border-green-500 bg-green-50' : 'border-gray-200'
//                 }`}
//                 onClick={() => setDeliveryOption('pickup')}
//               >
//                 <Store className="h-8 w-8 mx-auto mb-2 text-green-600" />
//                 <span className="font-medium">Store Pickup</span>
//               </div>
//             </div>
//           </div>

//           {/* Patient Information */}
//           <div className="space-y-4">
//             <h4 className="font-semibold mb-3 flex items-center gap-2">
//               <User className="h-5 w-5" />
//               Patient Information
//             </h4>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <Label htmlFor="name" className="text-sm font-medium">Patient Name *</Label>
//                 <Input
//                   id="name"
//                   value={patientInfo.name}
//                   onChange={(e) => handlePatientInfoChange('name', e.target.value)}
//                   placeholder="Enter full name"
//                   className="mt-1"
//                 />
//               </div>
//               <div>
//                 <Label htmlFor="age" className="text-sm font-medium">Age</Label>
//                 <Input
//                   id="age"
//                   type="number"
//                   value={patientInfo.age}
//                   onChange={(e) => handlePatientInfoChange('age', e.target.value)}
//                   placeholder="Enter age"
//                   className="mt-1"
//                 />
//               </div>
//               <div className="md:col-span-2">
//                 <Label htmlFor="contact" className="text-sm font-medium">Contact Number *</Label>
//                 <Input
//                   id="contact"
//                   value={patientInfo.contactNumber}
//                   onChange={(e) => handlePatientInfoChange('contactNumber', e.target.value)}
//                   placeholder="Enter contact number"
//                   className="mt-1"
//                 />
//               </div>
//               {deliveryOption === 'home' && (
//                 <div className="md:col-span-2">
//                   <Label htmlFor="address" className="text-sm font-medium">Delivery Address *</Label>
//                   <Textarea
//                     id="address"
//                     value={patientInfo.deliveryAddress}
//                     onChange={(e) => handlePatientInfoChange('deliveryAddress', e.target.value)}
//                     placeholder="Enter complete delivery address"
//                     className="mt-1"
//                     rows={3}
//                   />
//                 </div>
//               )}
//               <div className="md:col-span-2">
//                 <Label htmlFor="instructions" className="text-sm font-medium">Special Instructions</Label>
//                 <Textarea
//                   id="instructions"
//                   value={patientInfo.specialInstructions}
//                   onChange={(e) => handlePatientInfoChange('specialInstructions', e.target.value)}
//                   placeholder="Any special instructions or allergies"
//                   className="mt-1"
//                   rows={3}
//                 />
//               </div>
//             </div>
//           </div>

//           <Button 
//             className="w-full mt-6" 
//             onClick={handleSubmitPrescription}
//           >
//             Submit Prescription
//           </Button>
//         </CardContent>
//       </Card>

//       {/* Success Popup */}
//       {showSuccess && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//           <Card className="p-6 max-w-sm">
//             <CardContent className="text-center">
//               <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
//               <h3 className="text-lg font-semibold mb-2">Prescription Submitted Successfully!</h3>
//               <p className="text-gray-600 mb-4">
//                 Your prescription has been submitted. Redirecting in 5 seconds...
//               </p>
//             </CardContent>
//           </Card>
//         </div>
//       )}
//     </>
//   );
// };

// // Cart Components
// interface CartFloatButtonProps {
//   count: number;
//   onClick: () => void;
// }

// const CartFloatButton: React.FC<CartFloatButtonProps> = ({ count, onClick }) => {
//   return (
//     <Button
//       onClick={onClick}
//       className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg z-50 bg-blue-600 hover:bg-blue-700"
//       size="icon"
//     >
//       <ShoppingCart className="h-6 w-6" />
//       {count > 0 && (
//         <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center">
//           {count}
//         </span>
//       )}
//     </Button>
//   );
// };

// interface CartDrawerProps {
//   isOpen: boolean;
//   onClose: () => void;
//   cart: Cart;
//   onUpdateQuantity: (id: string, quantity: number) => void;
//   onRemoveItem: (id: string) => void;
//   onCheckout: () => void;
// }

// const CartDrawer: React.FC<CartDrawerProps> = ({ 
//   isOpen, 
//   onClose, 
//   cart, 
//   onUpdateQuantity, 
//   onRemoveItem, 
//   onCheckout 
// }) => {
//   if (!isOpen) return null;

//   const subtotal: number = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
//   const deliveryCharge: number = 20;
//   const grandTotal: number = subtotal + deliveryCharge;

//   return (
//     <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
//       <div className="bg-white w-full max-w-md h-full overflow-y-auto">
//         <div className="p-4 border-b">
//           <div className="flex items-center justify-between">
//             <h2 className="text-xl font-bold">Your Cart</h2>
//             <Button variant="ghost" onClick={onClose}>
//               <X className="h-4 w-4" />
//             </Button>
//           </div>
//         </div>

//         <div className="p-4 space-y-4">
//           {cart.items.length === 0 ? (
//             <p className="text-center text-gray-500 py-8">Your cart is empty</p>
//           ) : (
//             cart.items.map(item => (
//               <Card key={item.id}>
//                 <CardContent className="p-4">
//                   <div className="flex justify-between items-start">
//                     <div>
//                       <h4 className="font-medium">{item.name}</h4>
//                       <p className="text-sm text-gray-600">₹{item.price.toFixed(2)}</p>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
//                       >
//                         -
//                       </Button>
//                       <span className="w-8 text-center">{item.quantity}</span>
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
//                       >
//                         +
//                       </Button>
//                       <Button
//                         size="sm"
//                         variant="ghost"
//                         onClick={() => onRemoveItem(item.id)}
//                       >
//                         <X className="h-4 w-4" />
//                       </Button>
//                     </div>
//                   </div>
//                   <div className="text-right mt-2">
//                     <p className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))
//           )}
//         </div>

//         {cart.items.length > 0 && (
//           <div className="p-4 border-t">
//             <div className="space-y-2 mb-4">
//               <div className="flex justify-between">
//                 <span>Subtotal:</span>
//                 <span>₹{subtotal.toFixed(2)}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span>Delivery:</span>
//                 <span>₹{deliveryCharge.toFixed(2)}</span>
//               </div>
//               <div className="flex justify-between font-bold text-lg">
//                 <span>Total:</span>
//                 <span>₹{grandTotal.toFixed(2)}</span>
//               </div>
//             </div>
//             <Button className="w-full" onClick={onCheckout}>
//               Proceed to Checkout
//             </Button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // STEP 1: Pharmacy Locator Page
// export const PharmacyLocator: React.FC = () => {
//   const navigate = useNavigate();
//   const [searchQuery, setSearchQuery] = useState<string>("");
//   const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
//   const {
//     userLocation,
//     locationName,
//     isLocating,
//     locationError,
//     fetchLocation,
//     calculateDistance
//   } = useUserLocation();

//   const {
//     nearbyPharmacies,
//     isLoadingPharmacies,
//     findNearbyPharmacies
//   } = useNearbyPharmacies(userLocation, calculateDistance);

//   const {
//     cart,
//     updateQuantity,
//     removeFromCart,
//     totalItems
//   } = useCart();

//   useEffect(() => {
//     if (userLocation) {
//       findNearbyPharmacies();
//     }
//   }, [userLocation, findNearbyPharmacies]);

//   const handleFindPharmacies = async (): Promise<void> => {
//     if (!userLocation) {
//       await fetchLocation();
//     }
//   };

//   const handleSelectPharmacy = (pharmacy: Pharmacy): void => {
//     navigate(`/pharmacy/${pharmacy.id}`);
//   };

//   const handleSearch = (query: string): void => {
//     console.log("Searching for:", query);
//   };

//   const handleCheckout = (): void => {
//     setIsCartOpen(false);
//     if (cart.pharmacyId) {
//       navigate(`/pharmacy/${cart.pharmacyId}/cart`);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white border-b shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-3">
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => navigate("/pharmacy-new")}
//               >
//                 <ArrowLeft className="h-5 w-5" />
//               </Button>
//               <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
//                 <Activity className="h-6 w-6 text-white" />
//               </div>
//               <div>
//                 <h1 className="text-xl font-bold">Find Pharmacies</h1>
//                 <p className="text-sm text-gray-600">Nearby pharmacies with medicine availability</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="max-w-4xl mx-auto px-4 py-6">
//         {/* Search Box - Always on top */}
//         <SearchBox
//           value={searchQuery}
//           onChange={setSearchQuery}
//           onSearch={handleSearch}
//         />

//         {/* Prescription Upload Box - Always shown */}
//         <PrescriptionUploadBox />

//         {/* Location Section */}
//         <Card className="mb-6">
//           <CardContent className="p-6">
//             <div className="text-center">
//               <h2 className="text-2xl font-bold mb-4">Find Nearby Pharmacies</h2>
//               <Button
//                 onClick={handleFindPharmacies}
//                 disabled={isLocating}
//                 size="lg"
//                 className="bg-blue-600 hover:bg-blue-700"
//               >
//                 {isLocating ? (
//                   <>
//                     <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
//                     Detecting Location...
//                   </>
//                 ) : (
//                   <>
//                     <Navigation className="h-4 w-4 mr-2" />
//                     Use Current Location
//                   </>
//                 )}
//               </Button>
//               {locationError && (
//                 <p className="text-yellow-600 mt-2">{locationError}</p>
//               )}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Pharmacy List */}
//         {userLocation && (
//           <div>
//             <h3 className="text-xl font-semibold mb-4">Nearby Pharmacies</h3>
//             {isLoadingPharmacies ? (
//               <div className="space-y-4">
//                 {[1, 2, 3].map(i => (
//                   <Card key={i} className="p-4 animate-pulse">
//                     <div className="flex gap-4">
//                       <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
//                       <div className="flex-1 space-y-2">
//                         <div className="h-4 bg-gray-200 rounded w-3/4"></div>
//                         <div className="h-3 bg-gray-200 rounded w-1/2"></div>
//                       </div>
//                     </div>
//                   </Card>
//                 ))}
//               </div>
//             ) : nearbyPharmacies.length > 0 ? (
//               <div className="space-y-4">
//                 {nearbyPharmacies.map(pharmacy => (
//                   <Card key={pharmacy.id} className="p-4 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-blue-500">
//                     <CardContent className="p-0">
//                       <div onClick={() => handleSelectPharmacy(pharmacy)}>
//                         <div className="flex items-start justify-between mb-3">
//                           <div>
//                             <h4 className="font-semibold text-lg">{pharmacy.name}</h4>
//                             <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
//                               <MapPin className="h-3 w-3" />
//                               {pharmacy.address}
//                             </p>
//                           </div>
//                           <div className="text-right">
//                             <div className="flex items-center gap-1">
//                               <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
//                               <span>{pharmacy.rating}</span>
//                             </div>
//                             {pharmacy.distance && (
//                               <Badge variant="secondary" className="mt-1">
//                                 {pharmacy.distance} km away
//                               </Badge>
//                             )}
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-4 text-sm">
//                           <span className="flex items-center gap-1">
//                             <Clock className="h-3 w-3" />
//                             {pharmacy.openingHours}
//                           </span>
//                           {pharmacy.deliveryAvailable && (
//                             <Badge variant="outline" className="flex items-center gap-1 bg-green-50">
//                               <Truck className="h-3 w-3" />
//                               Delivery Available
//                             </Badge>
//                           )}
//                         </div>
//                       </div>
//                       <Button 
//                         className="w-full mt-3"
//                         onClick={() => handleSelectPharmacy(pharmacy)}
//                       >
//                         View Pharmacy Details
//                       </Button>
//                     </CardContent>
//                   </Card>
//                 ))}
//               </div>
//             ) : (
//               <Card className="p-6 text-center">
//                 <p className="text-gray-600">No pharmacies found nearby. Please try again.</p>
//               </Card>
//             )}
//           </div>
//         )}
//       </main>

//       {/* Cart Components */}
//       <CartFloatButton count={totalItems} onClick={() => setIsCartOpen(true)} />
//       <CartDrawer
//         isOpen={isCartOpen}
//         onClose={() => setIsCartOpen(false)}
//         cart={cart}
//         onUpdateQuantity={updateQuantity}
//         onRemoveItem={removeFromCart}
//         onCheckout={handleCheckout}
//       />
//     </div>
//   );
// };

// // STEP 2: Pharmacy Detail Page
// export const PharmacyDetail: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
//   const [searchQuery, setSearchQuery] = useState<string>("");
//   const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
//   const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
//   const {
//     cart,
//     addToCart,
//     removeFromCart,
//     updateQuantity,
//     totalItems
//   } = useCart();

//   useEffect(() => {
//     // Mock pharmacy data - in real app, fetch by ID
//     const mockPharmacy: Pharmacy = {
//       id: id || "1",
//       name: "Apollo Pharmacy - Ongole",
//       address: "Jana Priya Complex, Collector Office Road, Ongole",
//       location: { lat: 15.5050, lng: 80.0505 },
//       phone: "+91-8592-223344",
//       rating: 4.5,
//       reviewCount: 234,
//       openingHours: "8:00 AM - 10:00 PM",
//       weeklySchedule: {
//         monday: "8:00 AM - 10:00 PM",
//         tuesday: "8:00 AM - 10:00 PM",
//         wednesday: "8:00 AM - 10:00 PM",
//         thursday: "8:00 AM - 10:00 PM",
//         friday: "8:00 AM - 10:00 PM",
//         saturday: "8:00 AM - 10:00 PM",
//         sunday: "9:00 AM - 9:00 PM"
//       },
//       deliveryAvailable: true,
//       distance: 0.8,
//       medicines: [
//         {
//           id: "med1",
//           name: "Paracetamol",
//           genericName: "Acetaminophen",
//           manufacturer: "Cipla",
//           form: "Tablet",
//           strength: "500mg",
//           price: 25.50,
//           inStock: true,
//           stockCount: 150
//         },
//         {
//           id: "med2",
//           name: "Amoxicillin",
//           genericName: "Amoxicillin Trihydrate",
//           manufacturer: "Sun Pharma",
//           form: "Capsule",
//           strength: "250mg",
//           price: 89.75,
//           inStock: true,
//           stockCount: 45
//         },
//         {
//           id: "med3",
//           name: "Vitamin C",
//           genericName: "Ascorbic Acid",
//           manufacturer: "Himalaya",
//           form: "Tablet",
//           strength: "500mg",
//           price: 120.00,
//           inStock: true,
//           stockCount: 89
//         }
//       ]
//     };
//     setPharmacy(mockPharmacy);
//     setFilteredMedicines(mockPharmacy.medicines);
//   }, [id]);

//   const handleSearch = (query: string): void => {
//     if (!pharmacy) return;
    
//     if (query.trim() === "") {
//       setFilteredMedicines(pharmacy.medicines);
//     } else {
//       const filtered: Medicine[] = pharmacy.medicines.filter(med =>
//         med.name.toLowerCase().includes(query.toLowerCase()) ||
//         med.genericName.toLowerCase().includes(query.toLowerCase())
//       );
//       setFilteredMedicines(filtered);
//     }
//   };

//   const handleAddToCart = (medicine: Medicine): void => {
//     if (pharmacy) {
//       addToCart(medicine, pharmacy.id);
//     }
//   };

//   const handleCheckout = (): void => {
//     setIsCartOpen(false);
//     navigate(`/pharmacy/${id}/cart`);
//   };

//   if (!pharmacy) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center">Loading pharmacy details...</div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white border-b shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-3">
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => navigate("/pharmacy-locator")}
//               >
//                 <ArrowLeft className="h-5 w-5" />
//               </Button>
//               <div>
//                 <h1 className="text-xl font-bold">{pharmacy.name}</h1>
//                 <p className="text-sm text-gray-600">{pharmacy.address}</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="max-w-4xl mx-auto px-4 py-6">
//         {/* Search Box - Always on top */}
//         <SearchBox
//           value={searchQuery}
//           onChange={setSearchQuery}
//           onSearch={handleSearch}
//           placeholder={`Search medicines in ${pharmacy.name}...`}
//         />

//         {/* Prescription Upload Box - Always shown */}
//         <PrescriptionUploadBox pharmacyId={pharmacy.id} />

//         {/* Pharmacy Details Card */}
//         <Card className="mb-6">
//           <CardContent className="p-6">
//             <h2 className="text-2xl font-bold mb-4">Pharmacy Details</h2>
//             <div className="grid md:grid-cols-2 gap-6">
//               <div className="space-y-4">
//                 <div className="flex items-center gap-3">
//                   <Phone className="h-5 w-5 text-blue-600" />
//                   <div>
//                     <p className="font-semibold">Phone</p>
//                     <p className="text-gray-600">{pharmacy.phone}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <Clock className="h-5 w-5 text-blue-600" />
//                   <div>
//                     <p className="font-semibold">Opening Hours</p>
//                     <p className="text-gray-600">{pharmacy.openingHours}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
//                   <div>
//                     <p className="font-semibold">Rating</p>
//                     <p className="text-gray-600">{pharmacy.rating} ({pharmacy.reviewCount} reviews)</p>
//                   </div>
//                 </div>
//                 {pharmacy.distance && (
//                   <div className="flex items-center gap-3">
//                     <MapPin className="h-5 w-5 text-blue-600" />
//                     <div>
//                       <p className="font-semibold">Distance</p>
//                       <p className="text-gray-600">{pharmacy.distance} km away</p>
//                     </div>
//                   </div>
//                 )}
//               </div>
//               <div>
//                 <h3 className="font-semibold mb-3">Weekly Schedule</h3>
//                 <div className="space-y-2 text-sm">
//                   {Object.entries(pharmacy.weeklySchedule).map(([day, hours]) => (
//                     <div key={day} className="flex justify-between border-b pb-2">
//                       <span className="capitalize font-medium">{day}:</span>
//                       <span className="text-gray-600">{hours}</span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Medicines Section */}
//         <div>
//           <h2 className="text-2xl font-bold mb-4">Available Medicines</h2>
//           <div className="space-y-3">
//             {filteredMedicines.map(medicine => (
//               <Card key={medicine.id} className="hover:shadow-md transition-shadow">
//                 <CardContent className="p-4">
//                   <div className="flex justify-between items-center">
//                     <div className="flex-1">
//                       <div className="flex items-center gap-2 mb-2">
//                         <h4 className="font-semibold text-lg">{medicine.name}</h4>
//                         {medicine.inStock ? (
//                           <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
//                             <CheckCircle className="h-3 w-3 mr-1" />
//                             In Stock ({medicine.stockCount})
//                           </Badge>
//                         ) : (
//                           <Badge variant="outline" className="text-xs bg-red-50 text-red-700">
//                             Out of Stock
//                           </Badge>
//                         )}
//                       </div>
//                       <p className="text-sm text-gray-600 mb-1">
//                         {medicine.genericName} • {medicine.strength} • {medicine.form}
//                       </p>
//                       <p className="text-sm text-gray-600">
//                         Manufacturer: {medicine.manufacturer}
//                       </p>
//                     </div>
//                     <div className="text-right min-w-[120px]">
//                       <p className="font-bold text-lg text-blue-600">₹{medicine.price.toFixed(2)}</p>
//                       <Button 
//                         size="sm" 
//                         className="mt-2 w-full" 
//                         disabled={!medicine.inStock}
//                         onClick={() => handleAddToCart(medicine)}
//                       >
//                         {medicine.inStock ? 'Add to Cart' : 'Out of Stock'}
//                       </Button>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         </div>
//       </main>

//       {/* Cart Components */}
//       <CartFloatButton count={totalItems} onClick={() => setIsCartOpen(true)} />
//       <CartDrawer
//         isOpen={isCartOpen}
//         onClose={() => setIsCartOpen(false)}
//         cart={cart}
//         onUpdateQuantity={updateQuantity}
//         onRemoveItem={removeFromCart}
//         onCheckout={handleCheckout}
//       />
//     </div>
//   );
// };

// // STEP 3: Cart & Checkout Page
// type PaymentMethod = 'cod' | 'upi' | 'card';
// type DeliveryOption = 'pickup' | 'delivery';

// export const PharmacyCart: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>('delivery');
//   const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
//   const [showSuccess, setShowSuccess] = useState<boolean>(false);

//   const {
//     cart,
//     updateQuantity,
//     removeFromCart,
//     clearCart,
//     subtotal
//   } = useCart();

//   const deliveryCharge: number = deliveryOption === 'delivery' ? 20 : 0;
//   const grandTotal: number = subtotal + deliveryCharge;

//   const handlePlaceOrder = (): void => {
//     setShowSuccess(true);
//     setTimeout(() => {
//       setShowSuccess(false);
//       clearCart();
//       navigate('/pharmacy-new');
//     }, 5000);
//   };

//   if (cart.items.length === 0) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <Card className="p-6 text-center max-w-md">
//           <CardContent>
//             <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
//             <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
//             <p className="text-gray-600 mb-4">Add some medicines to your cart first</p>
//             <Button onClick={() => navigate(`/pharmacy/${id}`)} size="lg">
//               Continue Shopping
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white border-b shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 py-4">
//           <div className="flex items-center space-x-3">
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => navigate(`/pharmacy/${id}`)}
//             >
//               <ArrowLeft className="h-5 w-5" />
//             </Button>
//             <div>
//               <h1 className="text-xl font-bold">Checkout</h1>
//               <p className="text-sm text-gray-600">Review your order and complete payment</p>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="max-w-6xl mx-auto px-4 py-6">
//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Left Column - Order Details */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Cart Items */}
//             <Card>
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-bold mb-4">Order Items</h2>
//                 <div className="space-y-4">
//                   {cart.items.map(item => (
//                     <div key={item.id} className="flex justify-between items-center border-b pb-4">
//                       <div className="flex-1">
//                         <h4 className="font-semibold">{item.name}</h4>
//                         <p className="text-sm text-gray-600">₹{item.price.toFixed(2)} each</p>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <div className="flex items-center gap-2">
//                           <Button
//                             size="sm"
//                             variant="outline"
//                             onClick={() => updateQuantity(item.id, item.quantity - 1)}
//                           >
//                             -
//                           </Button>
//                           <span className="w-8 text-center font-medium">{item.quantity}</span>
//                           <Button
//                             size="sm"
//                             variant="outline"
//                             onClick={() => updateQuantity(item.id, item.quantity + 1)}
//                           >
//                             +
//                           </Button>
//                         </div>
//                         <p className="font-semibold w-20 text-right">
//                           ₹{(item.price * item.quantity).toFixed(2)}
//                         </p>
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => removeFromCart(item.id)}
//                           className="text-red-500 hover:text-red-700"
//                         >
//                           <X className="h-4 w-4" />
//                         </Button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Delivery Options */}
//             <Card>
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-bold mb-4">Delivery Options</h2>
//                 <div className="space-y-4">
//                   <div
//                     className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
//                       deliveryOption === 'delivery' ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-200 hover:border-blue-300'
//                     }`}
//                     onClick={() => setDeliveryOption('delivery')}
//                   >
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-4">
//                         <Truck className="h-8 w-8 text-blue-600" />
//                         <div>
//                           <h4 className="font-semibold">Home Delivery</h4>
//                           <p className="text-sm text-gray-600">Get your medicines delivered to your doorstep</p>
//                           <p className="text-sm font-medium text-blue-600">Delivery charge: ₹20</p>
//                         </div>
//                       </div>
//                       {deliveryOption === 'delivery' && (
//                         <CheckCircle className="h-6 w-6 text-blue-600" />
//                       )}
//                     </div>
//                   </div>
//                   <div
//                     className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
//                       deliveryOption === 'pickup' ? 'border-green-500 bg-green-50 shadow-md' : 'border-gray-200 hover:border-green-300'
//                     }`}
//                     onClick={() => setDeliveryOption('pickup')}
//                   >
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-4">
//                         <Store className="h-8 w-8 text-green-600" />
//                         <div>
//                           <h4 className="font-semibold">Store Pickup</h4>
//                           <p className="text-sm text-gray-600">Pick up your order from the pharmacy</p>
//                           <p className="text-sm font-medium text-green-600">Free pickup</p>
//                         </div>
//                       </div>
//                       {deliveryOption === 'pickup' && (
//                         <CheckCircle className="h-6 w-6 text-green-600" />
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Payment Options */}
//             <Card>
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-bold mb-4">Payment Method</h2>
//                 <div className="space-y-3">
//                   {[
//                     { id: 'cod' as PaymentMethod, name: 'Cash on Delivery', icon: '💵', description: 'Pay when you receive your order' },
//                     { id: 'upi' as PaymentMethod, name: 'UPI Payment', icon: '📱', description: 'Pay using UPI apps' },
//                     { id: 'card' as PaymentMethod, name: 'Credit/Debit Card', icon: '💳', description: 'Pay using card' }
//                   ].map(method => (
//                     <div
//                       key={method.id}
//                       className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
//                         paymentMethod === method.id ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-200 hover:border-blue-300'
//                       }`}
//                       onClick={() => setPaymentMethod(method.id)}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-4">
//                           <span className="text-2xl">{method.icon}</span>
//                           <div>
//                             <h4 className="font-semibold">{method.name}</h4>
//                             <p className="text-sm text-gray-600">{method.description}</p>
//                           </div>
//                         </div>
//                         {paymentMethod === method.id && (
//                           <CheckCircle className="h-6 w-6 text-blue-600" />
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Right Column - Order Summary */}
//           <div className="space-y-6">
//             <Card className="sticky top-6">
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-bold mb-4">Order Summary</h2>
//                 <div className="space-y-3">
//                   <div className="flex justify-between text-sm">
//                     <span>Subtotal ({cart.items.reduce((sum, item) => sum + item.quantity, 0)} items):</span>
//                     <span>₹{subtotal.toFixed(2)}</span>
//                   </div>
//                   <div className="flex justify-between text-sm">
//                     <span>Delivery Charge:</span>
//                     <span>₹{deliveryCharge.toFixed(2)}</span>
//                   </div>
//                   <div className="border-t pt-3">
//                     <div className="flex justify-between font-bold text-lg">
//                       <span>Total Amount:</span>
//                       <span className="text-blue-600">₹{grandTotal.toFixed(2)}</span>
//                     </div>
//                   </div>
//                 </div>
//                 <Button 
//                   className="w-full mt-6 py-6 text-lg font-semibold"
//                   onClick={handlePlaceOrder}
//                   size="lg"
//                 >
//                   Place Order
//                 </Button>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </main>

//       {/* Success Popup */}
//       {showSuccess && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//           <Card className="p-8 max-w-md text-center">
//             <CardContent>
//               <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
//               <h3 className="text-2xl font-bold mb-2">Order Placed Successfully!</h3>
//               <p className="text-gray-600 mb-6">
//                 Thank you for your order. Your medicines will be {deliveryOption === 'delivery' ? 'delivered' : 'ready for pickup'} soon.
//                 Redirecting in 5 seconds...
//               </p>
//               <div className="flex justify-center gap-2">
//                 <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
//                 <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
//                 <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
//               </div>
//             </CardContent>
//           </Card>
//         </div>
//       )}
//     </div>
//   );
// };

// // Export individual components
// export default PharmacyDetail;