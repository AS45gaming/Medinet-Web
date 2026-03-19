export interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  dosage: string;
  form: string;
  manufacturer: string;
}

export interface PharmacyMedicine extends Medicine {
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  price: number;
  lastUpdated: Date;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  distance: number;
  isOpen: boolean;
  verified: boolean;
  onboarded: boolean;
  medicines: PharmacyMedicine[];
  openHours: string;
  rating: number;
}

export const sampleMedicines: Medicine[] = [
  {
    id: "med1",
    name: "Paracetamol",
    genericName: "Acetaminophen",
    dosage: "500mg",
    form: "Tablet",
    manufacturer: "Cipla"
  },
  {
    id: "med2",
    name: "Ibuprofen",
    dosage: "400mg",
    form: "Tablet",
    manufacturer: "Sun Pharma"
  },
  {
    id: "med3",
    name: "Amoxicillin",
    dosage: "250mg",
    form: "Capsule",
    manufacturer: "Lupin"
  },
  {
    id: "med4",
    name: "Omeprazole",
    dosage: "20mg",
    form: "Capsule",
    manufacturer: "Dr. Reddy's"
  },
  {
    id: "med5",
    name: "Metformin",
    dosage: "500mg",
    form: "Tablet",
    manufacturer: "Torrent"
  },
  {
    id: "med6",
    name: "Atorvastatin",
    dosage: "10mg",
    form: "Tablet",
    manufacturer: "Ranbaxy"
  },
  {
    id: "med7",
    name: "Cetirizine",
    dosage: "10mg",
    form: "Tablet",
    manufacturer: "Glenmark"
  },
  {
    id: "med8",
    name: "Aspirin",
    dosage: "75mg",
    form: "Tablet",
    manufacturer: "Bayer"
  }
];

export const samplePharmacies: Pharmacy[] = [
  {
    id: "pharmacy1",
    name: "HealthPlus Medical Store",
    address: "123 MG Road, Andheri West, Mumbai",
    phone: "+91 98765 43210",
    latitude: 19.1367,
    longitude: 72.8261,
    distance: 1.2,
    isOpen: true,
    verified: true,
    onboarded: true,
    openHours: "8:00 AM - 11:00 PM",
    rating: 4.5,
    medicines: [
      {
        id: "med1",
        name: "Paracetamol",
        genericName: "Acetaminophen",
        dosage: "500mg",
        form: "Tablet",
        manufacturer: "Cipla",
        batchNumber: "PCM2024-001",
        expiryDate: "2025-06-15",
        quantity: 150,
        price: 25.50,
        lastUpdated: new Date(Date.now() - 30000)
      },
      {
        id: "med2",
        name: "Ibuprofen",
        dosage: "400mg",
        form: "Tablet",
        manufacturer: "Sun Pharma",
        batchNumber: "IBU2024-045",
        expiryDate: "2025-08-22",
        quantity: 89,
        price: 42.00,
        lastUpdated: new Date(Date.now() - 45000)
      }
    ]
  },
  {
    id: "pharmacy2",
    name: "Apollo Pharmacy",
    address: "456 Linking Road, Bandra West, Mumbai",
    phone: "+91 98765 43211",
    latitude: 19.0544,
    longitude: 72.8342,
    distance: 2.8,
    isOpen: true,
    verified: true,
    onboarded: true,
    openHours: "24 Hours",
    rating: 4.7,
    medicines: [
      {
        id: "med1",
        name: "Paracetamol",
        genericName: "Acetaminophen",
        dosage: "500mg",
        form: "Tablet",
        manufacturer: "Cipla",
        batchNumber: "PCM2024-067",
        expiryDate: "2025-04-10",
        quantity: 5,
        price: 24.00,
        lastUpdated: new Date(Date.now() - 120000)
      },
      {
        id: "med3",
        name: "Amoxicillin",
        dosage: "250mg",
        form: "Capsule",
        manufacturer: "Lupin",
        batchNumber: "AMX2024-123",
        expiryDate: "2025-12-01",
        quantity: 67,
        price: 156.75,
        lastUpdated: new Date(Date.now() - 60000)
      }
    ]
  },
  {
    id: "pharmacy3",
    name: "MedPlus Health Services",
    address: "789 Hill Road, Bandra West, Mumbai",
    phone: "+91 98765 43212",
    latitude: 19.0626,
    longitude: 72.8388,
    distance: 3.5,
    isOpen: false,
    verified: true,
    onboarded: true,
    openHours: "8:00 AM - 10:00 PM",
    rating: 4.2,
    medicines: [
      {
        id: "med4",
        name: "Omeprazole",
        dosage: "20mg",
        form: "Capsule",
        manufacturer: "Dr. Reddy's",
        batchNumber: "OME2024-089",
        expiryDate: "2025-09-30",
        quantity: 0,
        price: 89.25,
        lastUpdated: new Date(Date.now() - 300000)
      }
    ]
  },
  {
    id: "pharmacy4",
    name: "Guardian Pharmacy",
    address: "321 SV Road, Malad West, Mumbai",
    phone: "+91 98765 43213",
    latitude: 19.1928,
    longitude: 72.8324,
    distance: 4.7,
    isOpen: true,
    verified: true,
    onboarded: true,
    openHours: "7:00 AM - 11:30 PM",
    rating: 4.6,
    medicines: [
      {
        id: "med1",
        name: "Paracetamol",
        genericName: "Acetaminophen",
        dosage: "500mg",
        form: "Tablet",
        manufacturer: "Cipla",
        batchNumber: "PCM2024-155",
        expiryDate: "2025-11-18",
        quantity: 250,
        price: 23.75,
        lastUpdated: new Date(Date.now() - 15000)
      },
      {
        id: "med5",
        name: "Metformin",
        dosage: "500mg",
        form: "Tablet",
        manufacturer: "Torrent",
        batchNumber: "MET2024-201",
        expiryDate: "2026-01-25",
        quantity: 134,
        price: 67.50,
        lastUpdated: new Date(Date.now() - 90000)
      }
    ]
  }
];