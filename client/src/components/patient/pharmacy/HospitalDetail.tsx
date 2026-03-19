// components/patient/pharmacy/HospitalDetail.tsx
import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, Phone, MapPin, Star, Calendar, Clock,
  Navigation, MessageCircle, ThumbsUp, ThumbsDown, Send,
  Heart, Share2, Users, Stethoscope, Ambulance, Shield,
  Building, Sparkles, CheckCircle
} from "lucide-react";
import { hospitals } from "../pharmacy/hospitalData.js";

const HospitalDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [newComment, setNewComment] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  // Clean the slug
  const cleanSlug = slug?.startsWith('/') ? slug.slice(1) : slug;
  const hospital = hospitals.find(h =>
    h.slug === slug || h.slug === `/${slug}` || h.slug === cleanSlug || h.slug === `/${cleanSlug}`
  );

  // Sample user comments data
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "Rahul Sharma",
      rating: 5,
      comment: "Excellent service and caring staff. The doctors were very professional and took time to explain everything.",
      date: "2024-01-15",
      likes: 12,
      dislikes: 2,
      verified: true
    },
    {
      id: 2,
      user: "Priya Patel",
      rating: 4,
      comment: "Good facilities and modern equipment. The nursing staff was very attentive and caring throughout my stay.",
      date: "2024-01-10",
      likes: 8,
      dislikes: 1,
      verified: true
    }
  ]);

  const handleAddComment = () => {
    if (newComment.trim() && userRating > 0) {
      const newCommentObj = {
        id: comments.length + 1,
        user: "Current User",
        rating: userRating,
        comment: newComment,
        date: new Date().toISOString().split('T')[0],
        likes: 0,
        dislikes: 0,
        verified: false
      };
      setComments([newCommentObj, ...comments]);
      setNewComment("");
      setUserRating(0);
    }
  };

  const openGoogleMaps = () => {
    const address = encodeURIComponent(hospital.address);
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${address}`, '_blank');
  };

  const openGoogleMapsLocation = () => {
    const { latitude, longitude } = hospital;
    window.open(`https://www.google.com/maps?q=${latitude},${longitude}`, '_blank');
  };

  if (!hospital) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">Hospital Not Found</h1>
          <p className="text-gray-600 mb-6">The hospital you're looking for doesn't exist.</p>
          <Link
            to="/hospital-info"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-block"
          >
            Back to Hospitals
          </Link>
        </div>
      </div>
    );
  }

  const getDashboardRoute = () => {
    if (hospital.slug) {
      return `/${hospital.slug}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-3 text-blue-700 hover:text-blue-800 font-medium transition-colors group"
            >
              <div className="p-2 rounded-full bg-blue-100 group-hover:bg-blue-200 transition-colors">
                <ArrowLeft className="h-4 w-4" />
              </div>
              <span>Back to Hospitals</span>
            </button>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`p-3 rounded-full transition-colors ${isFavorite
                    ? 'bg-red-100 text-red-600'
                    : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                  }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              <Link
                to="/book-appointment"
                state={{ hospital }}  // Pass the hospital data
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Calendar className="h-4 w-4" />
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hospital Header Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* Hospital Image */}
              <div className="lg:w-1/3">
                <div className="rounded-xl overflow-hidden shadow-lg">
                  <img
                    src={hospital.imageUrl}
                    alt={hospital.name}
                    className="w-full h-64 object-cover"
                  />
                </div>
              </div>

              {/* Hospital Info */}
              <div className="lg:w-2/3">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">{hospital.name}</h1>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-semibold text-blue-800">{hospital.rating}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${hospital.type === "Government"
                          ? "bg-green-100 text-green-800"
                          : "bg-purple-100 text-purple-800"
                        }`}>
                        {hospital.type}
                      </span>
                      {hospital.emergency && (
                        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                          <Ambulance className="h-3 w-3" />
                          24/7 Emergency
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-lg mb-6 flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">{hospital.specialty}</span>
                </p>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-xl font-bold text-gray-800">{hospital.beds}</div>
                    <div className="text-sm text-gray-600">Beds</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Building className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-gray-800">{hospital.state}</div>
                    <div className="text-sm text-gray-600">Location</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Sparkles className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-gray-800">A+</div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Shield className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-gray-800">NABH</div>
                    <div className="text-sm text-gray-600">Accredited</div>
                  </div>
                </div>

                {/* Contact & Actions */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href={`tel:${hospital.phone}`}
                    className="flex items-center gap-3 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    <Phone className="h-4 w-4" />
                    Call: {hospital.phone}
                  </a>
                  <button
                    onClick={openGoogleMaps}
                    className="flex items-center gap-3 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    <Navigation className="h-4 w-4" />
                    Get Directions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Hospital */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <Building className="h-6 w-6 text-blue-600" />
                About {hospital.name}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {hospital.name} is a {hospital.type.toLowerCase()} hospital located in {hospital.address}.
                We are committed to providing exceptional healthcare services with state-of-the-art facilities
                and a team of highly qualified medical professionals.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-800 text-lg">Key Features</h3>
                  <ul className="space-y-3">
                    {[
                      "Advanced ICU Facilities",
                      "Modern Operation Theaters",
                      "24/7 Pharmacy",
                      "Diagnostic Center",
                      "Ambulance Service",
                      "Emergency Care"
                    ].map((feature, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-800 text-lg">Medical Departments</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {hospital.departments.slice(0, 6).map((dept, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <Stethoscope className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-gray-700">{dept}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Patient Reviews */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                  <MessageCircle className="h-6 w-6 text-blue-600" />
                  Patient Reviews
                </h2>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-2xl font-bold text-gray-800">
                    <Star className="h-6 w-6 text-yellow-500 fill-current" />
                    {hospital.rating}
                    <span className="text-gray-400 text-lg">/5</span>
                  </div>
                  <p className="text-gray-600 text-sm">{comments.length} verified reviews</p>
                </div>
              </div>

              {/* Add Review */}
              <div className="bg-blue-50 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Share Your Experience</h3>

                <div className="flex items-center gap-4 mb-4">
                  <span className="text-gray-700 font-medium">Rate your experience:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setUserRating(star)}
                        className="transform hover:scale-110 transition-transform focus:outline-none"
                      >
                        {star <= userRating ? (
                          <Star className="h-8 w-8 text-yellow-500 fill-current" />
                        ) : (
                          <Star className="h-8 w-8 text-gray-300 hover:text-yellow-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Tell us about your experience at this hospital..."
                    className="flex-1 px-4 py-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || userRating === 0}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    Submit
                  </button>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-6">
                {comments.map((review) => (
                  <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="font-semibold text-blue-600">
                            {review.user.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-800">{review.user}</h4>
                            {review.verified && (
                              <Shield className="h-4 w-4 text-green-500" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= review.rating
                                      ? "text-yellow-500 fill-current"
                                      : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">• {review.date}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4 leading-relaxed">{review.comment}</p>

                    <div className="flex items-center gap-6">
                      <button className="flex items-center gap-2 text-gray-500 hover:text-green-600 transition-colors">
                        <ThumbsUp className="h-4 w-4" />
                        <span className="text-sm font-medium">{review.likes}</span>
                      </button>
                      <button className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors">
                        <ThumbsDown className="h-4 w-4" />
                        <span className="text-sm font-medium">{review.dislikes}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-800">Address</p>
                    <p className="text-gray-600 text-sm mt-1">{hospital.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <Phone className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-gray-800">Phone Number</p>
                    <p className="text-gray-600 text-sm mt-1">{hospital.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="font-medium text-gray-800">Working Hours</p>
                    <p className="text-gray-600 text-sm mt-1">24/7 Emergency Services</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Services */}
            {hospital.emergency && (
              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <Ambulance className="h-8 w-8" />
                  <div>
                    <h3 className="text-xl font-bold">Emergency Services</h3>
                    <p className="text-red-100">Available 24/7</p>
                  </div>
                </div>
                <p className="text-red-50 mb-4">
                  Immediate medical attention for critical conditions
                </p>
                <a
                  href={`tel:${hospital.phone}`}
                  className="w-full bg-white text-red-600 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors text-center block"
                >
                  Call Emergency
                </a>
              </div>
            )}

            {/* Location Map */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Location</h3>
              <div className="space-y-3">
                <button
                  onClick={openGoogleMaps}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="h-4 w-4" />
                  Open in Google Maps
                </button>
                <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center text-gray-500">
                  <MapPin className="h-8 w-8 text-blue-600" />
                  <span className="ml-2">Map View</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalDetail;