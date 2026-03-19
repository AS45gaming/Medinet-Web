import React, { useState, useRef, useEffect } from 'react';
import {
  Search, MapPin, ShoppingCart, Clock, ChevronRight, CheckCircle, Stethoscope, ArrowLeft,
  Minus, ShoppingBag, X, Plus, CreditCard, Smartphone, Building2, Crosshair, ChevronDown, Navigation, Map,
  Star, Heart, Shield, Truck, Users, Zap, Calendar, Phone, MessageCircle, Video
} from "lucide-react";
import { Button } from '../../../ui/button';
import { Input } from "../../../ui/input";
import { Badge } from "../../../ui/badge";
import { Card, CardContent } from "../../../ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../../ui/sheet";
import { Separator } from "../../../ui/separator";
import { RadioGroup, RadioGroupItem } from "../../../ui/radio-group";
import { Label } from "../../../ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../../ui/dialog";
import { useToast } from '../../../hooks/use-toast';
import { useNavigate } from "react-router-dom";
import Navbar from '../../patient/Navbar';
import Footer from './Footer';

// Cart Component
const Cart: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateItem: (id: string, quantity: number) => void;
  total: number;
}> = ({ isOpen, onClose, items, onUpdateItem, total }) => {
  const navigate = useNavigate();

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Shopping Cart ({items.length})
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto space-y-4 py-4">
          {items.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">Your cart is empty</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 border rounded-lg p-3">
                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
                <div className="flex-1 space-y-2">
                  <h4 className="font-semibold text-sm">{item.name}</h4>
                  <p className="text-blue-600 font-bold">${item.price}/day</p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdateItem(item.id, item.quantity - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdateItem(item.id, item.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onUpdateItem(item.id, 0)}
                      className="ml-auto"
                    >
                      <X className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <Separator />

        <div className="space-y-4 py-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span className="text-blue-600">${total.toFixed(2)}</span>
          </div>

          <Button
            disabled={items.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
            onClick={() => {
              navigate('/checkout', { state: { cartItems: items, total } });
              onClose();
            }}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Proceed to Checkout
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={onClose}
          >
            Continue Shopping
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

// Enhanced equipment data with more details
const equipmentData: Equipment[] = [
  { 
    id: "eq-001", 
    name: "Digital Blood Pressure Monitor", 
    price: 25, 
    originalPrice: 35,
    image: "https://th.bing.com/th/id/OIP.Ldxnxu9G5u-WxyBwM0SIvwHaIA?w=188&h=203&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "monitoring", 
    emergency: false, 
    available: true,
    rating: 4.5,
    reviews: 128,
    features: ["Digital Display", "Irregular Heartbeat Detection", "90-reading Memory"],
    deliveryTime: "2-4 hours",
    popular: true
  },
  { 
    id: "eq-003", 
    name: "Oxygen Concentrator", 
    price: 150, 
    originalPrice: 200,
    image: "https://th.bing.com/th/id/OIP.IHCie7xXGCANEHF1rk-HnwHaHa?w=198&h=207&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "oxygen", 
    emergency: true, 
    available: true,
    rating: 4.8,
    reviews: 89,
    features: ["Portable Design", "24/7 Operation", "5L/min Flow"],
    deliveryTime: "1-2 hours",
    popular: true
  },
  { 
    id: "eq-004", 
    name: "Manual Wheelchair", 
    price: 35, 
    originalPrice: 45,
    image:"https://th.bing.com/th/id/OIP.bLeAMQ2RSUJo_cF-ewMuAAHaHT?w=217&h=214&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    category:"mobility",
    emergency: false, 
    available: true,
    rating: 4.3,
    reviews: 204,
    features: ["Foldable", "Comfortable Seat", "Lightweight"],
    deliveryTime: "4-6 hours"
  },
  { 
    id: "eq-005", 
    name: "Electric Hospital Bed", 
    price: 120, 
    originalPrice: 150,
    image: "https://th.bing.com/th/id/OIP.zG1sGM2MTyeFD3mKxbmJ3wHaFJ?w=259&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "beds", 
    emergency: false, 
    available: true,
    rating: 4.6,
    reviews: 67,
    features: ["Remote Control", "Adjustable Height", "Safety Rails"],
    deliveryTime: "6-8 hours"
  },
  { 
    id: "eq-006", 
    name: "Nebulizer Machine", 
    price: 45, 
    originalPrice: 60,
    image: "https://th.bing.com/th/id/OIP.djXHe8R3Ayvat23PKeMarQHaGD?w=256&h=210&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "respiratory", 
    emergency: true, 
    available: true,
    rating: 4.4,
    reviews: 156,
    features: ["Quiet Operation", "Child-friendly", "Portable"],
    deliveryTime: "2-4 hours",
    popular: true
  },
  { 
    id: "eq-007", 
    name: "Spirometers", 
    price: 45, 
    originalPrice: 60,
    image: "https://th.bing.com/th/id/OIP.DSQkSp5vrScPnOcWbHxYuQHaE8?w=270&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "respiratory", 
    emergency: false, 
    available: true,
    rating: 4.4,
    reviews: 156,
    features: ["LCD Display", "Portable Design", "Data Storage", "Accurate Readings"],
    deliveryTime: "2-4 hours",
    popular: true
  },
  { 
    id: "eq-008", 
    name: "Patient Monitor", 
    price: 200, 
    originalPrice: 250,
    image: "https://th.bing.com/th/id/OIP.7M_A-JNHKwUHT0wxbe5uQAHaEK?w=323&h=182&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "monitoring", 
    emergency: true, 
    available: true,
    rating: 4.7,
    reviews: 92,
    features: ["Multi-parameter", "Touch Screen", "Data Export"],
    deliveryTime: "2-4 hours"
  },
  { 
    id: "eq-009", 
    name: "CPAP Machine", 
    price: 85, 
    originalPrice: 110,
    image: "https://th.bing.com/th/id/OIP.Tw2ewJpprzGsQ9HKcxtAAgHaE9?w=296&h=198&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "respiratory", 
    emergency: false, 
    available: true,
    rating: 4.5,
    reviews: 178,
    features: ["Auto-adjusting", "Humidifier", "Travel Case"],
    deliveryTime: "4-6 hours"
  },
  { 
    id: "eq-010", 
    name: "Walking Frame", 
    price: 28, 
    originalPrice: 35,
    image: "https://th.bing.com/th/id/OIP.Z-5N0Q_32mBEAHdL0etGbAHaHa?w=189&h=197&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", 
    category: "mobility", 
    emergency: false, 
    available: true,
    rating: 4.2,
    reviews: 143,
    features: ["Adjustable Height", "Foldable", "Non-slip Feet"],
    deliveryTime: "4-6 hours"
  },
  { 
    id: "eq-011", 
    name: "ECG/EKG machines", 
    price: 28, 
    originalPrice: 35,
    image:"https://th.bing.com/th/id/OIP.ThNT8_x0Tv8GJw7b8YzAnwHaFj?w=253&h=190&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    category: "monitoring", 
    emergency: false, 
    available: true,
    rating: 4.2,
    reviews: 143,
    features: ["Adjustable Height", "Foldable", "Non-slip Feet"],
    deliveryTime: "4-6 hours"
  },
  { 
    id: "eq-012", 
    name: "Pulse Oximeter", 
    price: 270, 
    originalPrice: 300,
    image: "https://cdn01.pharmeasy.in/dam/products_otc/Z40947/dr-odin-pulse-oximeter-for-quick-heart-rate-and-oxygen-monitoring-a330n-2-1745458150.jpg", 
    category: "monitoring", 
    emergency: true, 
    available: true,
    rating: 4.8,
    reviews: 95,
    features: ["Non-invasive", "provide real time reading"],
    deliveryTime: "2-4 hours"
  },
  { 
    id: "eq-013", 
    name: "Digital Thermometer", 
    price: 180, 
    originalPrice: 210,
    image: "https://microsidd.com/cdn/shop/files/thermometerpeerless.jpg?v=1686760182&width=1206", 
    category: "monitoring", 
    emergency: false, 
    available: true,
    rating: 5.0,
    reviews: 100,
    features: ["accurate reading", "flexible use"],
    deliveryTime: "2-4 hours"
  },
  { 
    id: "eq-014", 
    name: "Blood Glucose Monitor", 
    price: 350, 
    originalPrice: 400,
    image: "https://m.media-amazon.com/images/I/61vQYB662CL.jpg", 
    category: "monitoring", 
    popular: true, 
    available: true,
    rating: 4.9,
    reviews: 90,
    features: ["convinient testing", "accurate blood glucose measurement"],
    deliveryTime: "2-4 hours"
  },
  { 
    id: "eq-015", 
    name: "Suction Devices", 
    price: 7550, 
    originalPrice: 8000,
    image: "https://www.anandind.com/wp-content/uploads/2024/02/Sucation-Unit-Manufacturer-1.jpg", 
    category: "respiratory", 
    emergency: false, 
    available: true,
    rating: 4.5,
    reviews: 150,
    features: ["Easy to use", "silent operation", "regulated negetive pressure"],
    deliveryTime: "2-4 hours",
    popular: true
  },
  { 
    id: "eq-016", 
    name: "Nasal Cannula", 
    price: 185, 
    originalPrice: 210,
    image:"https://m.media-amazon.com/images/I/71QOdMs1xeL._AC_UF1000,1000_QL80_.jpg", 
    category: "respiratory", 
    emergency: false, 
    available: true,
    rating: 4.7,
    reviews: 135,
    features: ["soft & non-toxic", "kniks-resistant", "comfortable fit"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-017", 
    name: "Walking Stick", 
    price: 450, 
    originalPrice: 500,
    image:"https://5.imimg.com/data5/SELLER/Default/2023/10/349453826/UL/OE/VO/188353274/09-tripod-walker-926.jpg", 
    category: "mobility", 
    emergency: false, 
    available: true,
    rating: 4.8,
    reviews: 130,
    features: ["adjustable height", "Ergonomic handel"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-017", 
    name: "Crutch", 
    price: 990, 
    originalPrice: 1000,
    image:"https://www.medihireandsales.com/uploaded/images/products/elbow_crutch_234299025_799344932.jpg", 
    category: "mobility", 
    emergency: false, 
    available: true,
    rating: 4.8,
    reviews: 130,
    features: ["Light weight", "Anti-slip handle"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-018", 
    name: "Bed side locker", 
    price: 6590, 
    originalPrice: 7000,
    image:"https://www.kaycoindia.com/wp-content/uploads/2015/10/Bedside-Locker.jpg", 
    category: "beds", 
    emergency: false, 
    available: true,
    rating: 4.7,
    reviews: 100,
    features: ["long lasting durability", "easy to clean"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-019", 
    name: "saline stand", 
    price: 7690, 
    originalPrice: 8000,
    image:"https://www.shutterstock.com/image-illustration/drip-stand-saline-bags-isolated-260nw-2571538533.jpg", 
    category: "beds", 
    emergency: false, 
    available: true,
    rating: 4.5,
    reviews: 70,
    features: ["Adujutable height", "customized balance"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-020", 
    name: "Hospital stool", 
    price: 2500, 
    originalPrice: 3000,
    image:"https://static1.industrybuying.com/products/medical-supplies-equipment/hospital-furniture--equipments/hospital-stools/ME.HO.ST.518499_1667882446089.webp", 
    category: "beds", 
    emergency: false, 
    available: true,
    rating: 4.6,
    reviews: 80,
    features: ["Ergonomoic design", "easy to clean"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-021", 
    name: "Cylinder trolly", 
    price: 3570, 
    originalPrice: 4010,
    image: "https://m.media-amazon.com/images/I/21fYOhdCcsL.jpg_BO30,255,255,255_UF900,850_SR1910,1000,0,C_PIRIOFOUR-medium,BottomLeft,30,-20_ZJPHNwYW4gZm9yZWdyb3VuZD0iIzU2NTk1OSIgZm9udD0iQW1hem9uRW1iZXIgNTAiID40MDwvc3Bhbj4=,500,900,420,420,0,0_QL100_.jpg", 
    category: "beds", 
    popular: true, 
    available: true,
    rating: 4.8,
    reviews: 110,
    features: ["adjustable handel and wheels", "easy to transport"],
    deliveryTime: "2-4 hours",
  },
  { 
    id: "eq-022", 
    name: "Oxygen Mask", 
    price: 200, 
    originalPrice: 250,
    image: "https://omexmedicaltechnology.co.in/wp-content/uploads/2021/07/pvc-medical-oxygen-mask-500x500-1.jpg", 
    category: "oxygen", 
    emergency: true, 
    available: true,
    rating: 4.7,
    reviews: 99,
    features: ["soft & transperent", "Adujutable strap"],
    deliveryTime: "1-2 hours",
    popular: true
  },
  { 
    id: "eq-023", 
    name: "Oxygen cylinder", 
    price: 15500, 
    originalPrice: 20000,
    image: "https://thehealthstore.in/cdn/shop/files/oxykit-portable-medical-oxygen-c.jpg?v=1725103796", 
    category: "oxygen", 
    emergency: true, 
    available: true,
    rating: 4.7,
    reviews: 99,
    features: ["Extereme durability", "Adujutable strap"],
    deliveryTime: "1-2 hours",
    popular: true
  },
];

interface Equipment {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  emergency?: boolean;
  available: boolean;
  rating: number;
  reviews: number;
  features: string[];
  deliveryTime: string;
  popular?: boolean;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  emergency?: boolean;
  deliveryTime: string;
}

// Enhanced Service Banner with healthcare integration
const ServiceBanner: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 text-white py-16 px-6 rounded-2xl shadow-2xl mb-8 overflow-hidden">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full transform translate-x-32 -translate-y-32"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full transform -translate-x-24 translate-y-24"></div>
      
      <div className="container mx-auto text-center relative z-10">
        <Badge className="mb-4 bg-white/20 text-white border-0 backdrop-blur-sm">Trusted by 50,000+ Patients</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
          Medical Equipment <span className="text-blue-200">Rental</span> Made Simple
        </h1>
        <p className="text-xl mb-8 max-w-3xl mx-auto leading-relaxed">
          Get hospital-grade equipment delivered to your doorstep. Integrated with your healthcare providers for seamless post-discharge care.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <div className="flex items-center gap-2 bg-white/10 p-3 rounded-lg backdrop-blur-sm">
            <Shield className="h-5 w-5 text-green-300" />
            <span className="text-sm">Sterilized & Certified</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 p-3 rounded-lg backdrop-blur-sm">
            <Truck className="h-5 w-5 text-blue-300" />
            <span className="text-sm">Fast Delivery</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 p-3 rounded-lg backdrop-blur-sm">
            <Users className="h-5 w-5 text-purple-300" />
            <span className="text-sm">Expert Setup</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => navigate('/equipment-catalog')}
            className="bg-white text-blue-600 hover:bg-blue-50 font-semibold py-3 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg"
            size="lg"
          >
            Browse Equipment
          </Button>
        </div>
      </div>
    </section>
  );
};

// Enhanced Search Header with healthcare features
const SearchHeader: React.FC<{
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedLocation: string;
  onMapOpen: () => void;
  cartItemCount: number;
  onCartOpen: () => void;
  onEmergencyClick: () => void;
}> = ({ searchQuery, onSearchChange, selectedLocation, onMapOpen, cartItemCount, onCartOpen, onEmergencyClick }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-lg mt-24">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            
            <div>
              
              <p className="text-xs text-gray-500 font-normal">Healthcare Equipment</p>

            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search medical equipment, supplies..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-xl border-2 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
           
            
            <Button
              variant="outline"
              onClick={onMapOpen}
              className="flex items-center gap-2 border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50"
            >
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">{selectedLocation || 'Set Location'}</span>
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={onCartOpen}
              className="relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

// New Emergency Assistance Component
const EmergencyAssistance: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const emergencyContacts = [
    { name: "Emergency Medical", number: "108", type: "ambulance" },
    { name: "Local Hospital", number: "+91-XXXXX-XXXXX", type: "hospital" },
    { name: "Doctor on Call", number: "+91-XXXXX-XXXXX", type: "doctor" },
    { name: "Medical Helpline", number: "104", type: "helpline" }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <Zap className="h-5 w-5" />
            Emergency Assistance
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-800 mb-2">Immediate Help</h3>
            <p className="text-sm text-red-600">Contact emergency services for critical medical situations</p>
          </div>

          <div className="space-y-3">
            {emergencyContacts.map((contact, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div>
                  <h4 className="font-medium">{contact.name}</h4>
                  <p className="text-sm text-gray-500">{contact.type}</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Phone className="h-3 w-3" />
                  {contact.number}
                </Button>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">Quick Equipment Delivery</h3>
            <p className="text-sm text-blue-600">Emergency equipment available within 1-2 hours</p>
            <Button className="w-full mt-2 bg-blue-600 hover:bg-blue-700">
              Request Emergency Equipment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Simple Map selection modal used by the header to set location
const MapModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: string) => void;
}> = ({ isOpen, onClose, onLocationSelect }) => {
  const predefinedLocations = [
    "Current Location",
    "Home",
    "Nearest Hospital",
    "Workplace"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" />
            Select Location
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          {predefinedLocations.map((loc) => (
            <div key={loc} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
              <div className="text-sm">{loc}</div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onLocationSelect(loc);
                  onClose();
                }}
              >
                Select
              </Button>
            </div>
          ))}

          <div className="mt-4">
            <Button className="w-full" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Enhanced Equipment Card Component
const EquipmentCard: React.FC<{
  equipment: Equipment;
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
  onQuickView: (equipment: Equipment) => void;
}> = ({ equipment, onAddToCart, onQuickView }) => {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <Card className="group relative overflow-hidden hover:shadow-xl transition-all duration-300 border-0 bg-white rounded-2xl">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {equipment.emergency && (
          <Badge variant="destructive" className="bg-red-500 text-white px-2 py-1 text-xs">
            <Zap className="w-3 h-3 mr-1" />
            Emergency
          </Badge>
        )}
        {equipment.popular && (
          <Badge className="bg-yellow-500 text-white px-2 py-1 text-xs">
            <Star className="w-3 h-3 mr-1" />
            Popular
          </Badge>
        )}
        {equipment.originalPrice && equipment.originalPrice > equipment.price && (
          <Badge className="bg-green-500 text-white px-2 py-1 text-xs">
            Save ${equipment.originalPrice - equipment.price}
          </Badge>
        )}
      </div>

      {/* Wishlist Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full shadow-md"
        onClick={() => setIsLiked(!isLiked)}
      >
        <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
      </Button>

      {/* Image */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        <img 
          src={equipment.image} 
          alt={equipment.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Title and Category */}
        <div>
          <h3 className="font-semibold text-sm sm:text-base line-clamp-2 leading-tight mb-1 group-hover:text-blue-600 transition-colors">
            {equipment.name}
          </h3>
          <Badge variant="outline" className="text-xs capitalize">
            {equipment.category}
          </Badge>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{equipment.rating}</span>
          </div>
          <span className="text-xs text-gray-500">({equipment.reviews} reviews)</span>
        </div>

        {/* Features */}
        <div className="space-y-1">
          {equipment.features.slice(0, 2).map((feature, index) => (
            <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
              <CheckCircle className="h-3 w-3 text-green-500" />
              {feature}
            </div>
          ))}
        </div>

        {/* Delivery Info */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Truck className="h-3 w-3" />
          Delivery: {equipment.deliveryTime}
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-blue-600">${equipment.price}/day</span>
            {equipment.originalPrice && (
              <span className="text-sm text-gray-500 line-through">${equipment.originalPrice}</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onQuickView(equipment)}
              className="text-xs"
            >
              View
            </Button>
            <Button
              size="sm"
              onClick={() => onAddToCart({
                id: equipment.id,
                name: equipment.name,
                price: equipment.price,
                image: equipment.image,
                emergency: equipment.emergency,
                deliveryTime: equipment.deliveryTime
              })}
              className="bg-blue-600 hover:bg-blue-700 text-xs"
            >
              <ShoppingCart className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Quick View Modal Component
const QuickViewModal: React.FC<{
  equipment: Equipment | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
}> = ({ equipment, isOpen, onClose, onAddToCart }) => {
  if (!equipment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {equipment.name}
            {equipment.emergency && (
              <Badge variant="destructive" className="bg-red-500">
                Emergency
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img src={equipment.image} alt={equipment.name} className="w-full h-full object-cover" />
          </div>

          {/* Details */}
          <div className="space-y-4">
            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{equipment.rating}</span>
              </div>
              <span className="text-gray-500">({equipment.reviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-blue-600">${equipment.price}/day</span>
              {equipment.originalPrice && (
                <span className="text-lg text-gray-500 line-through">${equipment.originalPrice}</span>
              )}
            </div>

            {/* Features */}
            <div className="space-y-2">
              <h4 className="font-semibold">Key Features:</h4>
              <div className="grid grid-cols-1 gap-2">
                {equipment.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700">
                <Truck className="h-4 w-4" />
                <span className="font-medium">Delivery: {equipment.deliveryTime}</span>
              </div>
              {equipment.emergency && (
                <p className="text-sm text-blue-600 mt-1">Priority delivery for emergency items</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => {
                  onAddToCart({
                    id: equipment.id,
                    name: equipment.name,
                    price: equipment.price,
                    image: equipment.image,
                    emergency: equipment.emergency,
                    deliveryTime: equipment.deliveryTime
                  });
                  onClose();
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
              <Button variant="outline" className="flex-1" size="lg">
                <Heart className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Enhanced Category Section
const CategorySection: React.FC<{
  title: string;
  category: string;
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
  onQuickView: (equipment: Equipment) => void;
}> = ({ title, category, onAddToCart, onQuickView }) => {
  const [showAll, setShowAll] = useState(false);
  const equipment = equipmentData.filter(item => item.category === category);
  const displayedEquipment = showAll ? equipment : equipment.slice(0, 4);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-600">Essential equipment for your healthcare needs</p>
        </div>
        <Button
          variant="ghost"
          onClick={() => setShowAll(!showAll)}
          className="flex items-center gap-2 text-blue-600"
        >
          {showAll ? 'Show Less' : `View All (${equipment.length})`}
          <ChevronRight className={`w-4 h-4 transition-transform ${showAll ? 'rotate-90' : ''}`} />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayedEquipment.map((item) => (
          <EquipmentCard
            key={item.id}
            equipment={item}
            onAddToCart={onAddToCart}
            onQuickView={onQuickView}
          />
        ))}
      </div>
    </section>
  );
};

// Healthcare Integration Banner
const HealthcareIntegration: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <section className="bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-2xl p-8 shadow-xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div>
          <Badge className="mb-4 bg-white/20 text-white border-0">Integrated Care</Badge>
          <h2 className="text-3xl font-bold mb-4">Seamless Healthcare Experience</h2>
          <p className="text-lg mb-6 opacity-90">
            Connect with your healthcare providers, share equipment usage data, and get personalized recommendations for your recovery journey.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-300" />
              <span>Share usage data with your doctor</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-300" />
              <span>Get personalized equipment recommendations</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-300" />
              <span>Integrated with hospital discharge plans</span>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <Button
              onClick={() => navigate('/connect-doctor')}
              className="bg-white text-green-700 hover:bg-green-50 font-semibold"
            >
              Connect with Doctor
            </Button>
            <Button
              variant="outline"
              className="border-white text-white hover:bg-white/20"
            >
              Learn More
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
            <Users className="h-8 w-8 text-green-300 mb-2" />
            <h3 className="font-semibold">Doctor Consultations</h3>
            <p className="text-sm opacity-90">Virtual appointments available</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
            <Calendar className="h-8 w-8 text-green-300 mb-2" />
            <h3 className="font-semibold">Care Plans</h3>
            <p className="text-sm opacity-90">Personalized recovery plans</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
            <MessageCircle className="h-8 w-8 text-green-300 mb-2" />
            <h3 className="font-semibold">24/7 Support</h3>
            <p className="text-sm opacity-90">Medical guidance anytime</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
            <Shield className="h-8 w-8 text-green-300 mb-2" />
            <h3 className="font-semibold">Certified Equipment</h3>
            <p className="text-sm opacity-90">Hospital-grade quality</p>
          </div>
        </div>
      </div>
    </section>
  );
};

// Search Results Component to satisfy usage in the page
const SearchResults: React.FC<{
  searchQuery: string;
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
  onQuickView?: (equipment: Equipment) => void;
}> = ({ searchQuery, onAddToCart, onQuickView }) => {
  const query = searchQuery.toLowerCase().trim();
  if (!query) return null;

  const results = equipmentData.filter(e =>
    e.name.toLowerCase().includes(query) ||
    e.category.toLowerCase().includes(query) ||
    e.features.join(' ').toLowerCase().includes(query)
  );

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Search Results</h2>
          <p className="text-gray-600">Found {results.length} result(s) for "{searchQuery}"</p>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="p-6 bg-white rounded-lg shadow">
          <p className="text-gray-600">No equipment matches your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {results.map(item => (
            <EquipmentCard
              key={item.id}
              equipment={item}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView || (() => {})}
            />
          ))}
        </div>
      )}
    </section>
  );
};

// Enhanced Main Page Component
const MedicalEquipmentRentalPage: React.FC = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCartItems(prev => {
      const existingItem = prev.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prev.map(cartItem =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateCartItem = (id: string, quantity: number) => {
    if (quantity === 0) {
      setCartItems(prev => prev.filter(item => item.id !== id));
    } else {
      setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
    }
  };

  const handleQuickView = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setIsQuickViewOpen(true);
  };

  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col">
      <Navbar />

      <SearchHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedLocation={selectedLocation}
        onMapOpen={() => setIsMapOpen(true)}
        cartItemCount={cartItemCount}
        onCartOpen={() => setIsCartOpen(true)}
        onEmergencyClick={() => setIsEmergencyOpen(true)}
      />

      <main className="container mx-auto px-4 py-8 space-y-12 flex-1">
        <ServiceBanner />
        
        {searchQuery.trim() ? (
          <SearchResults searchQuery={searchQuery} onAddToCart={addToCart} />
        ) : (
          <>
            <CategorySection 
              title="Popular Equipment" 
              category="monitoring" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
            <CategorySection 
              title="Respiratory Care" 
              category="respiratory" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
            <CategorySection 
              title="Mobility Solutions" 
              category="mobility" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
            
            <HealthcareIntegration />
            
            <CategorySection 
              title="Hospital Beds & Furniture" 
              category="beds" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
            <CategorySection 
              title="Oxygen Therapy" 
              category="oxygen" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
            
            <CategorySection 
              title="Nutritional Supplies" 
              category="nutritional" 
              onAddToCart={addToCart}
              onQuickView={handleQuickView}
            />
          </>
        )}
      </main>

      {/* Modals */}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateItem={updateCartItem}
        total={cartTotal}
      />
      
      <MapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onLocationSelect={setSelectedLocation}
      />
      
      <EmergencyAssistance
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
      
      <QuickViewModal
        equipment={selectedEquipment}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        onAddToCart={addToCart}
      />

      <Footer />
    </div>
  );
};

export default MedicalEquipmentRentalPage;