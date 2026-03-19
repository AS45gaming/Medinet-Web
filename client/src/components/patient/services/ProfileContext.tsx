// import { createContext, useContext, useEffect, useState } from "react";
// import axios from "axios";

// interface PatientProfile {
//   _id: string;
//   fullName: string;
//   dateOfBirth: string;
//   gender: string;
//   email: string;
//   phone?: string;
//   address?: string;
//   city?: string;
//   state?: string;
//   zipCode?: string;
//   country?: string;
//   profileImage?: string;
//   isVerified: boolean;
//   bloodGroup?: string;
//   allergies?: { name: string; severity: string; reaction: string }[];
//   medications?: { name: string; dosage: string; frequency: string }[];
//   primaryDoctor?: string;
//   emergencyContact?: { name: string; relationship: string; phone: string };
//   conditions?: { name: string; diagnosedDate: Date }[];
//   labResults?: { testName: string; date: Date; result: string }[];
//   visitHistory?: { date: Date; doctor: string; reason: string; type: string; status: string }[];
//   doctorsNotes?: { doctor: string; date: Date; note: string }[];
//   imaging?: { type: string; date: Date; url: string }[];
//   vaccines?: { name: string; date: Date }[];
// }

// interface ProfileContextType {
//   profileData: PatientProfile | null;
//   loading: boolean;
//   error: string | null;
//   fetchProfile: () => Promise<void>;
// }

// const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

// export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [profileData, setProfileData] = useState<PatientProfile | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   const fetchProfile = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem("token");
//       console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetching profile with token:`, token);
//       if (!token) {
//         throw new Error("No authentication token found");
//       }

//       const response = await axios.get("http://localhost:4000/api/patients/profile", {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Profile data received:`, response.data);
//       setProfileData(response.data);
//     } catch (err: any) {
//       console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetch profile :`, err.response?.data || err.message);
//       setError(err.response?.data?.message || "Login first to view profile");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchProfile();
//   }, []);

//   return (
//     <ProfileContext.Provider value={{ profileData, loading, error, fetchProfile }}>
//       {children}
//     </ProfileContext.Provider>
//   );
// };

// export const useProfile = () => {
//   const context = useContext(ProfileContext);
//   if (!context) {
//     throw new Error("useProfile must be used within a ProfileProvider");
//   }
//   return context;
// };



















import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

interface PatientProfile {
  _id: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone?: string;
  address?: string | {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  profileImage?: string;
  isVerified: boolean;
  bloodGroup?: string;
  allergies?: { name: string; severity: string; reaction: string }[];
  medications?: { name: string; dosage: string; frequency: string }[];
  primaryDoctor?: string;
  emergencyContact?: { name: string; relationship: string; phone: string };
  conditions?: { name: string; diagnosedDate: Date }[];
  labResults?: { testName: string; date: Date; result: string }[];
  visitHistory?: { date: Date; doctor: string; reason: string; type: string; status: string }[];
  doctorsNotes?: { doctor: string; date: Date; note: string }[];
  imaging?: { type: string; date: Date; url: string }[];
  vaccines?: { name: string; date: Date }[];
}

interface ProfileContextType {
  profileData: PatientProfile | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profileData, setProfileData] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetching profile with token:`, token);
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get("http://localhost:4000/api/patients/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Profile data received:`, response.data);
      setProfileData(response.data);
    } catch (err: any) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetch profile error:`, err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <ProfileContext.Provider value={{ profileData, loading, error, fetchProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};