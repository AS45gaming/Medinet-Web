import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── i18n Translations ────────────────────────────────────────────────────────
const translations = {
  en: {
    dashboard: 'Doctor Dashboard',
    welcome: 'Welcome back',
    home: 'Home',
    logout: 'Logout',
    language: 'Language',
    settings: 'Settings',
    overview: 'Overview',
    profile: 'Profile',
    credentials: 'Credentials',
    settingsTab: 'Settings',
    totalPatients: 'Total Patients',
    satisfaction: 'Satisfaction',
    monthlyRevenue: 'Monthly Revenue',
    todayAppts: "Today's Appointments",
    lifetime: 'Lifetime',
    positiveFeedback: 'Positive feedback',
    thisMonth: 'March 2026',
    scheduled: 'Scheduled',
    bookAppointment: 'Book Appointment',
    consultation: 'CONSULTATION',
    inPerson: 'In-person',
    virtual: 'Virtual',
    next: 'Next',
    avgWait: 'Avg Wait',
    response: 'Response',
    hospital: 'Hospital',
    aboutMe: 'About Me',
    expertise: 'Areas of Expertise',
    specialties: 'Specialties',
    procedures: 'Procedures',
    awards: 'Awards & Recognition',
    contact: 'Contact',
    languages: 'Languages',
    education: 'Education',
    certifications: 'Certifications',
    qualifications: 'Qualifications',
    editProfile: 'Edit Profile',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    addEdu: 'Add Education',
    addCert: 'Add Certification',
    personalInfo: 'Personal Information',
    consultSettings: 'Consultation Settings',
    appearance: 'Theme & Appearance',
    verified: '✓ Verified & Approved',
    available: 'Available Today',
    mciLicensed: 'MCI Licensed',
    yrsExp: 'yrs experience',
    reviews: 'reviews',
    todaySchedule: "Today's Schedule",
    weeklyAppts: 'Weekly Appointments',
    monthlyTrend: 'Monthly Revenue Trend',
    satisfactionBreakdown: 'Patient Satisfaction Breakdown',
    firstName: 'First Name',
    lastName: 'Last Name',
    specialization: 'Specialization',
    licenseNo: 'License No.',
    phone: 'Phone',
    email: 'Email',
    inPersonFee: 'In-person Fee (₹)',
    virtualFee: 'Virtual Fee (₹)',
    degree: 'Degree',
    institution: 'Institution',
    year: 'Year',
    certName: 'Certification Name',
    orgName: 'Issuing Organization',
    profileSaved: 'Profile saved successfully',
    eduAdded: 'Education added successfully',
    certAdded: 'Certification added successfully',
    infoSaved: 'Personal info saved',
    consultSaved: 'Consultation settings saved',
    themeDefault: 'Default',
    themeDark: 'Dark',
    themeWhite: 'White',
    changePhoto: 'Change Photo',
    defaultDesc: 'Ice blue professional',
    darkDesc: 'Easy on the eyes',
    whiteDesc: 'Clean minimal',
    loading: 'Loading...',
    error: 'Error loading data',
    retry: 'Retry',
    noData: 'No data available',
    regInfo: 'Registration Info',
    joined: 'Joined',
    uniqueId: 'Unique ID',
    gender: 'Gender',
    dob: 'Date of Birth',
    location: 'Location Info',
    address: 'Address',
    city: 'City',
    state: 'State',
    zip: 'ZIP Code',
    emergency: 'Emergency Contact',
    relation: 'Relationship',
    bank: 'Bank Details',
    accNo: 'Account Number',
    ifsc: 'IFSC Code',
    branch: 'Branch',
    social: 'Social Media',
    linkedin: 'LinkedIn',
    twitter: 'Twitter',
  },
  // ... (keep all other translations as they were)
  hi: {
    dashboard: 'डॉक्टर डैशबोर्ड',
    welcome: 'वापस स्वागत है',
    home: 'होम',
    logout: 'लॉगआउट',
    language: 'भाषा',
    settings: 'सेटिंग्स',
    overview: 'अवलोकन',
    profile: 'प्रोफ़ाइल',
    credentials: 'योग्यता',
    settingsTab: 'सेटिंग्स',
    totalPatients: 'कुल मरीज़',
    satisfaction: 'संतुष्टि',
    monthlyRevenue: 'मासिक आय',
    todayAppts: 'आज की नियुक्तियाँ',
    lifetime: 'जीवनकाल',
    positiveFeedback: 'सकारात्मक प्रतिक्रिया',
    thisMonth: 'मार्च 2026',
    scheduled: 'अनुसूचित',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    consultation: 'परामर्श',
    inPerson: 'व्यक्तिगत रूप से',
    virtual: 'ऑनलाइन',
    next: 'अगला',
    avgWait: 'औसत प्रतीक्षा',
    response: 'प्रतिक्रिया',
    hospital: 'अस्पताल',
    aboutMe: 'मेरे बारे में',
    expertise: 'विशेषज्ञता के क्षेत्र',
    specialties: 'विशेषताएं',
    procedures: 'प्रक्रियाएं',
    awards: 'पुरस्कार एवं मान्यता',
    contact: 'संपर्क',
    languages: 'भाषाएं',
    education: 'शिक्षा',
    certifications: 'प्रमाणपत्र',
    qualifications: 'योग्यता',
    editProfile: 'प्रोफ़ाइल संपादित करें',
    saveChanges: 'परिवर्तन सहेजें',
    cancel: 'रद्द करें',
    addEdu: 'शिक्षा जोड़ें',
    addCert: 'प्रमाणपत्र जोड़ें',
    personalInfo: 'व्यक्तिगत जानकारी',
    consultSettings: 'परामर्श सेटिंग्स',
    appearance: 'थीम और उपस्थिति',
    verified: '✓ सत्यापित एवं स्वीकृत',
    available: 'आज उपलब्ध',
    mciLicensed: 'MCI लाइसेंस प्राप्त',
    yrsExp: 'साल का अनुभव',
    reviews: 'समीक्षाएं',
    todaySchedule: 'आज का कार्यक्रम',
    weeklyAppts: 'साप्ताहिक नियुक्तियाँ',
    monthlyTrend: 'मासिक आय का रुझान',
    satisfactionBreakdown: 'मरीज़ संतुष्टि विवरण',
    firstName: 'पहला नाम',
    lastName: 'अंतिम नाम',
    specialization: 'विशेषज्ञता',
    licenseNo: 'लाइसेंस नंबर',
    phone: 'फ़ोन',
    email: 'ईमेल',
    inPersonFee: 'व्यक्तिगत शुल्क (₹)',
    virtualFee: 'ऑनलाइन शुल्क (₹)',
    degree: 'डिग्री',
    institution: 'संस्थान',
    year: 'वर्ष',
    certName: 'प्रमाणपत्र का नाम',
    orgName: 'जारी करने वाली संस्था',
    profileSaved: 'प्रोफ़ाइल सफलतापूर्वक सहेजी गई',
    eduAdded: 'शिक्षा सफलतापूर्वक जोड़ी गई',
    certAdded: 'प्रमाणपत्र सफलतापूर्वक जोड़ा गया',
    infoSaved: 'व्यक्तिगत जानकारी सहेजी गई',
    consultSaved: 'परामर्श सेटिंग्स सहेजी गई',
    themeDefault: 'डिफ़ॉल्ट',
    themeDark: 'डार्क',
    themeWhite: 'व्हाइट',
    changePhoto: 'फोटो बदलें',
    defaultDesc: 'पेशेवर आइस ब्लू',
    darkDesc: 'आंखों के लिए आरामदायक',
    whiteDesc: 'क्लीन और मिनिमल',
    loading: 'लोड हो रहा है...',
    error: 'डेटा लोड करने में त्रुटि',
    retry: 'पुनः प्रयास करें',
    noData: 'कोई डेटा उपलब्ध नहीं',
  },
  or: {
    dashboard: 'ଡକ୍ଟର ଡ୍ୟାସବୋର୍ଡ',
    welcome: 'ସ୍ୱାଗତମ୍',
    home: 'ମୁଖ୍ୟ ପୃଷ୍ଠା',
    logout: 'ଲଗ୍‌ଆଉଟ୍',
    language: 'ଭାଷା',
    settings: 'ସେଟିଙ୍ଗସ୍',
    overview: 'ସମୀକ୍ଷା',
    profile: 'ପ୍ରୋଫାଇଲ୍',
    credentials: 'ଯୋଗ୍ୟତା',
    settingsTab: 'ସେଟିଙ୍ଗସ୍',
    totalPatients: 'ମୋଟ ରୋଗୀ',
    satisfaction: 'ସନ୍ତୋଷ',
    monthlyRevenue: 'ମାସିକ ଆୟ',
    todayAppts: 'ଆଜିର ଆପଏଣ୍ଟମେଣ୍ଟ',
    lifetime: 'ସାରା ଜୀବନ',
    positiveFeedback: 'ସକାରାତ୍ମକ ପ୍ରତିକ୍ରିୟା',
    thisMonth: 'ମାର୍ଚ୍ଚ ୨୦୨୬',
    scheduled: 'ନିର୍ଧାରିତ',
    bookAppointment: 'ଆପଏଣ୍ଟମେଣ୍ଟ ବୁକ୍ କରନ୍ତୁ',
    consultation: 'ପରାମର୍ଶ',
    inPerson: 'ସାକ୍ଷାତକାର',
    virtual: 'ଅନଲାଇନ୍',
    next: 'ପରବର୍ତ୍ତୀ',
    avgWait: 'ହାରାହାରି ଅପେକ୍ଷା',
    response: 'ପ୍ରତିକ୍ରିୟା',
    hospital: 'ଡାକ୍ତରଖାନା',
    aboutMe: 'ମୋ ବିଷୟରେ',
    expertise: 'ବିଶେଷଜ୍ଞତା',
    specialties: 'ବିଶେଷତ୍ୱ',
    procedures: 'ପ୍ରକ୍ରିୟା',
    awards: 'ପୁରସ୍କାର ଓ ସ୍ୱୀକୃତି',
    contact: 'ଯୋଗାଯୋଗ',
    languages: 'ଭାଷା',
    education: 'ଶିକ୍ଷା',
    certifications: 'ପ୍ରମାଣପତ୍ର',
    qualifications: 'ଯୋଗ୍ୟତା',
    editProfile: 'ପ୍ରୋଫାଇଲ୍ ସଂଶୋଧନ',
    saveChanges: 'ସଂରକ୍ଷଣ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍',
    addEdu: 'ଶିକ୍ଷା ଯୋଡନ୍ତୁ',
    addCert: 'ପ୍ରମାଣପତ୍ର ଯୋଡନ୍ତୁ',
    personalInfo: 'ବ୍ୟକ୍ତିଗତ ସୂଚନା',
    consultSettings: 'ପରାମର୍ଶ ସେଟିଙ୍ଗସ୍',
    appearance: 'ଥୀମ୍',
    verified: '✓ ଯାଞ୍ଚ ହୋଇଛି',
    available: 'ଆଜି ଉପଲବ୍ଧ',
    mciLicensed: 'MCI ଲାଇସେନ୍ସ ପ୍ରାପ୍ତ',
    yrsExp: 'ବର୍ଷର ଅଭିଜ୍ଞତା',
    reviews: 'ସମୀକ୍ଷା',
    todaySchedule: 'ଆଜିର କାର୍ଯ୍ୟସୂଚୀ',
    weeklyAppts: 'ସାପ୍ତାହିକ ଆପଏଣ୍ଟମେଣ୍ଟ',
    monthlyTrend: 'ମାସିକ ଆୟ',
    satisfactionBreakdown: 'ରୋଗୀ ସନ୍ତୋଷ ବିବରଣୀ',
    firstName: 'ପ୍ରଥମ ନାମ',
    lastName: 'ଶେଷ ନାମ',
    specialization: 'ବିଶେଷଜ୍ଞତା',
    licenseNo: 'ଲାଇସେନ୍ସ ନମ୍ବର',
    phone: 'ଫୋନ୍',
    email: 'ଇମେଲ୍',
    inPersonFee: 'ଫିସ୍ (₹)',
    virtualFee: 'ଅନଲାଇନ୍ ଫିସ୍ (₹)',
    degree: 'ଡିଗ୍ରୀ',
    institution: 'ଅନୁଷ୍ଠାନ',
    year: 'ବର୍ଷ',
    certName: 'ପ୍ରମାଣପତ୍ର ନାମ',
    orgName: 'ପ୍ରଦାନକାରୀ ସଂସ୍ଥା',
    profileSaved: 'ପ୍ରୋଫାଇଲ୍ ସଂରକ୍ଷିତ ହେଲା',
    eduAdded: 'ଶିକ୍ଷା ଯୋଡା ଗଲା',
    certAdded: 'ପ୍ରମାଣପତ୍ର ଯୋଡା ଗଲା',
    infoSaved: 'ସୂଚନା ସଂରକ୍ଷିତ ହେଲା',
    consultSaved: 'ସେଟିଙ୍ଗସ୍ ସଂରକ୍ଷିତ ହେଲା',
    themeDefault: 'ଡିଫଲ୍ଟ',
    themeDark: 'ଡାର୍କ',
    themeWhite: 'ହ୍ୱାଇଟ୍',
    changePhoto: 'ଫଟୋ ବଦଳାନ୍ତୁ',
    defaultDesc: 'ପ୍ରଫେସନାଲ୍ ଆଇସ୍ ବ୍ଲୁ',
    darkDesc: 'ଆଖି ପାଇଁ ଆରାମଦାୟକ',
    whiteDesc: 'କ୍ଲିନ୍ ଓ ମିନିମଲ୍',
    loading: 'ଲୋଡ୍ ହେଉଛି...',
    error: 'ତ୍ରୁଟି ଘଟିଛି',
    retry: 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ',
    noData: 'କୌଣସି ତଥ୍ୟ ନାହିଁ',
  },
};

// ─── Theme System ─────────────────────────────────────────────────────────────
const themes = {
  default: {
    name: 'Default',
    bg: 'linear-gradient(145deg, #e8f4f8 0%, #dde9f0 30%, #e4ecf2 60%, #d6e8f0 100%)',
    bgSolid: '#e0edf4',
    surface: 'rgba(255,255,255,0.82)',
    surfaceAlt: 'rgba(240,248,252,0.9)',
    surfaceSolid: '#f3f8fb',
    border: 'rgba(180,210,228,0.55)',
    borderSolid: '#c5dde9',
    accent: '#3b6fd4',
    accentLight: '#dbeafe',
    accentGrad: 'linear-gradient(135deg, #4f8ef7, #6366f1)',
    text: '#1e2d3d',
    textMid: '#3d5166',
    textMuted: '#7a90a4',
    cardShadow: '0 4px 18px rgba(59,111,212,0.10), 0 1px 4px rgba(0,0,0,0.06)',
    cardShadowHov: '0 12px 36px rgba(59,111,212,0.18)',
    headerBg: 'rgba(230,242,249,0.96)',
    green: '#0d9f6e',
    greenBg: '#d1f5e8',
    purple: '#5b4fcf',
    purpleBg: '#ebe8ff',
    yellow: '#c8850a',
    yellowBg: '#fef3c7',
    red: '#dc3545',
    consultGrad: 'linear-gradient(135deg, #4f8ef7 0%, #5b6af4 50%, #7c3aed 100%)',
    grayCard: 'rgba(220,232,240,0.7)',
    grayBorder: '#b8cdd8',
    iceBlue: '#c8e4f0',
    iceBlueDark: '#9ec6d8',
  },
  dark: {
    name: 'Dark Mode',
    bg: '#0f172a',
    bgSolid: '#1e293b',
    surface: 'rgba(30, 41, 59, 0.8)',
    surfaceAlt: '#334155',
    surfaceSolid: '#1e293b',
    border: 'rgba(51, 65, 85, 0.5)',
    borderSolid: '#334155',
    accent: '#38bdf8',
    accentLight: 'rgba(56, 189, 248, 0.1)',
    accentGrad: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    text: '#f1f5f9',
    textMid: '#cbd5e1',
    textMuted: '#94a3b8',
    cardShadow: '0 4px 20px rgba(0,0,0,0.4)',
    cardShadowHov: '0 12px 40px rgba(0,0,0,0.6)',
    headerBg: 'rgba(15, 23, 42, 0.9)',
    green: '#10b981',
    greenBg: 'rgba(16, 185, 129, 0.15)',
    purple: '#818cf8',
    purpleBg: 'rgba(129, 140, 248, 0.15)',
    yellow: '#fbbf24',
    yellowBg: 'rgba(251, 191, 36, 0.15)',
    red: '#ef4444',
    consultGrad: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
    grayCard: '#1e293b',
    grayBorder: '#334155',
  },
  white: {
    name: 'Clean White',
    bg: '#ffffff',
    bgSolid: '#f8fafc',
    surface: '#ffffff',
    surfaceAlt: '#f1f5f9',
    surfaceSolid: '#f8fafc',
    border: '#e2e8f0',
    borderSolid: '#cbd5e1',
    accent: '#2563eb',
    accentLight: '#eff6ff',
    accentGrad: 'linear-gradient(135deg, #2563eb, #3b82f6)',
    text: '#0f172a',
    textMid: '#334155',
    textMuted: '#64748b',
    cardShadow: '0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
    cardShadowHov: '0 10px 15px -3px rgba(0,0,0,0.1)',
    headerBg: 'rgba(255, 255, 255, 0.95)',
    green: '#059669',
    greenBg: '#ecfdf5',
    purple: '#4f46e5',
    purpleBg: '#eef2ff',
    yellow: '#d97706',
    yellowBg: '#fffbeb',
    red: '#dc2626',
    consultGrad: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
    grayCard: '#f1f5f9',
    grayBorder: '#e2e8f0',
  },
};

// ─── API Service ──────────────────────────────────────────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const DOCTORS_BASE = `${API_BASE_URL}/api/doctors`;

class DoctorService {
  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('doctorToken') || localStorage.getItem('token') || localStorage.getItem('auth_token');
    }
    return null;
  }

  private getHeaders(): Record<string, string> {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  private async handleResponse(res: Response) {
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.message || `HTTP ${res.status}`);
    }
    return res.json();
  }

  // ── GET /doctors/me  (JWT-authenticated, returns current doctor) ───────────
  async getMyProfile() {
    const res = await fetch(`${DOCTORS_BASE}/me`, { headers: this.getHeaders() });
    return this.handleResponse(res);
  }

  // ── PUT /doctors/profile  (JWT-authenticated, partial update) ─────────────
  async updateMyProfile(data: Partial<Doctor>) {
    // Strip read-only / sensitive front-end-only fields before sending
    const { id, verified, isApproved, reviewCount, totalPatients,
            satisfactionRate, rating, ...payload } = data as any;
    const res = await fetch(`${DOCTORS_BASE}/profile`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse(res);
  }

  // ── GET /doctors/stats  (JWT-authenticated) ───────────────────────────────
  async getDoctorStats() {
    const res = await fetch(`${DOCTORS_BASE}/stats`, { headers: this.getHeaders() });
    return this.handleResponse(res);
  }

  // ── POST /doctors/education ───────────────────────────────────────────────
  async addEducation(education: Omit<Education, 'id'>) {
    const res = await fetch(`${DOCTORS_BASE}/education`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(education),
    });
    return this.handleResponse(res);
  }

  // Education removal via profile update (replace array)
  async removeEducation(allEducations: Education[]) {
    return this.updateMyProfile({ educations: allEducations } as any);
  }

  // ── POST /doctors/certifications ──────────────────────────────────────────
  async addCertification(certification: Omit<Certification, 'id'>) {
    const res = await fetch(`${DOCTORS_BASE}/certifications`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(certification),
    });
    return this.handleResponse(res);
  }

  // Certification removal via profile update (replace array)
  async removeCertification(allCertifications: Certification[]) {
    return this.updateMyProfile({ certifications: allCertifications } as any);
  }

  // ── POST /doctors/profile-image (URL-based update) ────────────────────────
  async updateProfileImage(imageUrl: string) {
    const res = await fetch(`${DOCTORS_BASE}/profile`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({ image: imageUrl }),
    });
    return this.handleResponse(res);
  }
}

const doctorService = new DoctorService();

// ─── Types ────────────────────────────────────────────────────────────────────
interface Doctor {
  id: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber: string;
  specialization: string;
  yearsOfExperience: number;
  qualifications: string[];
  hospital: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  about: string;
  consultationFee: number;
  virtualFee: number;
  languages: string[];
  verified: boolean;
  isApproved: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  totalPatients: number;
  satisfactionRate: number;
  averageWaitTime: string;
  responseTime: string;
  availability: string;
  availabilityType: string;
  nextAvailableSlot: string;
  image?: string;          // backend field name
  photoUrl?: string;       // alias used in UI
  educations: Education[];
  certifications: Certification[];
  awards: string[];
  specialties: string[];
  procedures: string[];
  // New fields from DB
  dob?: string;
  gender?: string;
  uniqueToken?: string;
  specialtySlug?: string;
  locationInfo?: any;
  contact?: any;
  socialMedia?: any;
  emergencyContact?: any;
  bankDetails?: any;
  privacySettings?: any;
  appointmentSettings?: any;
  digitalSignature?: any;
  headerSection?: any;
  createdAt?: string;
  updatedAt?: string;
}

// Normalise a raw backend doctor document to our Doctor interface
function normaliseDoctor(raw: any): Doctor {
  return {
    ...raw,
    id: raw._id || raw.id || '',
    // safe defaults for optional array fields
    qualifications: raw.qualifications || [],
    educations:     raw.educations     || [],
    certifications: raw.certifications || [],
    awards:         raw.awards         || [],
    specialties:    raw.specialties    || [],
    procedures:     raw.procedures     || [],
    languages:      raw.languages      || [],
    // convenience alias
    photoUrl: raw.image || raw.photoUrl || undefined,
    // numeric defaults
    consultationFee:  raw.consultationFee  ?? 0,
    virtualFee:       raw.virtualFee       ?? 0,
    yearsOfExperience: raw.yearsOfExperience ?? 0,
    rating:           raw.rating           ?? 0,
    reviewCount:      raw.reviewCount      ?? 0,
    totalPatients:    raw.totalPatients    ?? 0,
    satisfactionRate: raw.satisfactionRate ?? 0,
    averageWaitTime:  raw.averageWaitTime  || '15 min',
    responseTime:     raw.responseTime     || 'Within 2 hrs',
    availability:     raw.availability     || 'Available Today',
    availabilityType: raw.availabilityType || 'both',
    nextAvailableSlot: raw.nextAvailableSlot || '',
    about:            raw.about            || '',
    dob:              raw.dob,
    gender:           raw.gender           || 'Male',
    uniqueToken:      raw.uniqueToken      || '',
    specialtySlug:    raw.specialtySlug    || '',
    locationInfo:     raw.locationInfo     || {},
    contact:          raw.contact          || {},
    socialMedia:      raw.socialMedia      || {},
    emergencyContact: raw.emergencyContact || {},
    bankDetails:      raw.bankDetails      || {},
    privacySettings:  raw.privacySettings  || {},
    appointmentSettings: raw.appointmentSettings || {},
    digitalSignature: raw.digitalSignature || {},
    headerSection:    raw.headerSection    || {},
    createdAt:        raw.createdAt,
    updatedAt:        raw.updatedAt,
  };
}

interface Education {
  id?: string;
  degree: string;
  institution: string;
  year: string;
}

interface Certification {
  id?: string;
  name: string;
  issuingOrganization: string;
  year: string;
}

interface DashboardStats {
  totalPatients: number;
  satisfactionRate: number;
  monthlyRevenue: number;
  todayAppointments: number;
  weeklyAppointments: WeeklyAppointment[];
  monthlyRevenueData: MonthlyRevenueData[];
  satisfactionBreakdown: SatisfactionBreakdown[];
  todaySchedule: TodayAppointment[];
}

interface WeeklyAppointment {
  day: string;
  count: number;
}

interface MonthlyRevenueData {
  month: string;
  amount: number;
}

interface SatisfactionBreakdown {
  rating: string;
  percentage: number;
}

interface TodayAppointment {
  id: string;
  patientName: string;
  time: string;
  type: string;
  avatar?: string;
}

// ─── Sub-components ────────────────────────────────────────────────────────
function MiniBarChart({ data, color }) {
  const max = Math.max(...data.map(d => (d.val || d.count || 0)), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 60, marginTop: 10 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <div style={{
            width: '100%',
            height: `${((d.val || d.count || 0) / max) * 100}%`,
            background: color,
            borderRadius: '4px 4px 2px 2px',
            opacity: 0.85,
            transition: 'height 0.3s ease',
          }} />
          <span style={{ fontSize: 9, color: '#888', fontWeight: 600 }}>{d.month || d.day?.substring(0, 3)}</span>
        </div>
      ))}
    </div>
  );
}

function RadialProgress({ value, size = 84, stroke = 9, color, bg }) {
  const radius = (size - stroke) / 2;
  const circum = radius * 2 * Math.PI;
  const offset = circum - (value / 100) * circum;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={radius} stroke={bg} strokeWidth={stroke} fill="none" />
      <circle cx={size/2} cy={size/2} r={radius} stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={circum} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s' }} />
    </svg>
  );
}

function Stars({ rating, color }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= rating ? color : '#ccc', fontSize: 13 }}>★</span>
      ))}
    </div>
  );
}

function DoctorPhotoHolder({ doctor, t, size = 130, tr, onPhotoChange }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: 28, overflow: 'hidden',
        border: `4px solid ${t.surface}`, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        background: t.accentGrad, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {doctor.photoUrl || doctor.image ? (
          <img src={doctor.photoUrl || doctor.image} alt="Doctor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: size * 0.4, color: '#fff', fontWeight: 800 }}>{doctor.firstName[0]}{doctor.lastName[0]}</span>
        )}
      </div>
      <label style={{
        position: 'absolute', bottom: -6, right: -6, width: 36, height: 36, borderRadius: '50%',
        background: t.surface, border: `1px solid ${t.border}`, boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        transition: 'transform 0.2s',
      }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
        <input type="file" hidden accept="image/*" onChange={e => e.target.files?.[0] && onPhotoChange(e.target.files[0])} />
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.5}>
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </label>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, colorBg, t }) {
  return (
    <div style={{
      background: t.surface, borderRadius: 18, border: `1px solid ${t.border}`, padding: '18px 20px',
      boxShadow: t.miniCardShadow, backdropFilter: 'blur(8px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: colorBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{icon}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif' }}>{value}</div>
      <div style={{ fontSize: 11, color: t.textMuted, marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function Tag({ label, color, bg }) {
  return (
    <span style={{
      padding: '4px 12px', borderRadius: 20, background: bg, color: color,
      fontSize: 11, fontWeight: 700, border: `1px solid ${bg}`,
    }}>{label}</span>
  );
}

function Card({ title, t, action, children, sx = {} }: { title: any, t: any, action?: any, children: any, sx?: {} }) {
  return (
    <div style={{
      background: t.surface, borderRadius: 20, border: `1px solid ${t.border}`,
      boxShadow: t.cardShadow, padding: '24px 24px', overflow: 'hidden', ...sx
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif' }}>{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DoctorProfilePage() {
  const navigate = useNavigate();

  const [themeName, setThemeName] = useState('default');
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  
  // State for real data
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI state
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', year: '' });
  const [newCert, setNewCert] = useState({ name: '', issuingOrganization: '', year: '' });
  const [showEduForm, setShowEduForm] = useState(false);
  const [showCertForm, setShowCertForm] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const t = themes[themeName];
  const tr = translations[lang];

  // Fetch authenticated doctor on mount
  useEffect(() => {
    fetchDoctorData();
  }, []);

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchDoctorData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load profile and stats in parallel; stats is best-effort
      const [profileRaw, statsData] = await Promise.allSettled([
        doctorService.getMyProfile(),
        doctorService.getDoctorStats(),
      ]);

      if (profileRaw.status === 'rejected') throw new Error(profileRaw.reason?.message);

      setDoctor(normaliseDoctor(profileRaw.value));

      if (statsData.status === 'fulfilled') {
        // Adapt flat stats shape from backend to DashboardStats
        const raw = statsData.value;
        setStats({
          totalPatients:       raw.totalPatients    ?? 0,
          satisfactionRate:    raw.satisfactionRate ?? 0,
          monthlyRevenue:      raw.monthlyEarnings  ?? 0,
          todayAppointments:   raw.upcomingAppointments ?? 0,
          weeklyAppointments:  raw.weeklyAppointments  || [],
          monthlyRevenueData:  raw.monthlyRevenueData  || [],
          satisfactionBreakdown: raw.satisfactionBreakdown || [],
          todaySchedule:       raw.todaySchedule       || [],
        });
      } else {
        // Stats endpoint may not exist yet — set empty defaults
        setStats({
          totalPatients: 0, satisfactionRate: 0, monthlyRevenue: 0,
          todayAppointments: 0, weeklyAppointments: [], monthlyRevenueData: [],
          satisfactionBreakdown: [], todaySchedule: [],
        });
      }
    } catch (err: any) {
      console.error('Error fetching doctor data:', err);
      setError(err?.message || tr.error);
    } finally {
      setLoading(false);
    }
  };

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSaveProfile = async () => {
    if (!doctor) return;
    setSaving(true);
    try {
      const result = await doctorService.updateMyProfile(doctor);
      setDoctor(normaliseDoctor(result.doctor || result));
      notify(tr.profileSaved);
      setEditMode(false);
    } catch (err: any) {
      console.error('Error saving profile:', err);
      notify(err?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  // Generic partial save used by the Settings tab
  const handlePartialSave = async (fields: Partial<Doctor>, successMsg: string) => {
    if (!doctor) return;
    setSaving(true);
    try {
      const result = await doctorService.updateMyProfile(fields);
      setDoctor(normaliseDoctor(result.doctor || { ...doctor, ...fields }));
      notify(successMsg);
    } catch (err: any) {
      console.error('Error saving:', err);
      notify(err?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleAddEducation = async () => {
    if (!doctor || !newEdu.degree || !newEdu.institution || !newEdu.year) return;
    try {
      const result = await doctorService.addEducation(newEdu);
      // Result contains { message, education } where education has _id
      const added = result.education || result;
      setDoctor(d => ({
        ...d!,
        educations: [...(d?.educations || []), { ...newEdu, id: added._id || added.id }]
      }));
      setNewEdu({ degree: '', institution: '', year: '' });
      setShowEduForm(false);
      notify(tr.eduAdded);
    } catch (err: any) {
      console.error('Error adding education:', err);
      notify(err?.message || 'Failed to add education');
    }
  };

  const handleRemoveEducation = async (index: number) => {
    if (!doctor) return;
    const updated = doctor.educations.filter((_, i) => i !== index);
    try {
      await doctorService.removeEducation(updated);
      setDoctor(d => ({ ...d!, educations: updated }));
    } catch (err: any) {
      console.error('Error removing education:', err);
      notify(err?.message || 'Failed to remove education');
    }
  };

  const handleAddCertification = async () => {
    if (!doctor || !newCert.name || !newCert.issuingOrganization || !newCert.year) return;
    try {
      const result = await doctorService.addCertification(newCert);
      const added = result.certification || result;
      setDoctor(d => ({
        ...d!,
        certifications: [...(d?.certifications || []), { ...newCert, id: added._id || added.id }]
      }));
      setNewCert({ name: '', issuingOrganization: '', year: '' });
      setShowCertForm(false);
      notify(tr.certAdded);
    } catch (err: any) {
      console.error('Error adding certification:', err);
      notify(err?.message || 'Failed to add certification');
    }
  };

  const handleRemoveCertification = async (index: number) => {
    if (!doctor) return;
    const updated = doctor.certifications.filter((_, i) => i !== index);
    try {
      await doctorService.removeCertification(updated);
      setDoctor(d => ({ ...d!, certifications: updated }));
    } catch (err: any) {
      console.error('Error removing certification:', err);
      notify(err?.message || 'Failed to remove certification');
    }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!doctor) return;
    // Convert to base64 and send via profile update (or adjust to your upload endpoint)
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;
      try {
        await doctorService.updateProfileImage(dataUrl);
        setDoctor(d => ({ ...d!, image: dataUrl, photoUrl: dataUrl }));
        notify('Photo updated successfully');
      } catch (err: any) {
        notify(err?.message || 'Failed to upload photo');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    localStorage.removeItem('doctorToken');
    navigate('/login');
  };

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: t.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: t.text,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, marginBottom: 16 }}>🔄</div>
          <div>{tr.loading}</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !doctor) {
    return (
      <div style={{
        minHeight: '100vh',
        background: t.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: t.text,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, marginBottom: 16 }}>⚠️</div>
          <div style={{ marginBottom: 16 }}>{error || tr.noData}</div>
          <button
            onClick={() => fetchDoctorData()}
            style={{
              padding: '10px 24px',
              background: t.accent,
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {tr.retry}
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: tr.overview, icon: '📊' },
    { id: 'profile', label: tr.profile, icon: '👨‍⚕️' },
    { id: 'credentials', label: tr.credentials, icon: '🎓' },
    { id: 'settings', label: tr.settingsTab, icon: '⚙️' },
  ];

  const langOptions = [
    { id: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
    { id: 'hi', label: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
    { id: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🏵️' },
  ];

  const themeOptions = [
    { id: 'default', icon: '❄️', label: tr.themeDefault },
    { id: 'dark', icon: '🌙', label: tr.themeDark },
    { id: 'white', icon: '☀️', label: tr.themeWhite },
  ];

  // Shared styles
  const inp = {
    width: '100%', padding: '10px 14px',
    background: t.surfaceAlt, border: `1px solid ${t.border}`,
    borderRadius: 10, color: t.text, fontSize: 14, outline: 'none',
    boxSizing: 'border-box' as const, fontFamily: 'inherit', transition: 'border-color 0.2s',
  };
  const inpF = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = t.accent;
  };
  const inpB = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = t.border;
  };
  const lbl = { fontSize: 11, fontWeight: 700, color: t.textMuted, display: 'block' as const, marginBottom: 5, letterSpacing: 0.6, textTransform: 'uppercase' as const };
  const btn = (v: string = 'primary') => ({
    padding: '9px 20px', borderRadius: 10, cursor: 'pointer',
    fontWeight: 700, fontSize: 13, fontFamily: 'inherit',
    background: v === 'primary' ? t.accent : v === 'danger' ? t.red : v === 'ghost' ? 'transparent' : t.surfaceAlt,
    color: v === 'primary' || v === 'danger' ? '#fff' : v === 'ghost' ? t.textMuted : t.text,
    border: v === 'secondary' ? `1px solid ${t.border}` : 'none',
    transition: 'opacity 0.2s, transform 0.1s',
    opacity: saving ? 0.6 : 1,
    pointerEvents: saving ? 'none' as const : 'auto' as const,
  });
  const bdg = (c: string, bg: string) => ({
    display: 'inline-flex', alignItems: 'center', gap: 4,
    background: bg, color: c, padding: '3px 10px',
    borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
  });

  const dropdownBase = {
    position: 'absolute' as const, top: 'calc(100% + 8px)', right: 0, zIndex: 200,
    background: t.surface, border: `1px solid ${t.border}`,
    borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
    backdropFilter: 'blur(16px)', minWidth: 200,
    overflow: 'hidden',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: t.bg,
      color: t.text,
      fontFamily: '"DM Sans","Segoe UI",Tahoma,sans-serif',
      opacity: mounted ? 1 : 0,
      transform: mounted ? 'none' : 'translateY(10px)',
      transition: 'opacity 0.4s ease, transform 0.4s ease, background 0.35s, color 0.3s',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap');
        *{box-sizing:border-box;margin:0;}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-thumb{background:${t.borderSolid};border-radius:3px;}
        @keyframes slideInRight{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}
        @keyframes fadeUp{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
        @keyframes dropIn{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}
        .tab-content{animation:fadeUp 0.3s ease;}
        .dropdown-anim{animation:dropIn 0.18s ease;}
        @media(max-width:900px){.main-grid{grid-template-columns:1fr !important}.stats-grid{grid-template-columns:1fr 1fr !important}}
        @media(max-width:600px){.stats-grid{grid-template-columns:1fr !important}.hero-row{flex-direction:column !important}}
      `}</style>

      {/* Toast notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, right: 24, zIndex: 9999,
          background: t.accentGrad, color: '#fff',
          padding: '13px 22px', borderRadius: 14, fontWeight: 700, fontSize: 14,
          boxShadow: '0 6px 28px rgba(59,111,212,0.28)',
          animation: 'slideInRight 0.3s ease',
          display: 'flex', alignItems: 'center', gap: 9,
        }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <header style={{
        background: t.headerBg, borderBottom: `1px solid ${t.border}`,
        backdropFilter: 'blur(16px)', position: 'sticky', top: 0, zIndex: 100,
        padding: '0 28px',
      }}>
        <div style={{ maxWidth: 1260, margin: '0 auto', height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: t.accentGrad,
              display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(79,142,247,0.35)' }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5}>
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif', letterSpacing: 0.4 }}>Medinet+</div>
              <div style={{ fontSize: 10, color: t.textMuted, fontWeight: 600, letterSpacing: 0.5 }}>{tr.dashboard.toUpperCase()}</div>
            </div>
          </div>

          {/* Right controls - same as before but with working logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Theme switcher */}
            <div style={{ display: 'flex', gap: 2, background: t.surfaceAlt, borderRadius: 12, padding: 3, border: `1px solid ${t.border}` }}>
              {themeOptions.map(th => (
                <button key={th.id} onClick={() => setThemeName(th.id)} style={{
                  padding: '6px 13px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
                  background: themeName === th.id ? t.surface : 'transparent',
                  color: themeName === th.id ? t.accent : t.textMuted,
                  boxShadow: themeName === th.id ? '0 1px 6px rgba(59,111,212,0.15)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  {th.icon} {th.label}
                </button>
              ))}
            </div>

            {/* Language selector */}
            <div style={{ position: 'relative' }} ref={langRef}>
              <button onClick={() => { setLangOpen(v => !v); setMenuOpen(false); }} style={{
                display: 'flex', alignItems: 'center', gap: 7,
                background: t.surfaceAlt, border: `1px solid ${t.border}`,
                borderRadius: 11, padding: '8px 13px', cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 13, fontWeight: 700, color: t.text, transition: 'all 0.2s',
              }}>
                <span style={{ fontSize: 15 }}>{langOptions.find(l => l.id === lang)?.flag}</span>
                <span>{langOptions.find(l => l.id === lang)?.native}</span>
                <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={t.textMuted} strokeWidth={2.5}
                  style={{ transform: langOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {langOpen && (
                <div style={{ ...dropdownBase, minWidth: 180 }} className="dropdown-anim">
                  <div style={{ padding: '8px 14px 6px', fontSize: 10, fontWeight: 700, color: t.textMuted, letterSpacing: 0.8, textTransform: 'uppercase' }}>
                    {tr.language}
                  </div>
                  {langOptions.map(lo => (
                    <button key={lo.id} onClick={() => { setLang(lo.id); setLangOpen(false); }} style={{
                      display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                      padding: '10px 16px', background: lang === lo.id ? t.accentLight : 'transparent',
                      border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14,
                      color: lang === lo.id ? t.accent : t.text, fontWeight: lang === lo.id ? 700 : 500,
                      textAlign: 'left', transition: 'background 0.15s',
                    }}>
                      <span style={{ fontSize: 18 }}>{lo.flag}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{lo.native}</div>
                        <div style={{ fontSize: 11, color: t.textMuted }}>{lo.label}</div>
                      </div>
                      {lang === lo.id && <span style={{ marginLeft: 'auto', color: t.accent }}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Menu button */}
            <div style={{ position: 'relative' }} ref={menuRef}>
              <button onClick={() => { setMenuOpen(v => !v); setLangOpen(false); }} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: menuOpen ? t.accentGrad : t.surfaceAlt,
                border: `1px solid ${menuOpen ? 'transparent' : t.border}`,
                borderRadius: 11, padding: '8px 14px', cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 13, fontWeight: 800,
                color: menuOpen ? '#fff' : t.text,
                transition: 'all 0.22s',
                boxShadow: menuOpen ? '0 4px 16px rgba(79,142,247,0.3)' : 'none',
              }}>
                <div style={{ width: 18, height: 14, position: 'relative', flexShrink: 0 }}>
                  {[0,1,2].map(i => (
                    <span key={i} style={{
                      position: 'absolute', left: 0, right: 0, height: 2, borderRadius: 2,
                      background: menuOpen ? '#fff' : t.textMid,
                      top: i === 0 ? 0 : i === 1 ? 6 : 12,
                      transform: menuOpen
                        ? i === 0 ? 'translateY(6px) rotate(45deg)' : i === 1 ? 'scaleX(0)' : 'translateY(-6px) rotate(-45deg)'
                        : 'none',
                      opacity: menuOpen && i === 1 ? 0 : 1,
                      transition: 'all 0.25s ease',
                    }} />
                  ))}
                </div>
                Menu
                <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={menuOpen ? '#fff' : t.textMuted} strokeWidth={2.5}
                  style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {menuOpen && (
                <div style={{ ...dropdownBase, minWidth: 220 }} className="dropdown-anim">
                  <div style={{
                    padding: '14px 16px 10px',
                    background: t.accentGrad,
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.25)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff', fontSize: 13 }}>
                      {doctor.firstName[0]}{doctor.lastName[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>Dr. {doctor.firstName} {doctor.lastName}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>{doctor.specialization}</div>
                    </div>
                  </div>

                  <div style={{ padding: '6px 0' }}>
                    <button onClick={() => { navigate('/doctor-landing'); setMenuOpen(false); }} style={{
                      display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                      padding: '11px 16px', background: 'transparent', border: 'none',
                      cursor: 'pointer', fontFamily: 'inherit', fontSize: 14,
                      color: t.text, fontWeight: 600, textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = t.grayCard}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: t.accentLight,
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2}>
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                      </div>
                      {tr.home}
                    </button>

                    <button onClick={() => { setActiveTab('settings'); setMenuOpen(false); }} style={{
                      display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                      padding: '11px 16px', background: 'transparent', border: 'none',
                      cursor: 'pointer', fontFamily: 'inherit', fontSize: 14,
                      color: t.text, fontWeight: 600, textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = t.grayCard}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: t.purpleBg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.purple} strokeWidth={2}>
                          <circle cx="12" cy="12" r="3" />
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                      </div>
                      {tr.settings}
                    </button>

                    <div style={{ height: 1, background: t.border, margin: '6px 16px' }} />

                    <button onClick={handleLogout} style={{
                      display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                      padding: '11px 16px', background: 'transparent', border: 'none',
                      cursor: 'pointer', fontFamily: 'inherit', fontSize: 14,
                      color: t.red, fontWeight: 700, textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fff0f0'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: '#ffe4e4',
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.red} strokeWidth={2}>
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                      </div>
                      {tr.logout}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content - same as before but with real data from state */}
      <main style={{ maxWidth: 1260, margin: '0 auto', padding: '28px 28px' }}>
        {/* Hero card with real doctor data */}
        <div style={{
          background: t.surface, borderRadius: 22, border: `1px solid ${t.border}`,
          boxShadow: t.cardShadow, padding: '28px 32px', marginBottom: 24,
          display: 'flex', gap: 30, alignItems: 'flex-start', flexWrap: 'wrap',
          backdropFilter: 'blur(10px)',
        }} className="hero-row">
          <DoctorPhotoHolder 
            doctor={doctor} 
            t={t} 
            size={132} 
            tr={tr} 
            onPhotoChange={handlePhotoUpload}
          />

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h1 style={{ margin: '0 0 4px', fontSize: 30, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif' }}>
                  Dr. {doctor.firstName} {doctor.lastName}
                </h1>
                <p style={{ margin: '0 0 10px', fontSize: 15, color: t.accent, fontWeight: 700 }}>
                  {doctor.specialization} &nbsp;·&nbsp; {doctor.hospital}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Stars rating={doctor.rating} color={t.yellow} />
                  <span style={{ fontSize: 14, fontWeight: 800, color: t.yellow }}>{doctor.rating}</span>
                  <span style={{ fontSize: 12, color: t.textMuted }}>({doctor.reviewCount} {tr.reviews})</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {doctor.verified && <span style={bdg(t.green, t.greenBg)}>{tr.verified}</span>}
                  <span style={bdg(t.accent, t.accentLight)}>{doctor.availability}</span>
                  <span style={bdg(t.purple, t.purpleBg)}>{doctor.yearsOfExperience}+ {tr.yrsExp}</span>
                </div>
              </div>

              {/* Consultation card */}
              <div style={{
                background: t.consultGrad,
                borderRadius: 20, padding: '22px 24px', color: '#fff', minWidth: 180, textAlign: 'center',
                boxShadow: '0 8px 32px rgba(79,100,247,0.35)',
                position: 'relative', overflow: 'hidden',
              }}>
                <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                <div style={{ position: 'absolute', bottom: -15, left: -15, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />

                <div style={{ fontSize: 10, fontWeight: 800, opacity: 0.8, marginBottom: 6, letterSpacing: 1.2 }}>{tr.consultation}</div>
                <div style={{ fontSize: 32, fontWeight: 900, fontFamily: '"Playfair Display",Georgia,serif', lineHeight: 1 }}>₹{doctor.consultationFee}</div>
                <div style={{ fontSize: 11, opacity: 0.75, margin: '6px 0 16px' }}>{tr.inPerson} &nbsp;·&nbsp; ₹{doctor.virtualFee} {tr.virtual}</div>

                <div style={{
                  background: 'rgba(255,255,255,0.18)',
                  backdropFilter: 'blur(8px)',
                  border: '1.5px solid rgba(255,255,255,0.35)',
                  borderRadius: 12, padding: '10px 18px',
                  cursor: 'pointer', fontWeight: 800, fontSize: 13,
                  transition: 'background 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.28)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}>
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5}>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {tr.bookAppointment}
                </div>

                <div style={{ marginTop: 10, fontSize: 11, opacity: 0.72 }}>
                  {tr.next}: <strong>{doctor.nextAvailableSlot}</strong>
                </div>
              </div>
            </div>

            {/* Info mini cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 18 }}>
              {[
                { icon: '🏥', label: tr.hospital, val: doctor.hospital.split(',')[0] },
                { icon: '⏱', label: tr.avgWait, val: doctor.averageWaitTime },
                { icon: '💬', label: tr.response, val: doctor.responseTime },
              ].map((item, i) => (
                <div key={i} style={{
                  background: t.grayCard, borderRadius: 12, padding: '11px 14px',
                  border: `1px solid ${t.grayBorder}`, backdropFilter: 'blur(8px)',
                }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>{item.icon}</div>
                  <div style={{ fontSize: 10, color: t.textMuted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginTop: 1 }}>{item.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, borderBottom: `1px solid ${t.border}`, marginBottom: 26 }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: '12px 22px', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              background: 'transparent',
              color: activeTab === tab.id ? t.accent : t.textMuted,
              fontWeight: activeTab === tab.id ? 800 : 500,
              fontSize: 14, marginBottom: -1,
              borderBottom: activeTab === tab.id ? `2.5px solid ${t.accent}` : '2.5px solid transparent',
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 7,
            }}>
              <span style={{ fontSize: 16 }}>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        {/* Overview tab with real stats */}
        {activeTab === 'overview' && stats && (
          <div className="tab-content">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 22 }} className="stats-grid">
              <StatCard icon="👥" label={tr.totalPatients} value={stats.totalPatients.toLocaleString()} sub={tr.lifetime} color={t.accent} colorBg={t.accentLight} t={t} />
              <StatCard icon="⭐" label={tr.satisfaction} value={`${stats.satisfactionRate}%`} sub={tr.positiveFeedback} color={t.green} colorBg={t.greenBg} t={t} />
              <StatCard icon="💰" label={tr.monthlyRevenue} value={`₹${(stats.monthlyRevenue / 1000).toFixed(1)}L`} sub={tr.thisMonth} color={t.yellow} colorBg={t.yellowBg} t={t} />
              <StatCard icon="📅" label={tr.todayAppts} value={stats.todayAppointments.toString()} sub={tr.scheduled} color={t.purple} colorBg={t.purpleBg} t={t} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }} className="main-grid">
              <Card title={tr.monthlyTrend} t={t} action={<span style={bdg(t.green, t.greenBg)}>↑ 8.5%</span>}>
                <MiniBarChart data={stats.monthlyRevenueData.map(d => ({ month: d.month, val: d.amount / 1000 }))} color={t.accent} />
                <div style={{ marginTop: 14 }}>
                  <span style={{ fontSize: 30, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif' }}>₹{(stats.monthlyRevenue / 1000).toFixed(1)}L</span>
                  <span style={{ fontSize: 13, color: t.textMuted, marginLeft: 10 }}>{tr.thisMonth}</span>
                </div>
              </Card>
              <Card title={tr.weeklyAppts} t={t} action={<span style={bdg(t.accent, t.accentLight)}>{tr.thisMonth}</span>}>
                <MiniBarChart data={stats.weeklyAppointments} color={t.green} />
                <div style={{ display: 'flex', gap: 28, marginTop: 14 }}>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: t.text, fontFamily: '"Playfair Display",Georgia,serif' }}>
                      {stats.weeklyAppointments.reduce((sum, d) => sum + d.count, 0)}
                    </div>
                    <div style={{ fontSize: 11, color: t.textMuted }}>Total this week</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: t.green, fontFamily: '"Playfair Display",Georgia,serif' }}>98%</div>
                    <div style={{ fontSize: 11, color: t.textMuted }}>Attendance rate</div>
                  </div>
                </div>
              </Card>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="main-grid">
              <Card title={tr.satisfactionBreakdown} t={t}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <div style={{ position: 'relative' }}>
                    <RadialProgress value={stats.satisfactionRate} size={96} stroke={10} color={t.green} bg={t.greenBg} />
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontSize: 15, fontWeight: 800, color: t.green }}>{stats.satisfactionRate}%</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    {stats.satisfactionBreakdown.map((row, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                        <span style={{ fontSize: 11, color: t.textMuted, width: 42 }}>{row.rating}</span>
                        <div style={{ flex: 1, height: 7, background: t.grayCard, borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ width: `${row.percentage}%`, height: '100%', background: t.green, borderRadius: 4 }} />
                        </div>
                        <span style={{ fontSize: 11, color: t.textMid, width: 30 }}>{row.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card title={tr.todaySchedule} t={t} action={<span style={bdg(t.green, t.greenBg)}>{stats.todayAppointments} {tr.scheduled}</span>}>
                {stats.todaySchedule.map((a, i, arr) => (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < arr.length - 1 ? `1px solid ${t.border}` : 'none' }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, flexShrink: 0, background: t.accentLight, color: t.accent, fontWeight: 800, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {a.avatar || a.patientName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{a.patientName}</div>
                      <div style={{ fontSize: 11, color: t.textMuted }}>{a.type}</div>
                    </div>
                    <span style={bdg(t.accent, t.accentLight)}>{a.time}</span>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        )}

        {/* Profile tab */}
        {activeTab === 'profile' && (
          <div className="tab-content">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
              {editMode
                ? <div style={{ display: 'flex', gap: 10 }}>
                    <button style={btn('secondary')} onClick={() => setEditMode(false)} disabled={saving}>{tr.cancel}</button>
                    <button style={btn('primary')} onClick={handleSaveProfile} disabled={saving}>
                      {saving ? '...' : '✓'} {tr.saveChanges}
                    </button>
                  </div>
                : <button style={btn('primary')} onClick={() => setEditMode(true)}>✏️ {tr.editProfile}</button>
              }
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 22 }} className="main-grid">
              <div>
                <Card title={tr.aboutMe} t={t} sx={{ marginBottom: 22 }}>
                  {editMode
                    ? <textarea value={doctor.about} onChange={e => setDoctor(d => ({ ...d, about: e.target.value }))}
                        rows={5} style={{ ...inp, resize: 'vertical' }} onFocus={inpF} onBlur={inpB} />
                    : <p style={{ color: t.textMid, lineHeight: 1.78, fontSize: 14, margin: 0 }}>{doctor.about}</p>
                  }
                </Card>
                <Card title={tr.expertise} t={t} sx={{ marginBottom: 22 }}>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ ...lbl, marginBottom: 8 }}>{tr.specialties}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {doctor.specialties.map((s, i) => <Tag key={i} label={s} color={t.accent} bg={t.accentLight} />)}
                    </div>
                  </div>
                  <div>
                    <div style={{ ...lbl, marginBottom: 8 }}>{tr.procedures}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {doctor.procedures.map((p, i) => <Tag key={i} label={p} color={t.green} bg={t.greenBg} />)}
                    </div>
                  </div>
                </Card>
                <Card title={tr.awards} t={t} sx={{ marginBottom: 22 }}>
                  {doctor.awards.map((a, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < doctor.awards.length - 1 ? `1px solid ${t.border}` : 'none' }}>
                      <span style={{ fontSize: 20 }}>🏆</span>
                      <span style={{ fontSize: 13, color: t.textMid, fontWeight: 500 }}>{a}</span>
                    </div>
                  ))}
                </Card>

                <Card title={tr.location} t={t}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: t.accentLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📍</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: t.text }}>{doctor.address}</div>
                      <div style={{ fontSize: 12, color: t.textMid, marginTop: 4 }}>{doctor.city}, {doctor.state} {doctor.zipCode}</div>
                    </div>
                  </div>
                </Card>
              </div>
              <div>
                <Card title={tr.contact} t={t} sx={{ marginBottom: 18 }}>
                  {[
                    { icon: '📞', lbl: tr.phone, val: doctor.phone, field: 'phone' },
                    { icon: '✉️', lbl: tr.email, val: doctor.email, field: 'email' },
                    { icon: '🏥', lbl: tr.hospital, val: doctor.hospital, field: 'hospital' },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                      <span style={{ fontSize: 17, marginTop: editMode ? 9 : 2 }}>{item.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ ...lbl, marginBottom: 3 }}>{item.lbl}</div>
                        {editMode
                          ? <input value={doctor[item.field]} onChange={e => setDoctor(d => ({ ...d, [item.field]: e.target.value }))}
                              style={inp} onFocus={inpF} onBlur={inpB} />
                          : <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{item.val}</div>
                        }
                      </div>
                    </div>
                  ))}
                </Card>
                <Card title={tr.languages} t={t} sx={{ marginBottom: 18 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {doctor.languages.map((l, i) => <Tag key={i} label={l} color={t.purple} bg={t.purpleBg} />)}
                  </div>
                </Card>

                <Card title={tr.regInfo} t={t} sx={{ marginBottom: 18 }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={lbl}>{tr.uniqueId}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: t.accent }}>{doctor.uniqueToken}</div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={lbl}>{tr.gender}</div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{doctor.gender}</div>
                  </div>
                  {doctor.createdAt && (
                    <div>
                      <div style={lbl}>{tr.joined}</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{new Date(doctor.createdAt).toLocaleDateString()}</div>
                    </div>
                  )}
                </Card>

                {doctor.emergencyContact && doctor.emergencyContact.name && (
                  <Card title={tr.emergency} t={t} sx={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                      <span style={{ fontSize: 17 }}>👤</span>
                      <div>
                        <div style={lbl}>{tr.emergency} Name</div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{doctor.emergencyContact.name}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span style={{ fontSize: 17 }}>📞</span>
                      <div>
                        <div style={lbl}>{tr.phone}</div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{doctor.emergencyContact.phone}</div>
                      </div>
                    </div>
                  </Card>
                )}

                {doctor.socialMedia && (doctor.socialMedia.linkedin || doctor.socialMedia.twitter) && (
                  <Card title={tr.social} t={t} sx={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', gap: 15 }}>
                      {doctor.socialMedia.linkedin && (
                        <a href={doctor.socialMedia.linkedin} target="_blank" rel="noreferrer" style={{ fontSize: 24, textDecoration: 'none' }}>🟦</a>
                      )}
                      {doctor.socialMedia.twitter && (
                        <a href={doctor.socialMedia.twitter} target="_blank" rel="noreferrer" style={{ fontSize: 24, textDecoration: 'none' }}>🐦</a>
                      )}
                    </div>
                  </Card>
                )}

                <div style={{ background: t.consultGrad, borderRadius: 18, padding: 22, color: '#fff', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -18, right: -18, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                  <div style={{ fontSize: 10, fontWeight: 800, opacity: 0.8, marginBottom: 6, letterSpacing: 1 }}>{tr.consultation}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 26, fontWeight: 900, fontFamily: '"Playfair Display",Georgia,serif' }}>₹{doctor.consultationFee}</div>
                      <div style={{ fontSize: 11, opacity: 0.75 }}>{tr.inPerson}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 26, fontWeight: 900, fontFamily: '"Playfair Display",Georgia,serif' }}>₹{doctor.virtualFee}</div>
                      <div style={{ fontSize: 11, opacity: 0.75 }}>{tr.virtual}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.8 }}>{tr.next}: <strong>{doctor.nextAvailableSlot}</strong></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Credentials tab */}
        {activeTab === 'credentials' && (
          <div className="tab-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }} >
            <div>
              <Card title={tr.education} t={t} action={
                <button onClick={() => setShowEduForm(v => !v)} style={{ ...btn('ghost'), fontSize: 12, color: t.accent, padding: '5px 10px' }}>
                  {showEduForm ? `✕ ${tr.cancel}` : `+ ${tr.addEdu}`}
                </button>
              }>
                {showEduForm && (
                  <div style={{ background: t.grayCard, borderRadius: 12, padding: 16, marginBottom: 18, border: `1px solid ${t.grayBorder}` }}>
                    {[{ k: 'degree', ph: 'e.g. MBBS' }, { k: 'institution', ph: 'e.g. AIIMS' }, { k: 'year', ph: 'e.g. 2005' }].map(({ k, ph }) => (
                      <div key={k} style={{ marginBottom: 10 }}>
                        <label style={lbl}>{tr[k] || k}</label>
                        <input value={newEdu[k]} onChange={e => setNewEdu(v => ({ ...v, [k]: e.target.value }))}
                          placeholder={ph} style={inp} onFocus={inpF} onBlur={inpB} />
                      </div>
                    ))}
                    <button style={{ ...btn('primary'), width: '100%', marginTop: 4 }} onClick={handleAddEducation}>{tr.addEdu}</button>
                  </div>
                )}
                {doctor.educations.map((edu, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, padding: '13px 0', borderBottom: i < doctor.educations.length - 1 ? `1px solid ${t.border}` : 'none' }}>
                    <div style={{ width: 46, height: 46, borderRadius: 13, background: t.accentLight, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22 }}>🎓</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: t.text }}>{edu.degree}</div>
                      <div style={{ fontSize: 12, color: t.textMid, marginTop: 2 }}>{edu.institution}</div>
                      <span style={{ ...bdg(t.accent, t.accentLight), marginTop: 5, display: 'inline-flex' }}>{edu.year}</span>
                    </div>
                    <button onClick={() => handleRemoveEducation(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.red, fontSize: 16, alignSelf: 'flex-start', padding: 4 }}>✕</button>
                  </div>
                ))}
              </Card>
            </div>
            <div>
              <Card title={tr.certifications} t={t} sx={{ marginBottom: 22 }} action={
                <button onClick={() => setShowCertForm(v => !v)} style={{ ...btn('ghost'), fontSize: 12, color: t.accent, padding: '5px 10px' }}>
                  {showCertForm ? `✕ ${tr.cancel}` : `+ ${tr.addCert}`}
                </button>
              }>
                {showCertForm && (
                  <div style={{ background: t.grayCard, borderRadius: 12, padding: 16, marginBottom: 18, border: `1px solid ${t.grayBorder}` }}>
                    {[{ k: 'name', ph: 'Certification name' }, { k: 'issuingOrganization', ph: 'Issuing org' }, { k: 'year', ph: 'Year' }].map(({ k, ph }) => (
                      <div key={k} style={{ marginBottom: 10 }}>
                        <label style={lbl}>{k === 'issuingOrganization' ? tr.orgName : k === 'name' ? tr.certName : tr.year}</label>
                        <input value={newCert[k]} onChange={e => setNewCert(v => ({ ...v, [k]: e.target.value }))}
                          placeholder={ph} style={inp} onFocus={inpF} onBlur={inpB} />
                      </div>
                    ))}
                    <button style={{ ...btn('primary'), width: '100%', marginTop: 4 }} onClick={handleAddCertification}>{tr.addCert}</button>
                  </div>
                )}
                {doctor.certifications.map((cert, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, padding: '13px 0', borderBottom: i < doctor.certifications.length - 1 ? `1px solid ${t.border}` : 'none' }}>
                    <div style={{ width: 46, height: 46, borderRadius: 13, background: t.greenBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22 }}>🏅</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: t.text }}>{cert.name}</div>
                      <div style={{ fontSize: 12, color: t.textMid, marginTop: 2 }}>{cert.issuingOrganization}</div>
                      <span style={{ ...bdg(t.green, t.greenBg), marginTop: 5, display: 'inline-flex' }}>{cert.year}</span>
                    </div>
                    <button onClick={() => handleRemoveCertification(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.red, fontSize: 16, alignSelf: 'flex-start', padding: 4 }}>✕</button>
                  </div>
                ))}
              </Card>
              <Card title={tr.qualifications} t={t}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {doctor.qualifications.map((q, i) => (
                    <span key={i} style={{ background: t.purpleBg, color: t.purple, padding: '7px 18px', borderRadius: 20, fontSize: 14, fontWeight: 800, fontFamily: '"Playfair Display",Georgia,serif' }}>{q}</span>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Settings tab */}
        {activeTab === 'settings' && (
          <div className="tab-content" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 22 }} >
            <div>
              <Card title={tr.personalInfo} t={t}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[
                    { l: tr.firstName, f: 'firstName' }, { l: tr.lastName, f: 'lastName' },
                    { l: tr.specialization, f: 'specialization' }, { l: tr.licenseNo, f: 'licenseNumber' },
                    { l: tr.phone, f: 'phone' }, { l: tr.email, f: 'email' },
                  ].map(({ l, f }) => (
                    <div key={f}>
                      <label style={lbl}>{l}</label>
                      <input value={doctor[f]} onChange={e => setDoctor(d => ({ ...d, [f]: e.target.value }))}
                        style={inp} onFocus={inpF} onBlur={inpB} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 16 }}>
                  <label style={lbl}>{tr.aboutMe}</label>
                  <textarea value={doctor.about} onChange={e => setDoctor(d => ({ ...d, about: e.target.value }))}
                    rows={4} style={{ ...inp, resize: 'vertical' }} onFocus={inpF} onBlur={inpB} />
                </div>
                <button
                  style={{ ...btn('primary'), marginTop: 18 }}
                  onClick={() => handlePartialSave(
                    { firstName: doctor.firstName, lastName: doctor.lastName,
                      specialization: doctor.specialization, licenseNumber: doctor.licenseNumber,
                      phone: doctor.phone, email: doctor.email, about: doctor.about },
                    tr.infoSaved
                  )}
                  disabled={saving}
                >
                  {saving ? '...' : tr.saveChanges}
                </button>
              </Card>
            </div>

            <div>
              <Card title={tr.consultSettings} t={t} sx={{ marginBottom: 20 }}>
                {[
                  { l: tr.inPersonFee, f: 'consultationFee', type: 'number' },
                  { l: tr.virtualFee,  f: 'virtualFee',      type: 'number' },
                  { l: tr.hospital,    f: 'hospital',        type: 'text' },
                ].map(({ l, f, type }) => (
                  <div key={f} style={{ marginBottom: 14 }}>
                    <label style={lbl}>{l}</label>
                    <input
                      type={type}
                      value={(doctor as any)[f]}
                      onChange={e => setDoctor(d => ({ ...d!, [f]: type === 'number' ? +e.target.value : e.target.value }))}
                      style={inp} onFocus={inpF} onBlur={inpB}
                    />
                  </div>
                ))}
                <button
                  style={{ ...btn('primary'), width: '100%' }}
                  onClick={() => handlePartialSave(
                    { consultationFee: doctor.consultationFee,
                      virtualFee: doctor.virtualFee,
                      hospital: doctor.hospital },
                    tr.consultSaved
                  )}
                  disabled={saving}
                >
                  {saving ? '...' : tr.saveChanges}
                </button>
              </Card>

              <Card title={tr.location} t={t} sx={{ marginBottom: 20 }}>
                {[
                  { l: tr.address, f: 'address' },
                  { l: tr.city,    f: 'city' },
                  { l: tr.state,   f: 'state' },
                  { l: tr.zip,     f: 'zipCode' },
                ].map(({ l, f }) => (
                  <div key={f} style={{ marginBottom: 14 }}>
                    <label style={lbl}>{l}</label>
                    <input
                      value={(doctor as any)[f]}
                      onChange={e => setDoctor(d => ({ ...d!, [f]: e.target.value }))}
                      style={inp} onFocus={inpF} onBlur={inpB}
                    />
                  </div>
                ))}
                <button
                  style={{ ...btn('primary'), width: '100%' }}
                  onClick={() => handlePartialSave(
                    { address: doctor.address, city: doctor.city, state: doctor.state, zipCode: doctor.zipCode },
                    tr.infoSaved
                  )}
                  disabled={saving}
                >
                  {saving ? '...' : tr.saveChanges}
                </button>
              </Card>

              <Card title={tr.emergency} t={t} sx={{ marginBottom: 20 }}>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>Contact Name</label>
                  <input
                    value={doctor.emergencyContact?.name || ''}
                    onChange={e => setDoctor(d => ({ ...d, emergencyContact: { ...d.emergencyContact, name: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>Relationship</label>
                  <input
                    value={doctor.emergencyContact?.relationship || ''}
                    onChange={e => setDoctor(d => ({ ...d, emergencyContact: { ...d.emergencyContact, relationship: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>{tr.phone}</label>
                  <input
                    value={doctor.emergencyContact?.phone || ''}
                    onChange={e => setDoctor(d => ({ ...d, emergencyContact: { ...d.emergencyContact, phone: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <button
                  style={{ ...btn('primary'), width: '100%' }}
                  onClick={() => handlePartialSave(
                    { emergencyContact: doctor.emergencyContact },
                    tr.infoSaved
                  )}
                  disabled={saving}
                >
                  {saving ? '...' : tr.saveChanges}
                </button>
              </Card>

              <Card title={tr.bank} t={t}>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>Account Holder</label>
                  <input
                    value={doctor.bankDetails?.accountHolderName || ''}
                    onChange={e => setDoctor(d => ({ ...d, bankDetails: { ...d.bankDetails, accountHolderName: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>{tr.accNo}</label>
                  <input
                    value={doctor.bankDetails?.accountNumber || ''}
                    onChange={e => setDoctor(d => ({ ...d, bankDetails: { ...d.bankDetails, accountNumber: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={lbl}>{tr.ifsc}</label>
                  <input
                    value={doctor.bankDetails?.ifscCode || ''}
                    onChange={e => setDoctor(d => ({ ...d, bankDetails: { ...d.bankDetails, ifscCode: e.target.value } }))}
                    style={inp} onFocus={inpF} onBlur={inpB}
                  />
                </div>
                <button
                  style={{ ...btn('primary'), width: '100%' }}
                  onClick={() => handlePartialSave(
                    { bankDetails: doctor.bankDetails },
                    tr.infoSaved
                  )}
                  disabled={saving}
                >
                  {saving ? '...' : tr.saveChanges}
                </button>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}