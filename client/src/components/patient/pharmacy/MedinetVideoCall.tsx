import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, VideoOff, Mic, MicOff, Share2, MessageSquare, Hand, 
  PhoneOff, Settings, Maximize2, X, Send, Paperclip, Star, 
  Download, Calendar, Activity, User, Clock, Shield, Zap,
  Volume2, Monitor, Wifi, WifiOff, Camera, Users, FileText,
  Heart, Brain, Stethoscope, Pill, AlertCircle, CheckCircle2
} from 'lucide-react';

const MedinetVideoCall = () => {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(1800);
  const [callStatus, setCallStatus] = useState('waiting');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('good');
  const [showRecordingConsent, setShowRecordingConsent] = useState(false);
  const [rating, setRating] = useState(0);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [vitalSigns, setVitalSigns] = useState({
    heartRate: 72,
    stressLevel: 'Moderate',
    mood: 'Calm',
    engagement: 'High'
  });

  // Refs for video elements
  const userVideoRef = useRef(null);
  const userStreamRef = useRef(null);

  const messages = [
    { sender: 'Dr. Sarah Johnson', text: 'Hello Emily! I can see you now. How have you been feeling since our last session?', time: '10:02 AM', type: 'doctor' },
    { sender: 'You', text: 'Hi Doctor, overall better. The breathing exercises have been helpful with anxiety.', time: '10:03 AM', type: 'user' },
    { sender: 'Dr. Sarah Johnson', text: 'That\'s great to hear! Let\'s discuss your progress and any challenges you\'re facing.', time: '10:03 AM', type: 'doctor' }
  ];

  const doctorImage = "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face";
  const userImage = "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face";

  // Initialize user camera
  useEffect(() => {
    const initializeCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 },
          audio: true 
        });
        
        userStreamRef.current = stream;
        
        if (userVideoRef.current) {
          userVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        // Fallback to static image if camera access fails
      }
    };

    if (callStatus === 'active') {
      initializeCamera();
    }

    return () => {
      // Cleanup: stop all tracks when component unmounts
      if (userStreamRef.current) {
        userStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [callStatus]);

  // Toggle video on/off
  useEffect(() => {
    if (userStreamRef.current) {
      const videoTracks = userStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !isVideoOff;
      });
    }
  }, [isVideoOff]);

  // Toggle audio on/off
  useEffect(() => {
    if (userStreamRef.current) {
      const audioTracks = userStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !isMuted;
      });
    }
  }, [isMuted]);

  useEffect(() => {
    const joinTimer = setTimeout(() => {
      setCallStatus('active');
      setNotificationMessage('Dr. Sarah Johnson has joined the session');
      setShowNotification(true);
      setShowRecordingConsent(true);
      setTimeout(() => setShowNotification(false), 3000);
    }, 3000);

    return () => clearTimeout(joinTimer);
  }, []);

  useEffect(() => {
    if (callStatus === 'active') {
      const timer = setInterval(() => {
        setTimeRemaining(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [callStatus]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sendMessage = () => {
    if (chatMessage.trim()) {
      // In real app, this would add to messages state
      setChatMessage('');
    }
  };

  const endCall = () => {
    // Stop all media tracks when call ends
    if (userStreamRef.current) {
      userStreamRef.current.getTracks().forEach(track => track.stop());
    }
    setCallStatus('ended');
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    setNotificationMessage(isScreenSharing ? 'Screen sharing stopped' : 'Screen sharing started');
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2000);
  };

  const downloadPrescription = () => {
    // Download logic here
    alert('Prescription downloaded successfully!');
  };

  const bookNextAppointment = () => {
    navigate('/Mental-Health-consultaion');
  };

  const returnToDashboard = () => {
    navigate('/Mental-Health-dasboard');
  };

  if (callStatus === 'ended') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full mx-auto border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="relative inline-block mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-teal-400 to-blue-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <Video className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-400 rounded-full border-4 border-white flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent mb-3">
              Session Completed
            </h2>
            <p className="text-gray-600 text-lg">Your consultation with Dr. Sarah Johnson has ended</p>
          </div>

          {/* Doctor Card */}
          <div className="flex items-center justify-center mb-8">
            <div className="bg-gradient-to-r from-teal-500 to-blue-500 rounded-2xl p-1 shadow-lg">
              <div className="bg-white rounded-xl p-6 flex items-center gap-6">
                <img 
                  src={doctorImage} 
                  alt="Dr. Sarah Johnson" 
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-teal-100 shadow-md"
                />
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Dr. Sarah Johnson</h3>
                  <p className="text-teal-600 font-medium">Psychiatrist • Mental Health Specialist</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex text-amber-400">
                      {[1,2,3,4,5].map(star => (
                        <Star key={star} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">4.9 (128 reviews)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Session Summary */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-100">
              <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">30 mins</div>
              <div className="text-sm text-blue-500">Session Duration</div>
            </div>
            <div className="bg-green-50 rounded-2xl p-4 text-center border border-green-100">
              <Calendar className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">Nov 29</div>
              <div className="text-sm text-green-500">Session Date</div>
            </div>
          </div>

          {/* Rating Section */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 mb-8 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">How was your experience?</h3>
            <div className="flex justify-center gap-1 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 transform duration-200"
                >
                  <Star
                    className={`w-12 h-12 ${
                      star <= rating 
                        ? 'fill-amber-400 text-amber-400 drop-shadow-lg' 
                        : 'text-gray-300 hover:text-amber-200'
                    } transition-colors duration-200`}
                  />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Share your feedback about today's session... (optional)"
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-3 focus:ring-teal-500 focus:border-transparent resize-none bg-white/80 backdrop-blur-sm"
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button 
              onClick={downloadPrescription}
              className="w-full bg-gradient-to-r from-teal-500 to-blue-500 text-white py-4 rounded-2xl font-bold hover:from-teal-600 hover:to-blue-600 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group"
            >
              <Download className="w-6 h-6 group-hover:scale-110 transition-transform" />
              Download Session Summary & E-Prescription
            </button>
            
            <button 
              onClick={bookNextAppointment}
              className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-4 rounded-2xl font-bold hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group"
            >
              <Calendar className="w-6 h-6 group-hover:scale-110 transition-transform" />
              Book Next Appointment
            </button>
            
            <button 
              onClick={returnToDashboard}
              className="w-full bg-white text-gray-700 py-4 rounded-2xl font-bold border-2 border-gray-300 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 transition-all duration-300 shadow-md flex items-center justify-center gap-3 group"
            >
              <User className="w-6 h-6 group-hover:scale-110 transition-transform" />
              Return to Mental Health Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Enhanced Header */}
      <header className="bg-gradient-to-r from-gray-900 to-blue-900 shadow-2xl px-6 py-4 flex items-center justify-between border-b border-blue-700">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-gray-900"></div>
            </div>
            <div>
              <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-blue-300">Medinet+</span>
              <div className="text-xs text-blue-300 font-medium">Mental Health</div>
            </div>
          </div>
          
          <div className="h-8 w-px bg-blue-600" />
          
          <div className="flex items-center gap-3">
            <img 
              src={doctorImage} 
              alt="Dr. Sarah Johnson" 
              className="w-10 h-10 rounded-xl object-cover border-2 border-teal-400 shadow-lg"
            />
            <div>
              <h1 className="text-lg font-bold text-white">Dr. Sarah Johnson</h1>
              <p className="text-blue-200 text-sm">Psychiatrist • Session ID: MH-492837</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-center bg-blue-800/50 rounded-xl px-4 py-2 border border-blue-600">
            <div className="text-blue-200 text-xs font-medium">Time Remaining</div>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-400" />
              {formatTime(timeRemaining)}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-blue-200 text-xs">November 29, 2025</div>
            <div className="text-md font-bold text-white flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              10:30 AM
            </div>
          </div>
        </div>
      </header>

      {/* Notification */}
      {showNotification && (
        <div className="fixed top-20 right-6 bg-gradient-to-r from-green-500 to-teal-500 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 z-50 animate-in slide-in-from-right duration-500">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          <div className="text-sm font-medium">{notificationMessage}</div>
        </div>
      )}

      {/* Connection Warning */}
      {connectionStatus === 'unstable' && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2 text-center text-sm font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4" />
          Connection unstable - Please check your internet connection
        </div>
      )}

      {/* Recording Consent Modal */}
      {showRecordingConsent && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-200 animate-in zoom-in duration-300">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">Recording Consent</h3>
                <p className="text-gray-600 text-sm">For your safety and quality assurance</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6 text-sm leading-relaxed">
              This session may be recorded for medical records, quality assurance, and to ensure the best possible care. Your privacy is protected under HIPAA regulations.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowRecordingConsent(false)}
                className="flex-1 bg-gradient-to-r from-teal-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-teal-600 hover:to-blue-600 transition-all shadow-lg"
              >
                I Consent
              </button>
              <button
                onClick={() => setShowRecordingConsent(false)}
                className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-all"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Waiting Screen */}
      {callStatus === 'waiting' && (
        <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center z-40">
          <div className="text-center text-white">
            <div className="relative mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-teal-400 to-blue-500 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-pulse">
                <Video className="w-10 h-10 text-white" />
              </div>
              <div className="absolute inset-0 border-4 border-teal-400 rounded-full animate-ping opacity-20"></div>
            </div>
            
            <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-teal-300 to-blue-300 bg-clip-text text-transparent">
              Waiting for Doctor to Join
            </h2>
            <p className="text-blue-200 text-sm mb-6">Dr. Sarah Johnson will be with you shortly...</p>
            
            {/* Doctor Preview Card */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 max-w-xs mx-auto border border-white/20">
              <div className="flex items-center gap-3">
                <img 
                  src={doctorImage} 
                  alt="Dr. Sarah Johnson" 
                  className="w-12 h-12 rounded-xl object-cover border-2 border-teal-400 shadow-lg"
                />
                <div className="text-left">
                  <h3 className="text-white font-semibold text-sm">Dr. Sarah Johnson</h3>
                  <p className="text-teal-300 text-xs">Psychiatrist</p>
                  <p className="text-blue-200 text-xs">Specializing in anxiety and mental wellness</p>
                </div>
              </div>
            </div>
            
            {/* Loading Animation */}
            <div className="flex gap-2 justify-center mt-6">
              {[0, 150, 300].map((delay) => (
                <div 
                  key={delay}
                  className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Optimized Video Layout */}
      <div className="flex-1 flex relative">
        {/* Video Area - Reduced size for better doctor image display */}
        <div className={`flex-1 relative p-4 transition-all duration-500 ${isChatOpen ? 'mr-80' : ''}`}>
          <div className="relative h-full bg-gray-800 rounded-2xl overflow-hidden shadow-xl border-2 border-gray-700 flex items-center justify-center">
            {/* Doctor Video - Centered and properly sized */}
            <div className="flex items-center justify-center w-full h-full">
              <img
                src={doctorImage}
                alt="Doctor"
                className="max-w-full max-h-full object-contain rounded-lg"
                style={{ maxHeight: '70vh', maxWidth: '70vw' }}
              />
            </div>
            
            {/* Doctor Info Overlay */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-xl text-white font-medium flex items-center gap-2 border border-white/20">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Dr. Sarah Johnson - Live
            </div>
            
            {/* Connection Status */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button 
                onClick={toggleFullscreen}
                className="w-10 h-10 bg-black/60 backdrop-blur-sm rounded-xl flex items-center justify-center text-white hover:bg-black/80 transition-all border border-white/20"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <div className={`px-3 py-1 rounded-xl text-white text-sm font-medium flex items-center gap-2 ${
                connectionStatus === 'good' 
                  ? 'bg-green-500/80 backdrop-blur-sm' 
                  : 'bg-amber-500/80 backdrop-blur-sm'
              } border border-white/20`}>
                <Wifi className="w-3 h-3" />
                {connectionStatus === 'good' ? 'Excellent' : 'Unstable'}
              </div>
            </div>

            {/* Session Tools */}
            <div className="absolute left-4 bottom-20 bg-black/60 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-white text-xs font-medium mb-2">Session Tools</div>
              <div className="flex gap-1">
                <button className="w-8 h-8 bg-blue-500/80 rounded-lg flex items-center justify-center text-white hover:bg-blue-600 transition">
                  <FileText className="w-3 h-3" />
                </button>
                <button className="w-8 h-8 bg-purple-500/80 rounded-lg flex items-center justify-center text-white hover:bg-purple-600 transition">
                  <Pill className="w-3 h-3" />
                </button>
                <button className="w-8 h-8 bg-green-500/80 rounded-lg flex items-center justify-center text-white hover:bg-green-600 transition">
                  <Heart className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* User Video Preview - Real-time camera feed */}
          <div className="absolute bottom-20 right-4 w-48 h-36 bg-gray-900 rounded-xl overflow-hidden shadow-xl border-2 border-teal-400/50 backdrop-blur-sm">
            {isVideoOff ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                <div className="text-center text-white">
                  <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-teal-400/50">
                    <User className="w-5 h-5 text-teal-400" />
                  </div>
                  <p className="text-teal-300 text-xs font-medium">Camera Off</p>
                </div>
              </div>
            ) : (
              <video
                ref={userVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg text-white text-xs flex items-center gap-1 border border-white/20">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              You
            </div>
          </div>

          {/* Enhanced Control Bar - More compact */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl px-6 py-3 flex items-center gap-3 border border-gray-200">
            {/* Audio Control */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isMuted 
                  ? 'bg-red-500 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Video Control */}
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isVideoOff 
                  ? 'bg-red-500 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>

            {/* Screen Share */}
            <button 
              onClick={toggleScreenShare}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isScreenSharing 
                  ? 'bg-blue-500 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <Share2 className="w-5 h-5" />
            </button>

            {/* Chat Toggle */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isChatOpen 
                  ? 'bg-teal-500 text-white shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
            </button>

            {/* Raise Hand */}
            <button
              onClick={() => setIsHandRaised(!isHandRaised)}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isHandRaised 
                  ? 'bg-yellow-500 text-white shadow-lg transform scale-105 animate-pulse' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <Hand className="w-5 h-5" />
            </button>

            <div className="w-px h-6 bg-gray-300" />

            {/* End Call */}
            <button
              onClick={endCall}
              className="group relative w-12 h-12 bg-red-500 text-white rounded-xl flex items-center justify-center hover:bg-red-600 hover:scale-105 transition-all duration-300 shadow-lg"
            >
              <PhoneOff className="w-5 h-5" />
            </button>

            {/* Settings */}
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`group relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                showSettings 
                  ? 'bg-gray-300 text-gray-700 shadow-lg transform scale-105' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-white rounded-xl shadow-xl p-4 w-80 z-50 border border-gray-200 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 hover:bg-gray-100 rounded-lg flex items-center justify-center transition"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Camera className="w-3 h-3" />
                    Camera
                  </label>
                  <select className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50">
                    <option>Default Camera</option>
                    <option>Front Camera</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Mic className="w-3 h-3" />
                    Microphone
                  </label>
                  <select className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50">
                    <option>Default Microphone</option>
                    <option>Headset Microphone</option>
                  </select>
                </div>
                
                <div className="pt-2 border-t border-gray-200 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" />
                      <div className="w-8 h-4 bg-gray-300 rounded-full transition group-hover:bg-gray-400"></div>
                      <div className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full transition transform"></div>
                    </div>
                    <span className="text-xs font-medium text-gray-700">Noise cancellation</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Side Panel - More compact */}
        {isChatOpen && (
          <div className="w-80 bg-white shadow-xl flex flex-col border-l border-gray-200">
            {/* Panel Header with Tabs */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-800">Session Panel</h3>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="w-8 h-8 hover:bg-gray-100 rounded-lg flex items-center justify-center transition"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                {['chat', 'notes', 'tools'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                      activeTab === tab 
                        ? 'bg-white text-teal-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Info Card */}
            <div className="p-4 bg-gradient-to-r from-teal-50 to-blue-50 border-b border-teal-100">
              <div className="flex items-center gap-3 mb-3">
                <img 
                  src={userImage} 
                  alt="Emily Roberts" 
                  className="w-10 h-10 rounded-xl object-cover border-2 border-teal-200 shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-teal-800 text-sm">Emily Roberts</h4>
                  <p className="text-teal-600 text-xs font-medium">Patient • Age 28</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/60 rounded-md p-1.5 text-center">
                  <div className="text-teal-700 font-bold">{vitalSigns.heartRate}</div>
                  <div className="text-teal-600">Heart Rate</div>
                </div>
                <div className="bg-white/60 rounded-md p-1.5 text-center">
                  <div className="text-teal-700 font-bold">{vitalSigns.stressLevel}</div>
                  <div className="text-teal-600">Stress Level</div>
                </div>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <img 
                    src={msg.type === 'user' ? userImage : doctorImage} 
                    alt={msg.sender}
                    className="w-8 h-8 rounded-xl object-cover flex-shrink-0 border-2 border-teal-200"
                  />
                  <div className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="text-xs text-gray-500 mb-1 font-medium">{msg.sender}</div>
                    <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                      msg.type === 'user' 
                        ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-md' 
                        : 'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      {msg.text}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">{msg.time}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Reactions */}
            <div className="px-4 py-3 border-t border-gray-200 flex justify-between">
              {['👍', '❤️', '😊', '🙏', '👏'].map((emoji) => (
                <button key={emoji} className="w-8 h-8 hover:bg-gray-100 rounded-lg flex items-center justify-center text-lg transition-transform hover:scale-110">
                  {emoji}
                </button>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex gap-2">
                <button className="w-8 h-8 hover:bg-white rounded-lg flex items-center justify-center transition border border-gray-300">
                  <Paperclip className="w-3 h-3 text-gray-600" />
                </button>
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                />
                <button
                  onClick={sendMessage}
                  className="w-8 h-8 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-lg flex items-center justify-center hover:from-teal-600 hover:to-blue-600 transition shadow-md"
                >
                  <Send className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedinetVideoCall;