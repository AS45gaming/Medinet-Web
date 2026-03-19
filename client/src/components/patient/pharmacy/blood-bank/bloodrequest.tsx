import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../ui/card";
import { Button } from "../../../../ui/button";
import { Input } from "../../../../ui/input";
import { Label } from "../../../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../ui/select";
import { Textarea } from "../../../../ui/textarea";
import { useToast } from "../../../../hooks/use-toast";
import { Droplets, AlertTriangle, HeartPulse, CalendarClock, User, Phone, Mail, MapPin, Loader2, CheckCircle } from "lucide-react";
import { Badge } from "../../../../ui/badge";
import axios from "axios";

const BloodRequest = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<any>(null);
  const [formData, setFormData] = useState({
    patientName: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    bloodType: "",
    unitsRequired: "",
    hospital: "",
    urgency: "",
    diagnosis: "",
    additionalInfo: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Get API URL
      const API_URL = import.meta.env.VITE_API_URL || 
                      import.meta.env.VITE_REACT_APP_API_URL || 
                      `http://${window.location.hostname}:4000`;

      const token = localStorage.getItem("token");
      if (!token) {
        toast({
          title: "Login required",
          description: "Please login before submitting a blood request.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }


      console.log('🔄 Submitting blood request to:', `${API_URL}/api/blood-bank/requests`);
      console.log('📤 Form data:', formData);

      // Validate required fields on frontend
      if (!formData.patientName || !formData.contactName || !formData.contactPhone || 
          !formData.contactEmail || !formData.bloodType || !formData.unitsRequired || 
          !formData.hospital || !formData.urgency) {
        toast({
          title: "❌ Missing Required Fields",
          description: "Please fill in all required fields marked with *",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      // Get user location (optional)
      let location = {};
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          });
          location = {
            coordinates: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
          };
          console.log('📍 Location captured:', location);
        } catch (error) {
          console.log('⚠️ Could not get location, continuing without it');
        }
      }

      // Submit blood request to backend
      const response = await axios.post(`${API_URL}/api/blood-bank/requests`, {
        ...formData,
        location
      }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000 // 10 second timeout
      });

      console.log('✅ Response received:', response.data);

      if (response.data.success) {
        // Show success popup
        setSubmittedRequest(response.data.data);
        setShowSuccessPopup(true);

        // Also show toast
        toast({
          title: "✅ Request Submitted Successfully!",
          description: `Your blood request has been broadcasted to all users. Request ID: ${response.data.data.requestId}`,
          variant: "default",
        });

        console.log('🎉 Blood request created successfully:', response.data.data.requestId);

        // Reset form
        setFormData({
          patientName: "",
          contactName: "",
          contactPhone: "",
          contactEmail: "",
          bloodType: "",
          unitsRequired: "",
          hospital: "",
          urgency: "",
          diagnosis: "",
          additionalInfo: ""
        });
      } else {
        throw new Error(response.data.message || 'Submission failed');
      }
    } catch (error: any) {
      console.error('❌ Error submitting blood request:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      let errorMessage = 'Failed to submit blood request. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Please check your internet connection.';
      } else if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Cannot connect to server. Please ensure the backend is running on port 4000.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "❌ Submission Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="py-16 px-4 bg-gradient-to-b from-red-50 to-white" id="request">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="relative inline-block mb-6">
              <div className="absolute -inset-4 bg-red-100 rounded-full opacity-20 animate-pulse" />
              <Droplets className="mx-auto h-16 w-16 text-medical-red" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Request <span className="text-medical-red">Blood</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Need blood urgently? Submit your request and we'll broadcast it to all registered donors immediately.
            </p>
          </div>

          <Card className="shadow-2xl border-0">
            <CardHeader className="bg-medical-red text-white rounded-t-lg">
              <CardTitle className="text-2xl flex items-center justify-center gap-3">
                <AlertTriangle className="h-8 w-8" />
                Blood Request Form
                <Badge variant="secondary" className="bg-white text-medical-red">
                  URGENT
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Patient Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-medical-blue">
                      <User className="h-5 w-5" /> Patient Information
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="patientName">Full Name *</Label>
                        <Input
                          id="patientName"
                          required
                          value={formData.patientName}
                          onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                          placeholder="Patient's full name"
                          className="focus:ring-2 focus:ring-medical-blue"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="diagnosis">Medical Condition</Label>
                        <Input
                          id="diagnosis"
                          value={formData.diagnosis}
                          onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                          placeholder="Diagnosis or medical condition"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-medical-blue">
                      <Phone className="h-5 w-5" /> Contact Information
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="contactName">Your Name *</Label>
                        <Input
                          id="contactName"
                          required
                          value={formData.contactName}
                          onChange={(e) => setFormData({...formData, contactName: e.target.value})}
                          placeholder="Your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contactPhone">Phone Number *</Label>
                        <Input
                          id="contactPhone"
                          required
                          value={formData.contactPhone}
                          onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                          placeholder="Your contact number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contactEmail">Email *</Label>
                        <Input
                          id="contactEmail"
                          type="email"
                          required
                          value={formData.contactEmail}
                          onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                          placeholder="Your email address"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Blood Requirements */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-medical-blue">
                      <Droplets className="h-5 w-5" /> Blood Requirements
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="bloodType">Blood Type *</Label>
                        <Select 
                          onValueChange={(value) => setFormData({...formData, bloodType: value})}
                          value={formData.bloodType}
                          required
                        >
                          <SelectTrigger className="focus:ring-2 focus:ring-medical-blue">
                            <SelectValue placeholder="Select blood type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="unitsRequired">Units Needed *</Label>
                        <Input
                          id="unitsRequired"
                          type="number"
                          required
                          min="1"
                          max="10"
                          value={formData.unitsRequired}
                          onChange={(e) => setFormData({...formData, unitsRequired: e.target.value})}
                          placeholder="Number of units"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Hospital & Urgency */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-medical-blue">
                      <MapPin className="h-5 w-5" /> Hospital Details
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="hospital">Hospital Name *</Label>
                        <Input
                          id="hospital"
                          required
                          value={formData.hospital}
                          onChange={(e) => setFormData({...formData, hospital: e.target.value})}
                          placeholder="Hospital or medical center"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="urgency">Urgency Level *</Label>
                        <Select 
                          onValueChange={(value) => setFormData({...formData, urgency: value})}
                          value={formData.urgency}
                          required
                        >
                          <SelectTrigger className="focus:ring-2 focus:ring-medical-blue">
                            <SelectValue placeholder="Select urgency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="critical">
                              🔴 Critical (Within 24 hours)
                            </SelectItem>
                            <SelectItem value="urgent">
                              🟠 Urgent (Within 48 hours)
                            </SelectItem>
                            <SelectItem value="moderate">
                              🟡 Moderate (Within a week)
                            </SelectItem>
                            <SelectItem value="planned">
                              🟢 Planned (Scheduled surgery)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2 text-medical-blue">
                    Additional Information
                  </h3>
                  <Textarea
                    id="additionalInfo"
                    value={formData.additionalInfo}
                    onChange={(e) => setFormData({...formData, additionalInfo: e.target.value})}
                    placeholder="Any other important details we should know"
                    rows={4}
                    className="focus:ring-2 focus:ring-medical-blue"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-medical-red hover:bg-red-700 text-white py-6 text-lg shadow-lg transform transition-all hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    "Submit Blood Request"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Success Popup Modal */}
      {showSuccessPopup && submittedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-scale-in">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4 rounded-t-2xl">
              <div className="flex items-center justify-center gap-3">
                <CheckCircle className="h-10 w-10 text-white" />
                <h3 className="text-2xl font-bold text-white">Request Submitted!</h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                <p className="text-center text-green-800 font-semibold mb-3">
                  🩸 Your blood request has been broadcasted to all registered users!
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Request ID:</span>
                    <span className="font-mono font-bold text-gray-900">{submittedRequest.requestId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Patient:</span>
                    <span className="font-semibold text-gray-900">{submittedRequest.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Blood Type:</span>
                    <span className="font-bold text-red-600 text-lg">{submittedRequest.bloodType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Units:</span>
                    <span className="font-semibold text-gray-900">{submittedRequest.unitsRequired} unit(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Urgency:</span>
                    <span className="font-semibold text-orange-600 capitalize">{submittedRequest.urgency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hospital:</span>
                    <span className="font-semibold text-gray-900">{submittedRequest.hospital}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800 text-center">
                  ✅ All registered users will be notified instantly. Potential donors can view and accept your request from their notification page.
                </p>
              </div>

              <Button
                onClick={() => setShowSuccessPopup(false)}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default BloodRequest;
