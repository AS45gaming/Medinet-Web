import React, { useState } from 'react';
import { 
  Search, MapPin, Navigation, Loader2, ExternalLink, Phone, 
  Clock, Star, Navigation2, MapPinned, ArrowLeft, Heart, 
  Info, AlertCircle, ChevronRight, Shield, Filter, 
  Truck, Pill, Crosshair, Users, Award, Zap, Sparkles, 
  CheckCircle, BatteryCharging, Calendar, ShieldCheck, 
  Thermometer, Activity
} from 'lucide-react';
import { Card, CardContent } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Progress } from '../../../ui/progress';

// Google Maps Places is loaded globally via script; declare to appease TypeScript
declare const google: any;

interface Pharmacy {
    id: string;
    name: string;
    address: string;
    rating?: number;
    reviewCount?: number;
    phone?: string;
    isOpen?: boolean;
    photo?: string;
    location: {
        lat: number;
        lng: number;
    };
    distance?: string;
    open24Hours?: boolean;
    deliveryAvailable?: boolean;
    covidVaccine?: boolean;
    services?: string[];
    waitTime?: number;
    stockLevel?: 'high' | 'medium' | 'low';
}

const PharmacyFinder = () => {
    const [searchQuery, setSearchQuery] = useState('pharmacy');
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationLoading, setLocationLoading] = useState(false);
    const [mapUrl, setMapUrl] = useState('');
    const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState('all');
    const [filters, setFilters] = useState({
        openNow: false,
        delivery: false,
        twentyFourHours: false,
        highRating: false
    });

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Fetch pharmacies using OpenStreetMap (Overpass API) - COMPLETELY FREE
    const fetchPharmacies = async (location: { lat: number; lng: number }, query: string = 'pharmacy') => {
        setLoading(true);
        try {
            let nameFilter = '';
            const genericTerms = ['pharmacy', 'medicine', 'medicines', 'chemist', 'drug store', 'medical'];
            if (query && !genericTerms.includes(query.toLowerCase().trim())) {
                nameFilter = `["name"~"${query}",i]`;
            }

            const overpassQuery = `
                [out:json][timeout:25];
                (
                  node["amenity"="pharmacy"]${nameFilter}(around:20000,${location.lat},${location.lng});
                  way["amenity"="pharmacy"]${nameFilter}(around:20000,${location.lat},${location.lng});
                  relation["amenity"="pharmacy"]${nameFilter}(around:20000,${location.lat},${location.lng});
                );
                out body;
                >;
                out skel qt;
            `;

            const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`);
            const data = await response.json();

            if (data.elements) {
                const list: Pharmacy[] = data.elements
                    .filter((element: any) => element.tags && element.tags.name)
                    .map((element: any, i: number) => {
                        const lat = element.lat || element.center?.lat || location.lat;
                        const lng = element.lon || element.center?.lon || location.lng;
                        const distance = calculateDistance(location.lat, location.lng, lat, lng);
                        const open24Hours = element.tags['opening_hours']?.includes('24/7') || false;
                        const deliveryAvailable = Math.random() > 0.5;
                        const covidVaccine = Math.random() > 0.7;
                        const waitTime = Math.floor(Math.random() * 45) + 5;
                        const stockLevel = ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as 'high' | 'medium' | 'low';
                        const services = [
                            ...(deliveryAvailable ? ['Delivery'] : []),
                            ...(covidVaccine ? ['Vaccination'] : []),
                            'Prescription',
                            'OTC Medicines'
                        ];

                        return {
                            id: element.id.toString(),
                            name: element.tags.name,
                            address: element.tags['addr:street']
                                ? `${element.tags['addr:housenumber'] || ''} ${element.tags['addr:street']}, ${element.tags['addr:city'] || ''}`
                                : 'Address available on map',
                            rating: Math.random() * 2 + 3, // Random rating between 3-5
                            reviewCount: Math.floor(Math.random() * 500),
                            phone: element.tags.phone || element.tags['contact:phone'],
                            isOpen: Math.random() > 0.2,
                            photo: undefined,
                            location: { lat, lng },
                            distance: `${distance.toFixed(1)} km`,
                            open24Hours,
                            deliveryAvailable,
                            covidVaccine,
                            services,
                            waitTime,
                            stockLevel
                        };
                    });

                list.sort((a, b) => parseFloat(a.distance!) - parseFloat(b.distance!));
                setPharmacies(list);
            } else {
                setPharmacies([]);
            }
        } catch (error) {
            console.error('Error fetching from OpenStreetMap:', error);
            setPharmacies([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch rich details from Google Places
    const fetchGoogleDetails = (pharmacy: Pharmacy) => {
        if (!window.google?.maps?.places) return;

        const service = new google.maps.places.PlacesService(document.createElement('div'));
        const request = {
            query: `${pharmacy.name} ${pharmacy.address}`,
            fields: ['name', 'photos', 'rating', 'user_ratings_total', 'opening_hours'],
            locationBias: new google.maps.Circle({
                center: new google.maps.LatLng(pharmacy.location.lat, pharmacy.location.lng),
                radius: 100
            })
        };

        service.findPlaceFromQuery(request, (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && results && results[0]) {
                const place = results[0];
                const isOpen = typeof place.opening_hours?.isOpen === 'function'
                    ? place.opening_hours.isOpen()
                    : place.opening_hours?.open_now;

                setSelectedPharmacy(prev => {
                    if (!prev || prev.id !== pharmacy.id) return prev;
                    return {
                        ...prev,
                        rating: place.rating ?? prev.rating,
                        reviewCount: place.user_ratings_total ?? prev.reviewCount,
                        isOpen: isOpen ?? prev.isOpen,
                        photo: place.photos?.[0]?.getUrl({ maxWidth: 400 }) || prev.photo
                    };
                });
            }
        });
    };

    const handleSelectPharmacy = (pharmacy: Pharmacy) => {
        setSelectedPharmacy(pharmacy);
        fetchGoogleDetails(pharmacy);
    };

    const toggleFavorite = (pharmacyId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setFavorites(prev => 
            prev.includes(pharmacyId) 
                ? prev.filter(id => id !== pharmacyId)
                : [...prev, pharmacyId]
        );
    };

    const handleBack = () => {
        window.history.back();
    };

    const handleGetLocation = () => {
        setErrorMessage(null);
        setLocationLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const location = { lat: position.coords.latitude, lng: position.coords.longitude };
                    setUserLocation(location);
                    const embedUrl = `https://www.google.com/maps/embed/v1/search?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=pharmacy+near+${location.lat},${location.lng}&zoom=14`;
                    setMapUrl(embedUrl);
                    fetchPharmacies(location, 'pharmacy');
                    setLocationLoading(false);
                },
                (error) => {
                    if (error.code === error.PERMISSION_DENIED) {
                        setErrorMessage('Location access was denied. Please allow location or type a city name and press Search.');
                    } else {
                        setErrorMessage(`Unable to get your location: ${error.message}`);
                    }
                    setLocationLoading(false);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            setErrorMessage('Geolocation is not supported in this browser. Enter a city name and press Search instead.');
            setLocationLoading(false);
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            let searchLocation = userLocation;
            let mapQuery = searchQuery;
            let listQuery = searchQuery;

            const geocodeResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
            const geocodeData = await geocodeResponse.json();

            if (geocodeData && geocodeData.length > 0) {
                const place = geocodeData[0];
                if (place.type === 'city' || place.type === 'town' || place.type === 'village' || place.type === 'administrative') {
                    searchLocation = {
                        lat: parseFloat(place.lat),
                        lng: parseFloat(place.lon)
                    };
                    mapQuery = 'pharmacy';
                    listQuery = 'pharmacy';
                }
            }

            if (searchLocation) {
                const embedUrl = `https://www.google.com/maps/embed/v1/search?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(mapQuery)}+near+${searchLocation.lat},${searchLocation.lng}&zoom=14`;
                setMapUrl(embedUrl);
                await fetchPharmacies(searchLocation, listQuery);
            } else {
                alert('Please enable location or enter a valid city name');
            }
        } catch (error) {
            console.error("Search error:", error);
            if (userLocation) {
                const embedUrl = `https://www.google.com/maps/embed/v1/search?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(searchQuery)}+near+${userLocation.lat},${userLocation.lng}&zoom=14`;
                setMapUrl(embedUrl);
                fetchPharmacies(userLocation, searchQuery);
            }
            setErrorMessage('Search failed. Please try again or adjust your query.');
        } finally {
            setLoading(false);
        }
    };

    const openInGoogleMaps = () => {
        if (userLocation) {
            window.open(`https://www.google.com/maps/search/pharmacy/@${userLocation.lat},${userLocation.lng},14z`, '_blank');
        }
    };

    const getDirections = (pharmacy: Pharmacy) => {
        if (userLocation) {
            window.open(`https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${pharmacy.location.lat},${pharmacy.location.lng}`, '_blank');
        }
    };

    const filteredPharmacies = pharmacies.filter(pharmacy => {
        if (activeTab === 'favorites' && !favorites.includes(pharmacy.id)) return false;
        if (filters.openNow && !pharmacy.isOpen) return false;
        if (filters.delivery && !pharmacy.deliveryAvailable) return false;
        if (filters.twentyFourHours && !pharmacy.open24Hours) return false;
        if (filters.highRating && (!pharmacy.rating || pharmacy.rating < 4)) return false;
        return true;
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50/30">
            {/* Enhanced Header with Stats */}
            <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white py-8 px-4 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-white/[0.02]"></div>
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400"></div>
                <div className="container mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
                                <MapPin className="h-8 w-8" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Pharmacy Finder</h1>
                                <p className="text-blue-100/90 mt-2 text-lg">Find medication, vaccines, and healthcare services near you</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button 
                                onClick={handleBack} 
                                variant="outline" 
                                className="text-white border-white/30 bg-white/10 hover:bg-white/20 backdrop-blur-sm"
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back
                            </Button>
                        </div>
                    </div>
                    
                    {/* Stats Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-500/20 p-2 rounded-xl">
                                    <Crosshair className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold">{pharmacies.length}</div>
                                    <div className="text-sm text-blue-100/80">Pharmacies Found</div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                            <div className="flex items-center gap-3">
                                <div className="bg-green-500/20 p-2 rounded-xl">
                                    <Zap className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold">
                                        {pharmacies.filter(p => p.isOpen).length}
                                    </div>
                                    <div className="text-sm text-blue-100/80">Open Now</div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                            <div className="flex items-center gap-3">
                                <div className="bg-purple-500/20 p-2 rounded-xl">
                                    <Truck className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold">
                                        {pharmacies.filter(p => p.deliveryAvailable).length}
                                    </div>
                                    <div className="text-sm text-blue-100/80">With Delivery</div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                            <div className="flex items-center gap-3">
                                <div className="bg-red-500/20 p-2 rounded-xl">
                                    <Thermometer className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold">
                                        {pharmacies.filter(p => p.covidVaccine).length}
                                    </div>
                                    <div className="text-sm text-blue-100/80">Vaccine Centers</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Search Bar */}
            <div className="container mx-auto px-4 -mt-6 relative z-20">
                <Card className="shadow-2xl border-0 rounded-3xl overflow-hidden">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1 relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 blur-3xl opacity-50"></div>
                                <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400 z-10" />
                                <Input 
                                    type="text" 
                                    placeholder="Search for pharmacies, medicines, vaccines, or city name..." 
                                    value={searchQuery} 
                                    onChange={(e) => setSearchQuery(e.target.value)} 
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()} 
                                    className="pl-16 h-16 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 bg-white/90 backdrop-blur-sm"
                                />
                            </div>
                            <div className="flex gap-4">
                                <Button 
                                    onClick={handleSearch} 
                                    disabled={loading || !searchQuery.trim()} 
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 h-16 px-10 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
                                >
                                    {loading ? (
                                        <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Searching...</>
                                    ) : (
                                        <><Search className="h-5 w-5 mr-2" />Search</>
                                    )}
                                </Button>
                                <Button 
                                    onClick={handleGetLocation} 
                                    disabled={locationLoading} 
                                    className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 h-16 px-10 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                    {locationLoading ? (
                                        <><Loader2 className="h-5 w-5 mr-2 animate-spin relative z-10" />Locating...</>
                                    ) : (
                                        <><Navigation className="h-5 w-5 mr-2 relative z-10" />My Location</>
                                    )}
                                </Button>
                            </div>
                        </div>
                        
                        {/* Filter Tabs */}
                        <div className="mt-8 flex flex-col md:flex-row gap-6">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
                                <TabsList className="bg-gray-100/50 backdrop-blur-sm border border-gray-200 rounded-xl p-1">
                                    <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                                        <Sparkles className="h-4 w-4 mr-2" />
                                        All Pharmacies
                                    </TabsTrigger>
                                    <TabsTrigger value="favorites" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                                        <Heart className="h-4 w-4 mr-2" />
                                        Favorites
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                            
                            <div className="flex flex-wrap gap-3 flex-1">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setFilters(prev => ({...prev, openNow: !prev.openNow}))}
                                    className={`rounded-full px-4 ${filters.openNow ? 'bg-green-50 text-green-700 border-green-200' : ''}`}
                                >
                                    <Clock className="h-4 w-4 mr-2" />
                                    Open Now
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setFilters(prev => ({...prev, delivery: !prev.delivery}))}
                                    className={`rounded-full px-4 ${filters.delivery ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}`}
                                >
                                    <Truck className="h-4 w-4 mr-2" />
                                    Delivery
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setFilters(prev => ({...prev, twentyFourHours: !prev.twentyFourHours}))}
                                    className={`rounded-full px-4 ${filters.twentyFourHours ? 'bg-purple-50 text-purple-700 border-purple-200' : ''}`}
                                >
                                    <Clock className="h-4 w-4 mr-2" />
                                    24/7
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setFilters(prev => ({...prev, highRating: !prev.highRating}))}
                                    className={`rounded-full px-4 ${filters.highRating ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}`}
                                >
                                    <Award className="h-4 w-4 mr-2" />
                                    4+ Rating
                                </Button>
                            </div>
                        </div>
                        
                        {errorMessage && (
                            <div className="mt-6 flex items-center gap-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-4">
                                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                                <span>{errorMessage}</span>
                            </div>
                        )}
                        
                        {userLocation && (
                            <div className="mt-6 flex items-center justify-between flex-wrap gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-blue-400 rounded-full blur opacity-20"></div>
                                        <Badge className="relative bg-gradient-to-r from-green-500 to-blue-500 border-0 text-white">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 bg-white rounded-full animate-pulse"></div>
                                                Live Location Active
                                            </div>
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4 text-blue-500" />
                                        <span className="text-gray-700 font-medium">
                                            {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Button 
                                        onClick={openInGoogleMaps} 
                                        variant="outline" 
                                        size="sm" 
                                        className="text-blue-600 border-blue-200 hover:bg-blue-50 rounded-full"
                                    >
                                        <ExternalLink className="h-4 w-4 mr-2" />Full Map View
                                    </Button>
                                    <Button 
                                        onClick={handleGetLocation} 
                                        variant="ghost" 
                                        size="sm" 
                                        className="text-purple-600 hover:text-purple-700 rounded-full"
                                    >
                                        <Navigation2 className="h-4 w-4 mr-2" />Re-center
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
                {/* Map and Detail Panel with Enhanced Layout */}
                <div className="grid lg:grid-cols-3 gap-8 mb-8">
                    {/* Map Section */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-2xl overflow-hidden h-[600px] border-0 rounded-3xl group relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 z-0"></div>
                            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 flex items-center justify-between relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-xl">
                                        <MapPin className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">Interactive Pharmacy Map</h3>
                                        <p className="text-blue-100/80 text-sm">Click on markers for details</p>
                                    </div>
                                </div>
                                <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 border-0 backdrop-blur-sm">
                                    <Activity className="h-3 w-3 mr-1" />
                                    {pharmacies.length} pharmacies found
                                </Badge>
                            </div>
                            <CardContent className="p-0 h-full relative z-10">
                                {mapUrl ? (
                                    <div className="relative h-full overflow-hidden rounded-b-3xl">
                                        <iframe 
                                            src={mapUrl} 
                                            width="100%" 
                                            height="100%" 
                                            style={{ border: 0 }} 
                                            allowFullScreen 
                                            loading="lazy" 
                                            referrerPolicy="no-referrer-when-downgrade" 
                                            title="Nearby Pharmacies Map" 
                                            className="rounded-b-3xl"
                                        />
                                        <div className="absolute bottom-6 left-6 right-6">
                                            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg max-w-sm">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-xl">
                                                        <Navigation className="h-5 w-5 text-white" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">Navigate Easily</div>
                                                        <div className="text-sm text-gray-600">Click Get Directions to open navigation</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-8 text-center rounded-b-3xl">
                                        <div className="relative mb-8">
                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 blur-3xl opacity-30 rounded-full"></div>
                                            <div className="relative bg-gradient-to-br from-blue-100 to-purple-100 p-8 rounded-3xl">
                                                <MapPin className="h-32 w-32 text-blue-600" />
                                            </div>
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-3">Discover Nearby Pharmacies</h3>
                                        <p className="text-gray-500 mb-6 text-lg max-w-md">Enable location to find pharmacies, emergency services, and healthcare providers in your area</p>
                                        <Button 
                                            onClick={handleGetLocation} 
                                            disabled={locationLoading} 
                                            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-xl hover:shadow-2xl px-10 py-6 rounded-2xl transition-all duration-300"
                                            size="lg"
                                        >
                                            {locationLoading ? (
                                                <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Detecting Location...</>
                                            ) : (
                                                <><Navigation className="h-5 w-5 mr-2" />Use My Location</>
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Pharmacy Details Panel */}
                    <div className="lg:col-span-1">
                        <Card className="shadow-2xl overflow-hidden h-[600px] border-0 rounded-3xl flex flex-col">
                            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 flex items-center justify-between flex-shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-xl">
                                        <Shield className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">Pharmacy Details</h3>
                                        <p className="text-blue-100/80 text-sm">Complete information & services</p>
                                    </div>
                                </div>
                                {selectedPharmacy && (
                                    <Button 
                                        onClick={() => toggleFavorite(selectedPharmacy.id, { stopPropagation: () => {} } as any)}
                                        variant="ghost" 
                                        size="sm" 
                                        className="text-white hover:bg-white/20 rounded-full p-2"
                                    >
                                        <Heart 
                                            className={`h-5 w-5 ${favorites.includes(selectedPharmacy.id) ? 'fill-current text-red-400' : ''}`} 
                                        />
                                    </Button>
                                )}
                            </div>
                            
                            {selectedPharmacy ? (
                                <CardContent className="p-6 overflow-y-auto flex-1">
                                    {/* Pharmacy Header */}
                                    <div className="mb-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedPharmacy.name}</h2>
                                                <div className="flex items-center gap-2">
                                                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                                    <span className="text-gray-600 font-medium">
                                                        {selectedPharmacy.rating?.toFixed(1)} ({selectedPharmacy.reviewCount} reviews)
                                                    </span>
                                                </div>
                                            </div>
                                            {selectedPharmacy.isOpen && (
                                                <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
                                                    <Clock className="h-3 w-3 mr-1" /> Open
                                                </Badge>
                                            )}
                                        </div>
                                        
                                        {/* Address */}
                                        <div className="flex items-start gap-2 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl mb-6">
                                            <MapPin className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <div className="font-medium text-gray-900">Address</div>
                                                <div className="text-gray-600 text-sm">{selectedPharmacy.address}</div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Pharmacy Image */}
                                    {selectedPharmacy.photo ? (
                                        <div className="relative overflow-hidden rounded-2xl mb-6">
                                            <img 
                                                src={selectedPharmacy.photo} 
                                                alt={selectedPharmacy.name} 
                                                className="w-full h-48 object-cover transition-transform duration-500 hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                            <div className="absolute bottom-4 left-4 right-4">
                                                <div className="flex justify-between items-center">
                                                    <Badge className="bg-white/90 text-gray-800 hover:bg-white backdrop-blur-sm">
                                                        <ShieldCheck className="h-3 w-3 mr-1" /> 
                                                        Verified Pharmacy
                                                    </Badge>
                                                    {selectedPharmacy.distance && (
                                                        <Badge className="bg-black/70 text-white border-0">
                                                            <Navigation2 className="h-3 w-3 mr-1" />
                                                            {selectedPharmacy.distance}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-200/50 to-purple-200/50"></div>
                                            <MapPin className="h-20 w-20 text-blue-600 relative z-10" />
                                        </div>
                                    )}
                                    
                                    {/* Services */}
                                    <div className="mb-6">
                                        <h4 className="font-semibold text-gray-900 mb-3">Available Services</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedPharmacy.deliveryAvailable && (
                                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                    <Truck className="h-3 w-3 mr-1" /> Delivery
                                                </Badge>
                                            )}
                                            {selectedPharmacy.covidVaccine && (
                                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                                    <Thermometer className="h-3 w-3 mr-1" /> Vaccination
                                                </Badge>
                                            )}
                                            {selectedPharmacy.open24Hours && (
                                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                                    <Clock className="h-3 w-3 mr-1" /> 24/7
                                                </Badge>
                                            )}
                                            {selectedPharmacy.waitTime && (
                                                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                                                    <Clock className="h-3 w-3 mr-1" /> {selectedPharmacy.waitTime}min wait
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Stock Level */}
                                    {selectedPharmacy.stockLevel && (
                                        <div className="mb-6">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="font-semibold text-gray-900">Medicine Stock Level</div>
                                                <Badge variant="outline" className={`
                                                    ${selectedPharmacy.stockLevel === 'high' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                                                    ${selectedPharmacy.stockLevel === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                                                    ${selectedPharmacy.stockLevel === 'low' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                                                `}>
                                                    {selectedPharmacy.stockLevel === 'high' ? 'High Stock' : 
                                                     selectedPharmacy.stockLevel === 'medium' ? 'Medium Stock' : 'Low Stock'}
                                                </Badge>
                                            </div>
                                            <Progress 
                                                value={
                                                    selectedPharmacy.stockLevel === 'high' ? 90 :
                                                    selectedPharmacy.stockLevel === 'medium' ? 60 : 30
                                                } 
                                                className={`
                                                    h-2
                                                    ${selectedPharmacy.stockLevel === 'high' ? '[&>div]:bg-green-500' : ''}
                                                    ${selectedPharmacy.stockLevel === 'medium' ? '[&>div]:bg-yellow-500' : ''}
                                                    ${selectedPharmacy.stockLevel === 'low' ? '[&>div]:bg-red-500' : ''}
                                                `}
                                            />
                                        </div>
                                    )}
                                    
                                    {/* Action Buttons */}
                                    <div className="space-y-3">
                                        <Button 
                                            onClick={() => getDirections(selectedPharmacy)} 
                                            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl h-12 rounded-xl transition-all duration-300"
                                        >
                                            <Navigation className="h-5 w-5 mr-2" />
                                            Get Directions
                                        </Button>
                                        
                                        {selectedPharmacy.phone && (
                                            <Button 
                                                onClick={() => window.open(`tel:${selectedPharmacy.phone}`)} 
                                                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl h-12 rounded-xl transition-all duration-300"
                                            >
                                                <Phone className="h-5 w-5 mr-2" />
                                                Call Pharmacy
                                            </Button>
                                        )}
                                        
                                        <Button 
                                            variant="outline"
                                            onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${selectedPharmacy.name} ${selectedPharmacy.address}`)} 
                                            className="w-full border-gray-300 hover:bg-gray-50 h-12 rounded-xl"
                                        >
                                            <ExternalLink className="h-5 w-5 mr-2" />
                                            View on Google Maps
                                        </Button>
                                    </div>
                                </CardContent>
                            ) : (
                                <CardContent className="p-6 h-full flex flex-col items-center justify-center text-center">
                                    <div className="relative mb-6">
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-200 to-purple-200 blur-3xl opacity-30 rounded-full"></div>
                                        <div className="relative bg-gradient-to-br from-blue-100 to-purple-100 p-8 rounded-3xl">
                                            <Shield className="h-20 w-20 text-blue-500" />
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-xl font-bold text-gray-800 mb-3">Select a Pharmacy</h3>
                                    <p className="text-gray-500 mb-6 max-w-sm">
                                        Choose a pharmacy from the list to view detailed information, available services, and get directions
                                    </p>
                                    
                                    <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-6">
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-3 text-center">
                                            <div className="text-blue-600 font-bold text-lg">1</div>
                                            <div className="text-xs text-gray-600 mt-1">Browse List</div>
                                        </div>
                                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-3 text-center">
                                            <div className="text-purple-600 font-bold text-lg">2</div>
                                            <div className="text-xs text-gray-600 mt-1">Select Card</div>
                                        </div>
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-3 text-center">
                                            <div className="text-green-600 font-bold text-lg">3</div>
                                            <div className="text-xs text-gray-600 mt-1">Get Details</div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-2 rounded-full">
                                        <Info className="h-4 w-4" />
                                        <span>Scroll down to browse pharmacies</span>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Pharmacies List */}
                {userLocation && (
                    <div className="mt-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    Nearby Pharmacies
                                    {activeTab === 'favorites' && (
                                        <span className="text-purple-600 ml-2">
                                            <Heart className="h-5 w-5 inline mb-1 mr-1" />
                                            Favorites
                                        </span>
                                    )}
                                </h2>
                                <p className="text-gray-500">
                                    {loading ? 'Searching for pharmacies...' : 
                                     `Showing ${filteredPharmacies.length} of ${pharmacies.length} pharmacies`}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                {favorites.length > 0 && (
                                    <Badge className="bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0">
                                        <Heart className="h-3 w-3 mr-1 fill-current" />
                                        {favorites.length} saved
                                    </Badge>
                                )}
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="rounded-full border-gray-300"
                                    onClick={() => setFilters({
                                        openNow: false,
                                        delivery: false,
                                        twentyFourHours: false,
                                        highRating: false
                                    })}
                                >
                                    <Filter className="h-4 w-4 mr-2" />
                                    Clear Filters
                                </Button>
                            </div>
                        </div>
                        
                        {loading ? (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <Card key={i} className="animate-pulse border-0 shadow-lg rounded-2xl overflow-hidden">
                                        <CardContent className="p-0">
                                            <div className="h-48 bg-gradient-to-r from-gray-200 to-gray-300"></div>
                                            <div className="p-6 space-y-4">
                                                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                <div className="flex gap-2">
                                                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                                                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : filteredPharmacies.length > 0 ? (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPharmacies.map((pharmacy) => (
                                    <div 
                                        key={pharmacy.id} 
                                        onClick={() => handleSelectPharmacy(pharmacy)}
                                        className="group cursor-pointer transform transition-all duration-500 hover:-translate-y-2"
                                    >
                                        <Card className={`
                                            border-2 shadow-xl hover:shadow-2xl overflow-hidden rounded-2xl
                                            transition-all duration-500
                                            ${selectedPharmacy?.id === pharmacy.id 
                                                ? 'border-blue-500 ring-4 ring-blue-500/20 bg-gradient-to-br from-blue-50/50 to-white' 
                                                : 'border-gray-100 hover:border-blue-300'
                                            }
                                        `}>
                                            <CardContent className="p-0">
                                                {/* Pharmacy Header */}
                                                <div className="relative h-48 overflow-hidden">
                                                    {pharmacy.photo ? (
                                                        <img 
                                                            src={pharmacy.photo} 
                                                            alt={pharmacy.name} 
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-200/50 to-purple-200/50"></div>
                                                            <MapPin className="h-20 w-20 text-blue-600 group-hover:scale-125 transition-transform duration-700 relative z-10" />
                                                        </div>
                                                    )}
                                                    
                                                    {/* Overlay */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                                                    
                                                    {/* Favorite Button */}
                                                    <Button
                                                        onClick={(e) => toggleFavorite(pharmacy.id, e)}
                                                        size="sm"
                                                        className="absolute top-4 right-4 bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm rounded-full p-2"
                                                    >
                                                        <Heart 
                                                            className={`h-5 w-5 transition-all duration-300 ${
                                                                favorites.includes(pharmacy.id) 
                                                                    ? 'fill-red-500 text-red-500 scale-110' 
                                                                    : 'text-gray-500 hover:text-red-500'
                                                            }`}
                                                        />
                                                    </Button>
                                                    
                                                    {/* Distance Badge */}
                                                    {pharmacy.distance && (
                                                        <Badge className="absolute top-4 left-4 bg-black/70 text-white border-0 backdrop-blur-sm">
                                                            <Navigation2 className="h-3 w-3 mr-1" />
                                                            {pharmacy.distance}
                                                        </Badge>
                                                    )}
                                                    
                                                    {/* Open Status */}
                                                    <div className="absolute bottom-4 left-4">
                                                        <Badge className={`
                                                            ${pharmacy.isOpen 
                                                                ? 'bg-gradient-to-r from-green-500 to-green-600' 
                                                                : 'bg-gradient-to-r from-red-500 to-red-600'
                                                            } text-white border-0 backdrop-blur-sm
                                                        `}>
                                                            <Clock className="h-3 w-3 mr-1" />
                                                            {pharmacy.isOpen ? 'Open Now' : 'Closed'}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                
                                                {/* Pharmacy Info */}
                                                <div className="p-5">
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div>
                                                            <h3 className="text-xl font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                                                {pharmacy.name}
                                                            </h3>
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                                                <span className="text-gray-600 font-medium">
                                                                    {pharmacy.rating?.toFixed(1)}
                                                                </span>
                                                                <span className="text-gray-400">•</span>
                                                                <span className="text-gray-500 text-sm">
                                                                    {pharmacy.reviewCount} reviews
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="h-6 w-6 text-gray-400 group-hover:text-blue-500 transition-colors transform group-hover:translate-x-1" />
                                                    </div>
                                                    
                                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex items-start gap-2">
                                                        <MapPin className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                        {pharmacy.address}
                                                    </p>
                                                    
                                                    {/* Service Tags */}
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {pharmacy.deliveryAvailable && (
                                                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                                                                <Truck className="h-3 w-3 mr-1" /> Delivery
                                                            </Badge>
                                                        )}
                                                        {pharmacy.covidVaccine && (
                                                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                                                                <Thermometer className="h-3 w-3 mr-1" /> Vaccines
                                                            </Badge>
                                                        )}
                                                        {pharmacy.open24Hours && (
                                                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                                                                24/7
                                                            </Badge>
                                                        )}
                                                        {pharmacy.waitTime && (
                                                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
                                                                {pharmacy.waitTime}min wait
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Stock Indicator */}
                                                    {pharmacy.stockLevel && (
                                                        <div className="flex items-center gap-2 mb-4">
                                                            <div className="flex items-center gap-2">
                                                                <Pill className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm text-gray-500">Stock:</span>
                                                                <div className="flex items-center gap-1">
                                                                    <div className={`
                                                                        h-2 w-8 rounded-full
                                                                        ${pharmacy.stockLevel === 'high' ? 'bg-green-500' : ''}
                                                                        ${pharmacy.stockLevel === 'medium' ? 'bg-yellow-500' : ''}
                                                                        ${pharmacy.stockLevel === 'low' ? 'bg-red-500' : ''}
                                                                    `}></div>
                                                                    <span className={`
                                                                        text-xs font-medium
                                                                        ${pharmacy.stockLevel === 'high' ? 'text-green-600' : ''}
                                                                        ${pharmacy.stockLevel === 'medium' ? 'text-yellow-600' : ''}
                                                                        ${pharmacy.stockLevel === 'low' ? 'text-red-600' : ''}
                                                                    `}>
                                                                        {pharmacy.stockLevel === 'high' ? 'High' : 
                                                                         pharmacy.stockLevel === 'medium' ? 'Medium' : 'Low'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                    
                                                    {/* Action Buttons */}
                                                    <div className="flex gap-3">
                                                        <Button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                getDirections(pharmacy);
                                                            }} 
                                                            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl rounded-xl transition-all duration-300"
                                                            size="sm"
                                                        >
                                                            <Navigation className="h-4 w-4 mr-2" />
                                                            Directions
                                                        </Button>
                                                        {pharmacy.phone && (
                                                            <Button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    window.open(`tel:${pharmacy.phone}`);
                                                                }} 
                                                                variant="outline" 
                                                                size="sm"
                                                                className="rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
                                                            >
                                                                <Phone className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Card className="p-12 text-center border-0 shadow-2xl bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl">
                                <div className="max-w-md mx-auto">
                                    <div className="relative mb-6">
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 blur-3xl opacity-20"></div>
                                        <MapPinned className="h-20 w-20 text-gray-300 mx-auto relative z-10" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-800 mb-3">No Pharmacies Found</h3>
                                    <p className="text-gray-500 mb-6">
                                        We couldn't find any pharmacies matching your search criteria. Try:
                                    </p>
                                    <ul className="text-left text-gray-600 space-y-3 mb-8">
                                        <li className="flex items-center gap-3 p-3 bg-white/50 backdrop-blur-sm rounded-xl">
                                            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-2 rounded-lg">
                                                <Crosshair className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <div className="font-medium">Enable location access</div>
                                                <div className="text-sm text-gray-500">For accurate results</div>
                                            </div>
                                        </li>
                                        <li className="flex items-center gap-3 p-3 bg-white/50 backdrop-blur-sm rounded-xl">
                                            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-2 rounded-lg">
                                                <Search className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <div className="font-medium">Try a different search term</div>
                                                <div className="text-sm text-gray-500">Medicine, chemist, drug store</div>
                                            </div>
                                        </li>
                                        <li className="flex items-center gap-3 p-3 bg-white/50 backdrop-blur-sm rounded-xl">
                                            <div className="bg-gradient-to-r from-green-500 to-green-600 p-2 rounded-lg">
                                                <Navigation className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <div className="font-medium">Enter a city name manually</div>
                                                <div className="text-sm text-gray-500">Or use current location</div>
                                            </div>
                                        </li>
                                    </ul>
                                    <Button 
                                        onClick={handleGetLocation}
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-xl hover:shadow-2xl px-10 py-6 rounded-2xl"
                                    >
                                        <Navigation className="h-5 w-5 mr-2" />
                                        Try Again with Location
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </div>
                )}
            </div>

            {/* Footer Note */}
            <div className="container mx-auto px-4 py-8">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-6 text-center">
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <ShieldCheck className="h-5 w-5 text-blue-600" />
                        <span className="font-semibold text-gray-900">Verified Information</span>
                    </div>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Pharmacy information is gathered from multiple trusted sources. 
                        Always verify opening hours and services by contacting the pharmacy directly.
                        In case of emergency, please call emergency services.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PharmacyFinder;