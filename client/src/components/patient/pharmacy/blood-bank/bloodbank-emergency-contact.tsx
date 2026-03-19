import { Card, CardContent, CardHeader, CardTitle } from "../../../../ui/card";
import { Button } from "../../../../ui/button";
import { Phone, MapPin, Clock, Mail, Ambulance, AlertTriangle, HeartPulse, MessageCircle, Zap, Shield, Users, Target, X, CheckCircle, Info, Navigation, Loader2 } from "lucide-react";
import { Badge } from "../../../../ui/badge";
import { Textarea } from "../../../../ui/textarea";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../../../ui/dialog";
import axios from "axios";
import { Progress } from "../../../../ui/progress";

const EmergencyContact = () => {
  const [urgencyLevel, setUrgencyLevel] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [emergencyDetails, setEmergencyDetails] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showHospitalsDialog, setShowHospitalsDialog] = useState(false);
  const [nearbyHospitals, setNearbyHospitals] = useState<any[]>([]);
  const [nearbyBloodBanks, setNearbyBloodBanks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [canSendAlert, setCanSendAlert] = useState(true);
  const [alertEligibility, setAlertEligibility] = useState<any>(null);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientLocation, setPatientLocation] = useState("");
  const [searchProgress, setSearchProgress] = useState(0);
  const [searching, setSearching] = useState(false);

  // Bhubaneswar city center coordinates (Bhubaneswar Railway Station area)
  const BHUBANESWAR_CENTER = { lat: 20.2961, lng: 85.8245 };
  const BHUBANESWAR_LABEL = "Bhubaneswar City Center";

  // Search radii
  const HOSPITAL_RADIUS_KM = 10; // 10km for hospitals (covers most of Bhubaneswar)
  const BLOOD_BANK_RADIUS_KM = 15; // 15km for blood banks (covers greater Bhubaneswar area)

  // Comprehensive Bhubaneswar Hospitals Database
  const BHUBANESWAR_HOSPITALS = [
    // Major Government Hospitals
    {
      name: "AIIMS Bhubaneswar",
      address: "Sijua, Patrapada, Bhubaneswar, Odisha 751019",
      phone: "0674-2476789",
      coordinates: { lat: 20.2390, lng: 85.7794 },
      type: "Government",
      emergency: true,
      ambulance: "108",
      beds: 1000,
      specialties: ["Multi-Specialty", "Trauma", "Emergency"]
    },
    {
      name: "Capital Hospital",
      address: "Unit 6, Kharvela Nagar, Bhubaneswar, Odisha 751001",
      phone: "0674-2391983",
      coordinates: { lat: 20.2969, lng: 85.8242 },
      type: "Government",
      emergency: true,
      ambulance: "108",
      beds: 750,
      specialties: ["General", "Emergency", "Trauma"]
    },
    {
      name: "SUM Ultimate Medical College & Hospital",
      address: "Kalinga Nagar, Bhubaneswar, Odisha 751003",
      phone: "0674-2386000",
      coordinates: { lat: 20.2685, lng: 85.7820 },
      type: "Private",
      emergency: true,
      ambulance: "0674-2386000",
      beds: 1500,
      specialties: ["Multi-Specialty", "Cardiology", "Neurology"]
    },
    {
      name: "KIMS (Kalinga Institute of Medical Sciences)",
      address: "KIIT University, Campus 5, Patia, Bhubaneswar, Odisha 751024",
      phone: "0674-2725113",
      coordinates: { lat: 20.3553, lng: 85.8175 },
      type: "Private",
      emergency: true,
      ambulance: "0674-2725113",
      beds: 1200,
      specialties: ["Multi-Specialty", "Cardiac Sciences", "Neurosciences"]
    },
    {
      name: "Apollo Hospitals Bhubaneswar",
      address: "Plot No 251, Old Sainik School Road, Bhubaneswar, Odisha 751005",
      phone: "0674-6661010",
      coordinates: { lat: 20.3056, lng: 85.8242 },
      type: "Private",
      emergency: true,
      ambulance: "1066",
      beds: 500,
      specialties: ["Cardiology", "Neurology", "Orthopedics"]
    },
    {
      name: "AMRI Hospitals Bhubaneswar",
      address: "Khandagiri, Bhubaneswar, Odisha 751030",
      phone: "0674-6666600",
      coordinates: { lat: 20.2563, lng: 85.7894 },
      type: "Private",
      emergency: true,
      ambulance: "0674-6666600",
      beds: 400,
      specialties: ["Cardiology", "Neurosciences", "Gastroenterology"]
    },
    {
      name: "Hi-Tech Medical College & Hospital",
      address: "Rasulgarh, Bhubaneswar, Odisha 751010",
      phone: "0674-2371406",
      coordinates: { lat: 20.2988, lng: 85.8680 },
      type: "Private",
      emergency: true,
      ambulance: "0674-2371406",
      beds: 600,
      specialties: ["General Medicine", "Surgery", "Pediatrics"]
    },
    {
      name: "CARE Hospitals Bhubaneswar",
      address: "Nayapalli, Bhubaneswar, Odisha 751015",
      phone: "0674-6665000",
      coordinates: { lat: 20.2889, lng: 85.8316 },
      type: "Private",
      emergency: true,
      ambulance: "0674-6665000",
      beds: 350,
      specialties: ["Cardiology", "Orthopedics", "Urology"]
    },
    {
      name: "Aditya Care Hospital",
      address: "Saheed Nagar, Bhubaneswar, Odisha 751007",
      phone: "0674-2540002",
      coordinates: { lat: 20.3032, lng: 85.8415 },
      type: "Private",
      emergency: true,
      specialties: ["Cardiology", "Nephrology", "Neuro Surgery"]
    },
    {
      name: "City Hospital",
      address: "Ashok Nagar, Bhubaneswar, Odisha 751009",
      phone: "0674-2533366",
      coordinates: { lat: 20.2915, lng: 85.8445 },
      type: "Private",
      emergency: true,
      specialties: ["General Medicine", "Surgery", "Maternity"]
    },
    {
      name: "Neo Alpha Critical Care Hospital",
      address: "Chandrasekharpur, Bhubaneswar, Odisha 751016",
      phone: "0674-2742222",
      coordinates: { lat: 20.3445, lng: 85.8123 },
      type: "Private",
      emergency: true,
      specialties: ["Critical Care", "Cardiology", "Neurology"]
    },
    {
      name: "Sun Hospital",
      address: "Jayadev Vihar, Bhubaneswar, Odisha 751013",
      phone: "0674-2300800",
      coordinates: { lat: 20.2998, lng: 85.8289 },
      type: "Private",
      emergency: true,
      specialties: ["Orthopedics", "General Surgery", "Urology"]
    }
  ];

  // Comprehensive Bhubaneswar Blood Banks Database
  const BHUBANESWAR_BLOOD_BANKS = [
    {
      name: "Indian Red Cross Society Blood Bank",
      address: "Red Cross Bhawan, Unit 6, Bhubaneswar, Odisha 751001",
      phone: "0674-2531979",
      coordinates: { lat: 20.2961, lng: 85.8245 },
      type: "Government",
      hours: "24 Hours",
      bloodComponents: ["Whole Blood", "PRBC", "FFP", "Platelets"],
      emergency: true
    },
    {
      name: "Capital Hospital Blood Bank",
      address: "Capital Hospital Campus, Unit 6, Bhubaneswar, Odisha 751001",
      phone: "0674-2391983",
      coordinates: { lat: 20.2969, lng: 85.8242 },
      type: "Government",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["Whole Blood", "PRBC", "FFP", "Platelets"]
    },
    {
      name: "AIIMS Bhubaneswar Blood Bank",
      address: "AIIMS Campus, Sijua, Patrapada, Bhubaneswar, Odisha 751019",
      phone: "0674-2476789",
      coordinates: { lat: 20.2390, lng: 85.7794 },
      type: "Government",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["All Components", "Apheresis"]
    },
    {
      name: "SUM Hospital Blood Bank",
      address: "IMS & SUM Hospital, Kalinga Nagar, Bhubaneswar, Odisha 751003",
      phone: "0674-2386000",
      coordinates: { lat: 20.2685, lng: 85.7820 },
      type: "Medical College",
      hours: "24/7",
      emergency: true,
      bloodComponents: ["All Components", "Apheresis"]
    },
    {
      name: "KIMS Blood Bank",
      address: "KIMS Hospital Campus, KIIT University, Patia, Bhubaneswar, Odisha 751024",
      phone: "0674-2725113",
      coordinates: { lat: 20.3553, lng: 85.8175 },
      type: "Medical College",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["All Components"]
    },
    {
      name: "Apollo Hospitals Blood Bank",
      address: "Apollo Hospitals, Sainik School Road, Bhubaneswar, Odisha 751005",
      phone: "0674-6661010",
      coordinates: { lat: 20.3056, lng: 85.8242 },
      type: "Private",
      hours: "24/7",
      emergency: true,
      bloodComponents: ["All Components"]
    },
    {
      name: "AMRI Hospitals Blood Bank",
      address: "AMRI Hospital, Khandagiri, Bhubaneswar, Odisha 751030",
      phone: "0674-6666600",
      coordinates: { lat: 20.2563, lng: 85.7894 },
      type: "Private",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["Whole Blood", "PRBC", "FFP", "Platelets"]
    },
    {
      name: "Hi-Tech Medical College Blood Bank",
      address: "Hi-Tech Medical College, Rasulgarh, Bhubaneswar, Odisha 751010",
      phone: "0674-2371406",
      coordinates: { lat: 20.2988, lng: 85.8680 },
      type: "Medical College",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["All Components"]
    },
    {
      name: "Kar Clinic & Hospital Blood Bank",
      address: "Unit 4, A/32, Bhubaneswar, Odisha 751001",
      phone: "0674-2392381",
      coordinates: { lat: 20.2889, lng: 85.8316 },
      type: "Private",
      hours: "9:00 AM - 8:00 PM",
      bloodComponents: ["Whole Blood", "PRBC"]
    },
    {
      name: "Lifeline Blood Bank",
      address: "Bapuji Nagar, Bhubaneswar, Odisha 751009",
      phone: "0674-2591177",
      coordinates: { lat: 20.2878, lng: 85.8423 },
      type: "Private",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["Whole Blood", "PRBC", "Platelets"]
    },
    {
      name: "Rotary Blood Bank",
      address: "Rotary Sadan, Unit 9, Bhubaneswar, Odisha 751022",
      phone: "0674-2545678",
      coordinates: { lat: 20.3123, lng: 85.8356 },
      type: "NGO",
      hours: "8:00 AM - 8:00 PM",
      bloodComponents: ["Whole Blood", "PRBC"]
    },
    {
      name: "Care Hospital Blood Bank",
      address: "CARE Hospital, Nayapalli, Bhubaneswar, Odisha 751015",
      phone: "0674-6665000",
      coordinates: { lat: 20.2898, lng: 85.8321 },
      type: "Private",
      hours: "24 Hours",
      emergency: true,
      bloodComponents: ["All Components"]
    }
  ];

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

  // Get current location on mount
  useEffect(() => {
    checkAlertEligibility();
    loadPatientInfo();
    // Set default location to Bhubaneswar
    setUserLocation(BHUBANESWAR_CENTER);
    setPatientLocation(BHUBANESWAR_LABEL);
  }, []);

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      setSearching(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          
          // Reverse geocode to get area name (simplified)
          const areaName = await getAreaName(latitude, longitude);
          setPatientLocation(areaName);
          setSearching(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setErrorMessage("Unable to get your current location. Using Bhubaneswar City Center as default.");
          setShowErrorDialog(true);
          setUserLocation(BHUBANESWAR_CENTER);
          setPatientLocation(BHUBANESWAR_LABEL);
          setSearching(false);
        }
      );
    } else {
      setErrorMessage("Geolocation is not supported by your browser. Using Bhubaneswar City Center as default.");
      setShowErrorDialog(true);
      setUserLocation(BHUBANESWAR_CENTER);
      setPatientLocation(BHUBANESWAR_LABEL);
    }
  };

  // Simple function to get area name based on coordinates
  const getAreaName = async (lat: number, lng: number): Promise<string> => {
    // This is a simplified version. In production, use Google Maps Geocoding API
    const areas: { [key: string]: string } = {
      "20.2961,85.8245": "Unit 6, Bhubaneswar",
      "20.2390,85.7794": "Patrapada, Bhubaneswar",
      "20.2685,85.7820": "Kalinga Nagar, Bhubaneswar",
      "20.3553,85.8175": "Patia, Bhubaneswar",
      "20.3056,85.8242": "Sainik School, Bhubaneswar"
    };
    
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    return areas[key] || `Bhubaneswar (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  };

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Handle Find Nearest Center click
  const handleFindNearestCenter = async () => {
    setSearching(true);
    setSearchProgress(0);
    
    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setSearchProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 30;
        });
      }, 500);

      const location = userLocation || BHUBANESWAR_CENTER;

      // Calculate distances for hospitals
      const hospitalsWithDistance = BHUBANESWAR_HOSPITALS.map(hospital => ({
        ...hospital,
        distance: calculateDistance(
          location.lat, 
          location.lng, 
          hospital.coordinates.lat, 
          hospital.coordinates.lng
        ),
        source: "local"
      }))
      .filter(hospital => hospital.distance <= HOSPITAL_RADIUS_KM)
      .sort((a, b) => a.distance - b.distance);

      // Calculate distances for blood banks
      const bloodBanksWithDistance = BHUBANESWAR_BLOOD_BANKS.map(bank => ({
        ...bank,
        distance: calculateDistance(
          location.lat, 
          location.lng, 
          bank.coordinates.lat, 
          bank.coordinates.lng
        ),
        source: "local"
      }))
      .filter(bank => bank.distance <= BLOOD_BANK_RADIUS_KM)
      .sort((a, b) => a.distance - b.distance);

      clearInterval(progressInterval);
      setSearchProgress(100);

      // Small delay to show completion
      setTimeout(() => {
        setNearbyHospitals(hospitalsWithDistance);
        setNearbyBloodBanks(bloodBanksWithDistance);
        setShowHospitalsDialog(true);
        setSearching(false);
        setSearchProgress(0);
      }, 300);

    } catch (error) {
      console.error("Error finding nearby centers:", error);
      setErrorMessage("Unable to find nearby medical centers. Please try again.");
      setShowErrorDialog(true);
      setSearching(false);
      setSearchProgress(0);
    }
  };

  // Get Google Maps link for navigation
  const getGoogleMapsLink = (lat: number, lng: number, name: string) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_name=${encodeURIComponent(name)}`;
  };

  // Get Google Maps search link
  const getGoogleMapsSearchLink = (query: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };

  // Load patient info
  const loadPatientInfo = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setPatientName(user.name || "");
      setPatientEmail(user.email || "");
      setPatientPhone(user.phone || "");
      if (!patientLocation) {
        setPatientLocation(BHUBANESWAR_LABEL);
      }
    } catch (error) {
      console.error("Error loading user info:", error);
    }
  };

  // Check alert eligibility
  const checkAlertEligibility = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const patientId = user._id || user.id || "guest";
      
      const response = await axios.get(
        `${API_BASE_URL}/api/emergency-alerts/check-eligibility/${patientId}`
      );

      if (response.data.success) {
        setCanSendAlert(response.data.canSend);
        setAlertEligibility(response.data);
      }
    } catch (error) {
      console.error("Error checking alert eligibility:", error);
      setCanSendAlert(true);
    }
  };

  // Handle emergency alert submission
  const handleSendEmergencyAlert = async () => {
    if (!bloodType || !urgencyLevel || !emergencyDetails) {
      setErrorMessage('Please fill all required fields (Blood Type, Urgency Level, Emergency Details)');
      setShowErrorDialog(true);
      return;
    }

    if (!patientName || !patientEmail || !patientPhone) {
      setErrorMessage('Please fill in your contact information (Name, Email, Phone Number)');
      setShowErrorDialog(true);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(patientEmail)) {
      setErrorMessage('Please enter a valid email address');
      setShowErrorDialog(true);
      return;
    }

    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(patientPhone)) {
      setErrorMessage('Please enter a valid phone number');
      setShowErrorDialog(true);
      return;
    }

    if (!canSendAlert && alertEligibility) {
      const daysUntilNext = Math.ceil(
        (new Date(alertEligibility.nextAllowedDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      setErrorMessage(
        `You can only send one emergency alert per month. You can send another alert in ${daysUntilNext} days.`
      );
      setShowErrorDialog(true);
      return;
    }

    setIsLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const patientId = user._id || user.id || "guest";

      const alertData = {
        patientId,
        patientName,
        patientEmail,
        patientPhone,
        bloodType,
        urgencyLevel,
        emergencyDetails,
        location: patientLocation || BHUBANESWAR_LABEL,
        requiredUnits: 1
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/emergency-alerts/create`,
        alertData
      );

      if (response.data.success) {
        setShowSuccessDialog(true);
        setBloodType("");
        setUrgencyLevel("");
        setEmergencyDetails("");
        checkAlertEligibility();
      }
    } catch (error: any) {
      console.error("Error sending emergency alert:", error);
      
      if (error.response?.status === 429) {
        setErrorMessage(error.response.data.message);
      } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        setErrorMessage(
          "Cannot connect to server. Please check your internet connection."
        );
      } else {
        setErrorMessage(
          error.response?.data?.message || 
          `Failed to send emergency alert. Please try again.`
        );
      }
      setShowErrorDialog(true);
    } finally {
      setIsLoading(false);
    }
  };

  const urgencyOptions = [
    { value: "critical", label: "Critical (Immediate)", color: "text-red-500" },
    { value: "urgent", label: "Urgent (Within 2 hours)", color: "text-orange-500" },
    { value: "high", label: "High (Today)", color: "text-yellow-500" }
  ];

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  // Format distance
  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(1)}km`;
  };

  // Get badge color based on type
  const getTypeBadge = (type: string) => {
    switch(type?.toLowerCase()) {
      case 'government':
        return 'bg-blue-100 text-blue-800';
      case 'private':
        return 'bg-purple-100 text-purple-800';
      case 'hospital':
        return 'bg-green-100 text-green-800';
      case 'medical college':
        return 'bg-indigo-100 text-indigo-800';
      case 'ngo':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section className="py-12 px-4 bg-gradient-to-br from-gray-50 to-red-50/30">
      <div className="max-w-4xl mx-auto">
        {/* Error Dialog */}
        <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center text-red-600">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Alert Error
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-gray-600 mb-4 whitespace-pre-line">
                {errorMessage}
              </p>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setShowErrorDialog(false)}
                  variant="destructive"
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center text-green-600">
                <CheckCircle className="h-5 w-5 mr-2" />
                Alert Sent Successfully!
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-3">
                  <MessageCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Emergency Alert Broadcasted
                </h3>
                <p className="text-gray-600">
                  Your emergency blood requirement has been sent to the Admin Health Center.
                </p>
              </div>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setShowSuccessDialog(false)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Nearby Centers Dialog */}
        <Dialog open={showHospitalsDialog} onOpenChange={setShowHospitalsDialog}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center text-xl">
                <MapPin className="h-5 w-5 mr-2 text-red-600" />
                Medical Centers Near {patientLocation ? patientLocation.split(',')[0] : 'You'} - Bhubaneswar
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Location Info */}
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 text-blue-600 mr-2" />
                  <div>
                    <p className="text-sm font-semibold text-blue-800">Search Location: {patientLocation || 'Bhubaneswar City Center'}</p>
                    <p className="text-xs text-blue-600">Showing results within {HOSPITAL_RADIUS_KM}km (Hospitals) & {BLOOD_BANK_RADIUS_KM}km (Blood Banks) radius in Bhubaneswar</p>
                  </div>
                </div>
              </div>

              {/* Hospitals Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <HeartPulse className="h-5 w-5 mr-2 text-blue-600" />
                    Hospitals ({nearbyHospitals.length})
                  </h3>
                  <Badge variant="outline" className="text-xs bg-blue-50">
                    {HOSPITAL_RADIUS_KM}km radius
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {nearbyHospitals.length > 0 ? (
                    nearbyHospitals.map((hospital, index) => (
                      <Card key={index} className="border hover:border-blue-300 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-900">
                                  {hospital.name}
                                </h4>
                                <Badge className={getTypeBadge(hospital.type)}>
                                  {hospital.type}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                {hospital.address}
                              </p>
                              {hospital.specialties && (
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {hospital.specialties.slice(0, 3).map((specialty: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="text-xs">
                                      {specialty}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                            <Badge variant="secondary">
                              {formatDistance(hospital.distance)}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {hospital.emergency && (
                                <Badge variant="destructive" className="text-xs">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  24/7 Emergency
                                </Badge>
                              )}
                              {hospital.beds && (
                                <Badge variant="outline" className="text-xs">
                                  {hospital.beds} Beds
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <a
                                href={getGoogleMapsLink(
                                  hospital.coordinates.lat,
                                  hospital.coordinates.lng,
                                  hospital.name
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button size="sm" variant="outline" className="gap-2">
                                  <Navigation className="h-3 w-3" />
                                  Navigate
                                </Button>
                              </a>
                              {hospital.phone && (
                                <a href={`tel:${hospital.phone}`}>
                                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 gap-2">
                                    <Phone className="h-3 w-3" />
                                    Call
                                  </Button>
                                </a>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="border">
                      <CardContent className="p-4 text-center">
                        <p className="text-gray-500">No hospitals found within {HOSPITAL_RADIUS_KM}km radius in Bhubaneswar.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Blood Banks Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Ambulance className="h-5 w-5 mr-2 text-red-600" />
                    Blood Banks ({nearbyBloodBanks.length})
                  </h3>
                  <Badge variant="outline" className="text-xs bg-red-50">
                    {BLOOD_BANK_RADIUS_KM}km radius
                  </Badge>
                </div>
                <div className="space-y-3">
                  {nearbyBloodBanks.length > 0 ? (
                    nearbyBloodBanks.map((bank, index) => (
                      <Card key={index} className="border hover:border-red-300 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-900">
                                  {bank.name}
                                </h4>
                                <Badge className={getTypeBadge(bank.type)}>
                                  {bank.type}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                {bank.address}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Clock className="h-3 w-3" />
                                {bank.hours}
                              </div>
                              {bank.bloodComponents && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {bank.bloodComponents.slice(0, 3).map((component: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="text-xs">
                                      {component}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                            <Badge variant="secondary">
                              {formatDistance(bank.distance)}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                              {bank.emergency ? '24/7 Emergency Available' : 'Regular Hours'}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <a
                                href={getGoogleMapsLink(
                                  bank.coordinates.lat,
                                  bank.coordinates.lng,
                                  bank.name
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button size="sm" variant="outline" className="gap-2">
                                  <Navigation className="h-3 w-3" />
                                  Navigate
                                </Button>
                              </a>
                              {bank.phone && (
                                <a href={`tel:${bank.phone}`}>
                                  <Button size="sm" variant="destructive" className="gap-2">
                                    <Phone className="h-3 w-3" />
                                    Call
                                  </Button>
                                </a>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="border">
                      <CardContent className="p-4 text-center">
                        <p className="text-gray-500">No blood banks found within {BLOOD_BANK_RADIUS_KM}km radius in Bhubaneswar.</p>
                        <a
                          href={getGoogleMapsSearchLink("blood bank Bhubaneswar Odisha")}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block"
                        >
                          <Button size="sm" variant="outline" className="gap-2">
                            <Navigation className="h-3 w-3" />
                            Search on Google Maps
                          </Button>
                        </a>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-700 flex items-center">
                <Info className="h-4 w-4 mr-2" />
                Medical centers in Bhubaneswar near your location. Click "Navigate" for Google Maps directions.
              </p>
            </div>
          </DialogContent>
        </Dialog>

        {/* Searching Dialog */}
        <Dialog open={searching} onOpenChange={setSearching}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <Loader2 className="h-5 w-5 mr-2 animate-spin text-blue-600" />
                Searching Medical Centers in Bhubaneswar
              </DialogTitle>
            </DialogHeader>
            <div className="py-6">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-3">
                  <MapPin className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Finding Medical Centers in Bhubaneswar
                </h3>
                <p className="text-gray-600 mb-4">
                  Searching within {HOSPITAL_RADIUS_KM}km radius for hospitals and {BLOOD_BANK_RADIUS_KM}km for blood banks...
                </p>
              </div>
              
              <div className="space-y-2">
                <Progress value={searchProgress} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Starting search...</span>
                  <span>{searchProgress}%</span>
                  <span>Completing...</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 text-center text-sm">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <HeartPulse className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <div className="font-semibold text-blue-700">Hospitals</div>
                  <div className="text-gray-600">{HOSPITAL_RADIUS_KM}km radius</div>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <Ambulance className="h-6 w-6 text-red-600 mx-auto mb-2" />
                  <div className="font-semibold text-red-700">Blood Banks</div>
                  <div className="text-gray-600">{BLOOD_BANK_RADIUS_KM}km radius</div>
                </div>
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  Location: {patientLocation || "Bhubaneswar City Center"}
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Main Content */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-red-100 rounded-2xl mb-4">
            <Ambulance className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Emergency Blood Request - Bhubaneswar
          </h1>
          <p className="text-lg text-gray-600">
            Send urgent blood requirement alerts to medical centers across Bhubaneswar
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full">
            <MapPin className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Current Location: {patientLocation || "Bhubaneswar City Center"}
            </span>
          </div>
        </div>

        {/* Emergency Form */}
        <Card className="border shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center text-red-700">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Emergency Alert Form - Bhubaneswar Region
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Fill in your details and emergency information. This alert will be sent to medical centers in Bhubaneswar.
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Contact Info */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Users className="h-4 w-4 mr-2 text-blue-600" />
                Contact Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Your name"
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Location in Bhubaneswar
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={patientLocation}
                      onChange={(e) => setPatientLocation(e.target.value)}
                      placeholder="Enter your location in Bhubaneswar"
                      className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-48"
                    />
                    <div className="absolute right-1 top-1 flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleGetCurrentLocation}
                        className="text-xs h-8 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Navigation className="h-3 w-3 mr-1" />
                        Detect
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPatientLocation(BHUBANESWAR_LABEL);
                          setUserLocation(BHUBANESWAR_CENTER);
                        }}
                        className="text-xs h-8"
                      >
                        City Center
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Details */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Target className="h-4 w-4 mr-2 text-red-600" />
                Emergency Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Blood Type Required *
                  </label>
                  <select 
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="">Select Blood Type</option>
                    {bloodTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Urgency Level *
                  </label>
                  <select 
                    value={urgencyLevel}
                    onChange={(e) => setUrgencyLevel(e.target.value)}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="">Select Urgency</option>
                    {urgencyOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Emergency Description *
                </label>
                <Textarea 
                  placeholder="Describe the emergency situation, required blood type, and your location in Bhubaneswar..."
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 min-h-[100px]"
                  maxLength={500}
                  value={emergencyDetails}
                  onChange={(e) => setEmergencyDetails(e.target.value)}
                />
                <div className="text-right text-sm text-gray-500 mt-1">
                  {emergencyDetails.length}/500 characters
                </div>
              </div>
            </div>

            {/* Alert Status */}
            {!canSendAlert && alertEligibility && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Info className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-700">
                    You can send another alert on {new Date(alertEligibility.nextAllowedDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                onClick={handleSendEmergencyAlert}
                disabled={isLoading || !canSendAlert}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 font-semibold gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Sending Alert...
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-5 w-5" />
                    {canSendAlert ? "Send Emergency Alert to Bhubaneswar" : "Alert Limit Reached"}
                  </>
                )}
              </Button>
              
              <Button 
                onClick={handleFindNearestCenter}
                disabled={searching}
                variant="outline"
                className="flex-1 py-3 gap-2 border-2"
              >
                {searching ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Searching Bhubaneswar...
                  </>
                ) : (
                  <>
                    <MapPin className="h-5 w-5" /> 
                    Find Centers in Bhubaneswar
                  </>
                )}
              </Button>
            </div>

            {/* Bhubaneswar Coverage Info */}
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-600" />
                  <span className="text-sm text-gray-600">Bhubaneswar Coverage:</span>
                </div>
                <div className="text-sm text-gray-600 text-right">
                  <div>Hospitals: {HOSPITAL_RADIUS_KM}km radius</div>
                  <div>Blood Banks: {BLOOD_BANK_RADIUS_KM}km radius</div>
                </div>
              </div>
            </div>

            {/* Emergency Contacts in Bhubaneswar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-center">
              <div className="p-2 bg-red-50 rounded-lg">
                <Phone className="h-3 w-3 mx-auto mb-1 text-red-600" />
                <span className="font-semibold">108</span>
                <p className="text-gray-600">Emergency</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <Ambulance className="h-3 w-3 mx-auto mb-1 text-red-600" />
                <span className="font-semibold">102</span>
                <p className="text-gray-600">Ambulance</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <HeartPulse className="h-3 w-3 mx-auto mb-1 text-red-600" />
                <span className="font-semibold">104</span>
                <p className="text-gray-600">Health Helpline</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertTriangle className="h-3 w-3 mx-auto mb-1 text-red-600" />
                <span className="font-semibold">1077</span>
                <p className="text-gray-600">Disaster</p>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="text-xs text-gray-500 text-center pt-2 border-t">
              <p>This alert will be sent to the Admin Health Center for review. One alert per month limit applies. Bhubaneswar area coverage includes all major hospitals and blood banks within {BLOOD_BANK_RADIUS_KM}km radius.</p>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact Banner - Bhubaneswar */}
        <div className="mt-8 bg-gradient-to-r from-red-600 to-red-800 rounded-xl p-6 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <h3 className="text-xl font-bold mb-2">Emergency Services in Bhubaneswar</h3>
              <p className="text-red-100">24/7 Medical Centers and Blood Banks near you</p>
              <p className="text-xs text-red-200 mt-1">Covering all major areas: Unit 6, Patia, Kalinga Nagar, Nayapalli, Saheed Nagar, and more</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                size="lg" 
                className="bg-white text-red-600 hover:bg-red-50 font-bold px-6 gap-2"
                onClick={handleFindNearestCenter}
                disabled={searching}
              >
                {searching ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <MapPin className="h-5 w-5" />
                )}
                {searching ? "Searching Bhubaneswar..." : "Find Medical Centers in Bhubaneswar"}
              </Button>
              <Button 
                size="lg" 
                className="bg-transparent border-2 border-white hover:bg-white/10 font-bold px-6 gap-2"
                onClick={() => window.location.href = 'tel:108'}
              >
                <Phone className="h-5 w-5" /> 
                Call 108 (Emergency)
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EmergencyContact;