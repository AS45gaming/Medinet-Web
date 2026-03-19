import React, { useState, ChangeEvent, useEffect } from 'react';
import { Plus, X, Calendar, Download, Printer, Share2, Save, Upload, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ethers } from 'ethers';
import axios from 'axios';
import { toast } from 'sonner';

// Types
interface UploadedFile {
  id: number;
  name: string;
  size: string;
  type: string;
  file: File;
}

interface Medicine {
  id: number;
  name: string;
  strength: string;
  route: string;
  frequency: string;
  duration: string;
  notes: string;
}

interface Vitals {
  bp: string;
  pulse: string;
  spo2: string;
  temp: string;
  weight: string;
  height: string;
}

interface DoctorData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  licenseNumber: string;
  specialization: string;
  yearsOfExperience: number;
  qualifications: string[];
  hospital: string;
  address: string;
  city: string;
  state: string;
  walletAddress?: string;
  nftBadgeId?: string;
  reputationScore?: number;
}

// Web3 Prescription Contract ABI (simplified)
const PRESCRIPTION_CONTRACT_ABI = [
  "function createPrescription(bytes32 prescriptionHash) external",
  "function verifyPrescription(bytes32 prescriptionHash) external view returns (bool)",
  "function getDoctorReputation(address doctor) external view returns (uint256)"
];

// Mock Medicine Database (In real app, fetch from backend)
const MEDICINE_DATABASE = [
  { name: "Paracetamol", generic: "Acetaminophen", dosage: "500mg", type: "Analgesic" },
  { name: "Amoxicillin", generic: "Amoxicillin", dosage: "250mg", type: "Antibiotic" },
  { name: "Ibuprofen", generic: "Ibuprofen", dosage: "400mg", type: "NSAID" },
  { name: "Metformin", generic: "Metformin", dosage: "500mg", type: "Antidiabetic" },
  { name: "Atorvastatin", generic: "Atorvastatin", dosage: "20mg", type: "Statin" },
  { name: "Levothyroxine", generic: "Levothyroxine", dosage: "50mcg", type: "Thyroid" },
  { name: "Lisinopril", generic: "Lisinopril", dosage: "10mg", type: "ACE Inhibitor" },
  { name: "Amlodipine", generic: "Amlodipine", dosage: "5mg", type: "Calcium Blocker" },
  { name: "Omeprazole", generic: "Omeprazole", dosage: "20mg", type: "PPI" },
  { name: "Albuterol", generic: "Salbutamol", dosage: "100mcg", type: "Bronchodilator" }
];

// Doctor NFT Badge Component
const DoctorNFTBadge = ({ doctor }: { doctor: DoctorData }) => {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full">
      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
      <span>NFT Verified Doctor #{doctor.nftBadgeId}</span>
    </div>
  );
};

// Web3 Wallet Component
const Web3WalletInfo = ({ doctor }: { doctor: DoctorData }) => {
  const [balance, setBalance] = useState<string>('0.00');

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-900 to-indigo-900 text-white text-xs rounded-lg">
      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
      <span>Wallet: {formatAddress(doctor.walletAddress || '0x0000...0000')}</span>
      <span className="text-green-300">Ξ{balance}</span>
    </div>
  );
};

// Enhanced QR Code Generator with Web3 Data
const QRCodeGenerator = ({
  prescriptionId,
  doctor,
  prescriptionData
}: {
  prescriptionId: string;
  doctor: DoctorData;
  prescriptionData: any;
}) => {
  const qrData = JSON.stringify({
    prescriptionId,
    doctorId: doctor.licenseNumber,
    doctorWallet: doctor.walletAddress,
    timestamp: Date.now(),
    hash: ethers.id(JSON.stringify(prescriptionData)),
    verificationUrl: `https://healthchain.med/verify/${prescriptionId}`,
    blockchainTx: `0x${Math.random().toString(16).slice(2)}` // Mock transaction hash
  });

  return (
    <div className="w-36 h-36 border-2 border-gray-300 rounded-2xl flex items-center justify-center bg-gradient-to-br from-white to-gray-50 shadow-inner p-2">
      <div className="text-center">
        <QRCodeSVG
          value={qrData}
          size={96}
          level="H"
          includeMargin={false}
          className="mx-auto"
        />
        <div className="text-[6px] text-gray-500 mt-1 font-mono">
          ID: {prescriptionId.slice(-8)}
        </div>
        <div className="text-[6px] text-gray-400">HealthChain Verified</div>
      </div>
    </div>
  );
};

// Medicine Autocomplete Component
const MedicineAutocomplete = ({
  value,
  onChange,
  onSelect
}: {
  value: string;
  onChange: (value: string) => void;
  onSelect: (medicine: any) => void;
}) => {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (value.length >= 3) { // Trigger at 3 letters
      const filtered = MEDICINE_DATABASE.filter(med =>
        med.name.toLowerCase().includes(value.toLowerCase()) ||
        med.generic.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [value]);

  const handleSelect = (medicine: any) => {
    onSelect(medicine);
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
        placeholder="Type 3 letters for suggestions..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => value.length >= 3 && setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
      />

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((medicine, index) => (
            <div
              key={index}
              className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              onMouseDown={() => handleSelect(medicine)}
            >
              <div className="font-medium text-gray-800">{medicine.name}</div>
              <div className="text-xs text-gray-500">
                {medicine.generic} • {medicine.dosage} • {medicine.type}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function EPrescriptionPage() {
  const navigate = useNavigate();
  const handleBackToAppointments = () => {
    navigate('/Appointments-Recive');
  };
  const [showConfirm, setShowConfirm] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([
    { id: 1, name: '', strength: '', route: 'Oral', frequency: 'OD', duration: '3 days', notes: '' }
  ]);
  const [labTests, setLabTests] = useState(['']);
  const [vitals, setVitals] = useState<Vitals>({
    bp: '', pulse: '', spo2: '', temp: '', weight: '', height: ''
  });
  const [followUpDate, setFollowUpDate] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isWeb3Connected, setIsWeb3Connected] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // API Configuration - Same as Doctor Profile
  const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";
  const api = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Add request interceptor to attach token dynamically
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('doctorToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      console.log('[Prescription Editor] API Request:', config.method?.toUpperCase(), config.url);
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Dynamic Doctor Data - Fetch from backend like Doctor Profile
  const [doctorData, setDoctorData] = useState<DoctorData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    licenseNumber: "",
    specialization: "",
    yearsOfExperience: 0,
    qualifications: [],
    hospital: "",
    address: "",
    city: "",
    state: "",
    walletAddress: "",
    nftBadgeId: "",
    reputationScore: 0
  });

  // Branding data state
  const [brandingData, setBrandingData] = useState({
    digitalSignature: {
      signatureStyle: 'digital',
      signatureText: '',
      signatureImage: '',
      includeLicense: true,
      includeSpecialization: true,
      customMessage: '',
      fontColor: '#1e40af',
      backgroundColor: '#ffffff',
      borderColor: '#3b82f6'
    },
    headerSection: {
      clinicName: doctorData.hospital || 'Medical Center',
      clinicLogo: '',
      tagline: ' Healthcare Platform',
      primaryColor: '#0284c7',
      secondaryColor: '#1e40af',
      showContactInfo: true,
      showWalletInfo: true,
      showReputation: true,
      customHeaderFields: []
    }
  });

  // Fetch real doctor data from backend - Same as Doctor Profile
  useEffect(() => {
    const fetchDoctorData = async () => {
      // Check if token exists before making API calls
      const token = localStorage.getItem('doctorToken');
      console.log('[Prescription Editor] Checking token:', token ? `Token exists (${token.substring(0, 20)}...)` : 'NO TOKEN FOUND');
      
      if (!token) {
        console.log('[Prescription Editor] No token found, redirecting to login');
        toast.error('Not authenticated', {
          description: 'Please log in to access prescription editor.',
        });
        navigate('/doctor/login');
        return;
      }

      setIsDataLoading(true);
      try {
        console.log('[Prescription Editor] Fetching doctor data from /api/doctors/me');
        const response = await api.get('/api/doctors/me');
        console.log('[Prescription Editor] Doctor data received:', response.data);
        const doctor = response.data;
        
        // Transform backend data to frontend format
        const updatedDoctorData = {
          firstName: doctor.firstName || '',
          lastName: doctor.lastName || '',
          email: doctor.email || '',
          phone: doctor.phone || '',
          dob: doctor.dob || '',
          gender: doctor.gender || '',
          licenseNumber: doctor.licenseNumber || '',
          specialization: doctor.specialization || '',
          yearsOfExperience: doctor.yearsOfExperience || 0,
          qualifications: doctor.qualifications || [],
          hospital: doctor.hospital || '',
          address: doctor.address || '',
          city: doctor.city || '',
          state: doctor.state || '',
          walletAddress: doctor.walletAddress || '',
          nftBadgeId: doctor.nftBadgeId || '',
          reputationScore: doctor.reputationScore || 0
        };
        
        setDoctorData(updatedDoctorData);

        // Update branding data with real hospital name
        setBrandingData(prev => ({
          ...prev,
          headerSection: {
            ...prev.headerSection,
            clinicName: doctor.hospital || 'Medical Center'
          }
        }));

        // Fetch branding data if available
        try {
          const brandingResponse = await api.get('/api/doctors/prescription-branding');
          if (brandingResponse.data) {
            setBrandingData({
              digitalSignature: brandingResponse.data.digitalSignature || brandingData.digitalSignature,
              headerSection: brandingResponse.data.headerSection || brandingData.headerSection
            });
          }
        } catch (brandingError) {
          console.log('[Prescription Editor] Branding data not available, using defaults');
        }

        toast.success('Doctor profile loaded successfully');
      } catch (error) {
        console.error('[Prescription Editor] Error fetching doctor data:', error);
        toast.error('Failed to load profile data', {
          description: 'Please try refreshing the page.',
        });
        
        // Set minimal fallback data
        setDoctorData({
          firstName: "Loading",
          lastName: "Error",
          email: "",
          phone: "",
          dob: "",
          gender: "",
          licenseNumber: "",
          specialization: "",
          yearsOfExperience: 0,
          qualifications: [],
          hospital: "",
          address: "",
          city: "",
          state: "",
          walletAddress: "",
          nftBadgeId: "",
          reputationScore: 0
        });
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchDoctorData();
  }, [navigate]);

  // Generate prescription ID with blockchain-style format
  const prescriptionId = `RX-${Date.now().toString(16)}-${doctorData.licenseNumber.slice(-4)}`.toUpperCase();

  // Connect to Web3 (mock function)
  const connectWeb3 = async () => {
    setIsLoading(true);
    try {
      // In real app, connect to MetaMask/Web3 wallet
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsWeb3Connected(true);

      // Mock blockchain data fetch
      const mockDoctorData: DoctorData = {
        ...doctorData,
        walletAddress: "0x" + Math.random().toString(16).slice(2, 42),
        reputationScore: Math.floor(Math.random() * 100)
      };
      setDoctorData(mockDoctorData);

      alert('Web3 Wallet Connected! Doctor reputation loaded from blockchain.');
    } catch (error) {
      alert('Failed to connect Web3 wallet');
    } finally {
      setIsLoading(false);
    }
  };

  // Blockchain Prescription Functions
  const saveToBlockchain = async (prescriptionData: any) => {
    if (!isWeb3Connected) {
      alert('Please connect Web3 wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Mock blockchain transaction
      const txHash = `0x${Math.random().toString(16).slice(2, 66)}`;
      await new Promise(resolve => setTimeout(resolve, 2000));

      console.log('Blockchain Transaction:', {
        txHash,
        prescriptionId,
        doctorWallet: doctorData.walletAddress,
        timestamp: Date.now(),
        prescriptionHash: ethers.id(JSON.stringify(prescriptionData))
      });

      alert(`Prescription saved to blockchain!\nTransaction: ${txHash.slice(0, 20)}...`);
      return txHash;
    } catch (error) {
      alert('Blockchain transaction failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced Save Function with Web3
  const handleSavePrescription = async () => {
    setIsLoading(true);

    try {
      // Validate required fields
      const patientName = (document.querySelector('input[placeholder="Enter patient name"]') as HTMLInputElement)?.value;
      if (!patientName) {
        alert('Please enter patient name before saving');
        setIsLoading(false);
        return;
      }

      const prescriptionData = {
        prescriptionId,
        patientName,
        patientAge: (document.querySelector('input[placeholder="Age"]') as HTMLInputElement)?.value,
        patientGender: (document.querySelector('select') as HTMLSelectElement)?.value,
        medicines,
        labTests,
        vitals,
        followUpDate,
        uploadedFiles: uploadedFiles.map(f => ({ name: f.name, type: f.type })),
        doctor: doctorData,
        timestamp: new Date().toISOString(),
        ipfsHash: null // Would be filled after IPFS upload
      };

      // Save to backend (traditional)
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Saved to backend:', prescriptionData);

      // Save to blockchain if Web3 connected
      if (isWeb3Connected) {
        const txHash = await saveToBlockchain(prescriptionData);
        prescriptionData.ipfsHash = `ipfs://${txHash}`;
      }

      alert('Prescription saved successfully!');
    } catch (error) {
      alert('Error saving prescription. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Update medicine name with autocomplete
  const updateMedicine = (id: number, field: keyof Medicine, value: string) => {
    setMedicines(medicines.map(med =>
      med.id === id ? { ...med, [field]: value } : med
    ));
  };

  const addMedicine = () => {
    const newId = Math.max(...medicines.map(m => m.id), 0) + 1;
    setMedicines([...medicines, {
      id: newId,
      name: '',
      strength: '',
      route: 'Oral',
      frequency: 'OD',
      duration: '3 days',
      notes: ''
    }]);
  };

  const removeMedicine = (id: number) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter(med => med.id !== id));
    }
  };

  const handleMedicineSelect = (id: number, medicine: any) => {
    setMedicines(medicines.map(med =>
      med.id === id ? {
        ...med,
        name: medicine.name,
        strength: medicine.dosage
      } : med
    ));
  };

  // Format doctor info
  const doctorFullName = `Dr. ${doctorData.firstName} ${doctorData.lastName}`;
  const qualifications = doctorData.qualifications.join(', ');
  const doctorExperience = `${doctorData.yearsOfExperience}+ years experience`;

  // Header component
  const HeaderSection = () => (
    <div className="bg-gradient-to-r from-teal-600 via-blue-600 to-indigo-700 text-white p-8">
      {/* Top Bar with Web3 Connection */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={handleBackToAppointments}
          className="flex items-center gap-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-all backdrop-blur-sm text-sm"
        >
          <ArrowLeft size={16} />
          <span className="font-medium">Back to Appointments</span>
        </button>

        <div className="flex items-center gap-3">
          {!isWeb3Connected ? (
            <button
              onClick={connectWeb3}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all text-sm font-semibold"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                '🔗 Connect Web3 Wallet'
              )}
            </button>
          ) : (
            <Web3WalletInfo doctor={doctorData} />
          )}

          {brandingData.headerSection.showContactInfo && (
            <div className="text-right text-sm bg-white/10 backdrop-blur-sm rounded-2xl p-3">
              <p className="font-semibold text-white">Contact: {doctorData.phone}</p>
              <p className="text-blue-100 text-xs">{doctorData.address}, {doctorData.city}</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-white to-blue-100 rounded-full flex items-center justify-center text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-indigo-600 font-bold text-3xl shadow-lg">
                H+
              </div>
              {isWeb3Connected && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {brandingData.headerSection.clinicName}
              </h1>
              <p className="text-blue-100 text-sm mt-1">{brandingData.headerSection.tagline}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Doctor Info Grid */}
      <div className="mt-6 pt-6 border-t border-blue-400/30">
        <div className="grid grid-cols-4 gap-6 text-sm">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <p className="text-blue-100 text-xs uppercase tracking-wide">Doctor</p>
            <p className="font-bold text-xl text-white mt-1">{doctorFullName}</p>
            <p className="text-blue-100 text-sm">{qualifications}</p>
            <div className="mt-2">
              <DoctorNFTBadge doctor={doctorData} />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <p className="text-blue-100 text-xs uppercase tracking-wide">Specialization</p>
            <p className="font-bold text-lg text-white mt-1">{doctorData.specialization}</p>
            <p className="text-blue-100 text-sm">{doctorExperience}</p>
            {isWeb3Connected && brandingData.headerSection.showReputation && (
              <div className="mt-2 text-xs text-green-300">
                ⭐ Reputation Score: {doctorData.reputationScore}/100
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <p className="text-blue-100 text-xs uppercase tracking-wide">Hospital</p>
            <p className="font-bold text-lg text-white mt-1">{doctorData.hospital}</p>
            <p className="text-blue-100 text-sm">{doctorData.city}, {doctorData.state}</p>
            <p className="text-blue-100 text-xs mt-1">{doctorData.email}</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-right">
            <p className="text-blue-100 text-xs uppercase tracking-wide">Registration</p>
            <p className="font-bold text-lg text-white mt-1">{doctorData.licenseNumber}</p>
            <p className="text-blue-100 text-sm">Valid until: 2030</p>
            {isWeb3Connected && (
              <p className="text-blue-100 text-xs mt-1">Blockchain Verified ✓</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Digital Signature Component
  const DigitalSignatureSection = () => (
    <div className="border-2 border-white rounded-2xl p-6 bg-gradient-to-r from-gray-50 via-white to-slate-50 shadow-sm">
      <div className="flex justify-between items-center">
        <div>
          <div className="text-sm font-semibold text-gray-600 mb-3">Digital Signature</div>
          <div 
            className="border-2 rounded-2xl p-6 bg-gradient-to-br w-80 h-32 flex flex-col items-center justify-center shadow-inner"
            style={{
              backgroundColor: brandingData.digitalSignature.backgroundColor,
              borderColor: brandingData.digitalSignature.borderColor
            }}
          >
            {brandingData.digitalSignature.signatureStyle === 'text' ? (
              <span 
                className="font-bold text-2xl italic mb-2"
                style={{ color: brandingData.digitalSignature.fontColor }}
              >
                {brandingData.digitalSignature.signatureText || doctorFullName}
              </span>
            ) : (
              <span 
                className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 font-bold text-2xl italic mb-2"
              >
                {doctorFullName}
              </span>
            )}
            <div className="text-xs text-gray-500 text-center">
              {brandingData.digitalSignature.includeLicense && (
                <p>License: {doctorData.licenseNumber}</p>
              )}
              {brandingData.digitalSignature.includeSpecialization && (
                <p>Specialization: {doctorData.specialization}</p>
              )}
              {brandingData.digitalSignature.customMessage && (
                <p className="text-blue-600 font-medium">{brandingData.digitalSignature.customMessage}</p>
              )}
              {isWeb3Connected && (
                <p className="text-green-600 font-medium">✓ Blockchain Signed</p>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Digitally signed on {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        <div className="text-center">
          <QRCodeGenerator
            prescriptionId={prescriptionId}
            doctor={doctorData}
            prescriptionData={{
              medicines,
              vitals,
              doctor: doctorData
            }}
          />
          <p className="text-xs text-gray-500 mt-3">Scan to verify on blockchain</p>
          <p className="text-[10px] text-gray-400 mt-1 font-mono">
            Prescription ID: {prescriptionId}
          </p>
          {isWeb3Connected && (
            <div className="text-[10px] text-green-600 font-medium mt-1">
              ● Live on HealthChain
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 p-6">
      <div className="max-w-7xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
        {/* Loading State */}
        {isDataLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading doctor profile...</p>
              <p className="text-gray-400 text-sm mt-2">Please wait while we fetch your information</p>
            </div>
          </div>
        ) : (
          <>
            <HeaderSection />

            <div className="p-8 space-y-8">
              {/* Prescription Table with Autocomplete */}
              <div className="border-2 border-white rounded-2xl p-6 bg-gradient-to-r from-sky-50 via-white to-blue-50 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="w-3 h-8 bg-gradient-to-b from-sky-500 to-blue-600 rounded-full"></div>
                    Prescription / Medication
                  </h2>
                  <button
                    onClick={addMedicine}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all text-sm font-semibold"
                  >
                    <Plus size={16} />
                    Add Medicine
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-blue-100 to-cyan-100">
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700 rounded-l-xl">Medicine Name *</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Strength/Dose</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Route</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Frequency</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Duration</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Notes</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700 rounded-r-xl">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {medicines.map((med) => (
                        <tr key={med.id} className="border-b border-gray-100 hover:bg-blue-50/30 transition-colors">
                          <td className="px-4 py-3">
                            <MedicineAutocomplete
                              value={med.name}
                              onChange={(value) => updateMedicine(med.id, 'name', value)}
                              onSelect={(medicine) => handleMedicineSelect(med.id, medicine)}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
                              placeholder="e.g., 500mg"
                              value={med.strength}
                              onChange={(e) => updateMedicine(med.id, 'strength', e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
                              value={med.route}
                              onChange={(e) => updateMedicine(med.id, 'route', e.target.value)}
                            >
                              <option value="Oral">Oral</option>
                              <option value="IV">IV</option>
                              <option value="IM">IM</option>
                              <option value="SC">SC</option>
                              <option value="Topical">Topical</option>
                              <option value="Inhalation">Inhalation</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
                              value={med.frequency}
                              onChange={(e) => updateMedicine(med.id, 'frequency', e.target.value)}
                            >
                              <option value="OD">Once Daily</option>
                              <option value="BD">Twice Daily</option>
                              <option value="TDS">Thrice Daily</option>
                              <option value="QID">Four Times Daily</option>
                              <option value="PRN">As Needed</option>
                              <option value="HS">At Bedtime</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
                              placeholder="e.g., 5 days"
                              value={med.duration}
                              onChange={(e) => updateMedicine(med.id, 'duration', e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/70"
                              placeholder="Additional notes..."
                              value={med.notes}
                              onChange={(e) => updateMedicine(med.id, 'notes', e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => removeMedicine(med.id)}
                              disabled={medicines.length === 1}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Remove medicine"
                            >
                              <X size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <DigitalSignatureSection />

              {/* Action Buttons with Web3 Status */}
              <div className="bg-gradient-to-r from-blue-50 via-white to-cyan-50 -mx-8 -mb-8 mt-8 px-8 py-10 rounded-b-2xl border-t border-gray-100">
                <div className="flex flex-col items-center gap-6">
                  {/* Web3 Status */}
                  {isWeb3Connected && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full text-sm font-semibold">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      Connected to HealthChain • Reputation: {doctorData.reputationScore} • Gas: 15 Gwei
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-8">
                    {/* Save Prescription Button */}
                    <button
                      onClick={handleSavePrescription}
                      disabled={isLoading}
                      className="group relative"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-r ${isWeb3Connected ? 'from-green-400 to-emerald-400' : 'from-blue-400 to-cyan-400'} rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity`}></div>
                      <div className={`relative flex flex-col items-center gap-3 px-10 py-6 bg-gradient-to-br ${isWeb3Connected ? 'from-green-500 via-emerald-500 to-teal-600' : 'from-blue-500 via-cyan-500 to-sky-600'} text-white rounded-2xl hover:scale-105 transition-all shadow-xl hover:shadow-2xl ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}>
                        {isLoading ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <Save size={36} strokeWidth={2} />
                            {isWeb3Connected && (
                              <div className="absolute -top-2 -right-2 w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
                            )}
                          </>
                        )}
                        <span className="font-bold text-sm">
                          {isLoading ? 'Processing...' : isWeb3Connected ? 'Save to Blockchain' : 'Save Prescription'}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}