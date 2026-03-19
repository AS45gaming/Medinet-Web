import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaUserMd, FaVideo, FaFileMedical, FaRobot, FaAmbulance, FaQuestionCircle } from 'react-icons/fa';
import { HiOutlineArrowNarrowRight } from 'react-icons/hi';
import { BsCheckCircleFill } from 'react-icons/bs';

const WellifyUserGuide = () => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "Is Wellify free?",
      answer: "Basic features are free. Premium plans unlock AI diagnostics and priority doctor access."
    },
    {
      question: "How secure is my data?",
      answer: "Bank-level encryption + HIPAA compliance. Only you and authorized doctors can access records."
    },
    {
      question: "Can I use Wellify abroad?",
      answer: "Yes! Virtual consultations work globally. Local doctor bookings depend on partnerships."
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Wellify User Guide
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-600">
          Everything you need to know about using our healthcare platform
        </p>
      </div>

      {/* Navigation */}
      <div className="mb-8">
        <nav className="flex flex-wrap justify-center gap-2">
          {[
            { id: 'getting-started', label: 'Getting Started', icon: <BsCheckCircleFill className="mr-2" /> },
            { id: 'booking-doctor', label: 'Booking a Doctor', icon: <FaUserMd className="mr-2" /> },
            { id: 'virtual-consultations', label: 'Virtual Consultations', icon: <FaVideo className="mr-2" /> },
            { id: 'medical-records', label: 'Medical Records', icon: <FaFileMedical className="mr-2" /> },
            { id: 'ai-assistant', label: 'AI Health Assistant', icon: <FaRobot className="mr-2" /> },
            { id: 'emergency', label: 'Emergency Services', icon: <FaAmbulance className="mr-2" /> },
            { id: 'faqs', label: 'FAQs', icon: <FaQuestionCircle className="mr-2" /> }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`px-4 py-2 rounded-full flex items-center ${activeSection === item.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Sections */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Getting Started */}
        {activeSection === 'getting-started' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <BsCheckCircleFill className="text-blue-600 mr-3" />
              Getting Started with Wellify
            </h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">1. Sign Up / Log In</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Visit <a href="https://medinet+.com" className="text-blue-600 underline">Wellify's website</a> or download the Wellify App (iOS/Android)</li>
                  <li>Click <strong>"Sign Up"</strong> and enter your details (email, phone, password)</li>
                  <li>Verify your account via email/SMS</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">2. Complete Your Profile</h3>
                <p className="text-gray-700 mb-2">Go to <strong>Profile → Edit Profile</strong> and fill in:</p>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Personal details (name, age, gender)</li>
                  <li>Medical history (allergies, conditions)</li>
                  <li>Insurance information (optional)</li>
                </ul>
                <div className="mt-3 p-3 bg-blue-100 rounded border-l-4 border-blue-500">
                  <p className="text-blue-800 font-medium">💡 Tip:</p>
                  <p className="text-blue-700">The more details you provide, the better Wellify's AI can assist you!</p>
                </div>
              </div>
              
              <div className="flex justify-center mt-6">
                <a 
                  href="/signup" 
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  Start Your Wellify Journey
                  <HiOutlineArrowNarrowRight className="ml-2" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Booking a Doctor */}
        {activeSection === 'booking-doctor' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaUserMd className="text-blue-600 mr-3" />
              Booking a Doctor Appointment
            </h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">1. Find a Doctor</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Click <strong>"Find Doctor"</strong> on the dashboard</li>
                  <li>Filter by:
                    <ul className="list-circle pl-5 mt-1">
                      <li><strong>Specialty</strong> (Cardiology, Dermatology, etc.)</li>
                      <li><strong>Location</strong> (Nearby clinics/hospitals)</li>
                      <li><strong>Availability</strong> (Same-day or future slots)</li>
                    </ul>
                  </li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">2. Book an Appointment</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Select a doctor and choose a time slot</li>
                  <li>Confirm payment (if required)</li>
                  <li>Receive <strong>confirmation via email/SMS</strong></li>
                </ul>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">📅 Manage Appointments</h3>
                <ul className="list-disc pl-5 space-y-1 text-yellow-700">
                  <li>Reschedule or cancel via <strong>"My Appointments"</strong></li>
                  <li>Get reminders <strong>24 hours before</strong> your visit</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Virtual Consultations */}
        {activeSection === 'virtual-consultations' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaVideo className="text-blue-600 mr-3" />
              Virtual Consultations
            </h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">1. Start a Video Call</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Go to <strong>"Virtual Care" → "Start Consultation"</strong></li>
                  <li>Select a doctor (or get matched automatically)</li>
                  <li>Enter the virtual waiting room</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">2. During the Call</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Share symptoms, upload reports, or describe concerns</li>
                  <li>Get prescriptions, referrals, or medical advice</li>
                </ul>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                <h3 className="text-lg font-semibold text-green-800 mb-2">🔐 Privacy</h3>
                <p className="text-green-700">All calls are <strong>HIPAA-compliant</strong> and encrypted.</p>
              </div>
            </div>
          </div>
        )}

        {/* Medical Records */}
        {activeSection === 'medical-records' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaFileMedical className="text-blue-600 mr-3" />
              Accessing Medical Records
            </h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">1. View Health Data</h3>
                <p className="text-gray-700 mb-2">Go to <strong>"Medical Records"</strong> to see:</p>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Lab reports</li>
                  <li>Prescriptions</li>
                  <li>Vaccination history</li>
                  <li>Doctor notes</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">2. Share Records Securely</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Click <strong>"Share Records"</strong> and enter the recipient's email</li>
                  <li>Set <strong>permissions</strong> (view-only or editable)</li>
                </ul>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                <h3 className="text-lg font-semibold text-purple-800 mb-2">📲 Sync Wearables</h3>
                <p className="text-purple-700">Connect <strong>Apple Health / Google Fit</strong> for real-time updates.</p>
              </div>
            </div>
          </div>
        )}

        {/* AI Health Assistant */}
        {activeSection === 'ai-assistant' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaRobot className="text-blue-600 mr-3" />
              AI Health Assistant
            </h2>
            
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">1. Symptom Checker</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Open <strong>"AI Assistant"</strong> and describe your symptoms</li>
                  <li>Get <strong>possible conditions</strong> and recommended actions</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">2. Medication Reminders</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  <li>Set reminders for pills, injections, or therapies</li>
                  <li>Get alerts via <strong>app notifications or SMS</strong></li>
                </ul>
              </div>
              
              <div className="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-500">
                <h3 className="text-lg font-semibold text-indigo-800 mb-2">💡 AI Tips</h3>
                <ul className="list-disc pl-5 space-y-1 text-indigo-700">
                  <li>"What foods help lower cholesterol?"</li>
                  <li>"Best exercises for back pain?"</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Services */}
        {activeSection === 'emergency' && (
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaAmbulance className="text-blue-600 mr-3" />
              Emergency Services
            </h2>
            
            <div className="space-y-6">
              <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                <h3 className="text-lg font-semibold text-red-800 mb-2">1. Emergency Button</h3>
                <ul className="list-disc pl-5 space-y-1 text-red-700">
                  <li>Tap the <strong>🚨 Emergency</strong> button on the dashboard</li>
                  <li>Wellify will:
                    <ul className="list-circle pl-5 mt-1">
                      <li>Alert nearby hospitals</li>
                      <li>Share your <strong>location & medical history</strong> with responders</li>
                    </ul>
                  </li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">📞 24/7 Helpline</h3>
                <p className="text-blue-700">
                  Call <strong>+1 (800) WELLIFY</strong> for urgent support
                </p>
              </div>
              
              <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">⚠️ Important Note</h3>
                <p className="text-gray-700">
                  For life-threatening emergencies, always call your local emergency number first.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* FAQs */}
        {activeSection === 'faqs' && (
        <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaQuestionCircle className="text-blue-600 mr-3" />
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                        className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 focus:outline-none flex justify-between items-center"
                        onClick={() => toggleFaq(index)}
                    >
                        <span className="font-medium text-gray-900">{faq.question}</span>
                        <svg
                          className={`h-5 w-5 text-gray-500 transform ${expandedFaq === index ? 'rotate-180' : ''}`}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    {expandedFaq === index && (
                        <div className="px-4 py-3 bg-white">
                          <p className="text-gray-700">{faq.answer}</p>
                        </div>
                    )}
                  </div>
              ))}
            </div>
            
            <div className="mt-8 bg-blue-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-800 mb-3">📢 Need Help?</h3>
              <ul className="space-y-2 text-gray-700">
                  <li><strong>Live Chat:</strong> Available 24/7 in the app</li>
                  <li><strong>Email:</strong> support@wellify.com</li>
                  <li><strong>Phone:</strong> +1 (800) WELLIFY</li>
              </ul>
            </div>
            <div className="mt-8 text-center">
              <a
                  href="/services"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                  Start Using Wellify Today
                  <HiOutlineArrowNarrowRight className="ml-2" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WellifyUserGuide;