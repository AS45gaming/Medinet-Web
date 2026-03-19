import { useState, useEffect, useCallback } from 'react';

export interface Doctor {
    _id: string; // From MongoDB
    id: string; // Mapping _id to id for frontend compatibility
    firstName: string;
    lastName: string;
    name: string; // Concatenated firstName and lastName
    specialization: string;
    specialty: string; // Mapping specialization to specialty
    rating: number;
    reviewCount: number;
    consultationFee: number;
    fees: number; // Mapping consultationFee to fees
    experience: string;
    yearsOfExperience: number;
    image: string;
    availabilityType: 'online' | 'physical' | 'both';
    hospital: string;
    locationInfo?: {
        address: string;
        city: string;
        state: string;
        zipCode: string;
    };
    location: {
        address: string;
        city: string;
        state: string;
    };
    availability: string;
    gender: string;
}

interface UseDoctorsProps {
    specialization?: string;
    city?: string;
    state?: string;
    hospital?: string;
    availabilityType?: string;
    minRating?: number;
    maxFee?: number;
    page?: number;
    limit?: number;
    gender?: string;
    sortBy?: string;
    isAvailableToday?: boolean;
}

export const useDoctors = (props: UseDoctorsProps = {}) => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });

    const fetchDoctors = useCallback(async () => {
        try {
            setLoading(true);
            // Use doctors/search API which uses the Doctor collection (source of truth)
            const url = new URL(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctors/search`);

            if (props.specialization) url.searchParams.append('specialization', props.specialization);
            if (props.city && props.city !== 'all') url.searchParams.append('city', props.city);
            if (props.state && props.state !== 'all') url.searchParams.append('state', props.state);
            if (props.gender && props.gender !== 'all') url.searchParams.append('gender', props.gender);
            if (props.sortBy) url.searchParams.append('sortBy', props.sortBy);
            if (props.limit) url.searchParams.append('limit', props.limit.toString());
            if (props.isAvailableToday) url.searchParams.append('isAvailableToday', 'true');

            const response = await fetch(url.toString());
            const data = await response.json();

            // searchDoctors API returns { doctors: [], pagination: {} }
            if (data.doctors) {
                const transformedDoctors = data.doctors.map((doc: any) => ({
                    ...doc,
                    id: doc._id || doc.id,
                    name: doc.name || `${doc.firstName} ${doc.lastName}`,
                    specialty: doc.specialization,
                    fees: doc.consultationFee,
                    experience: typeof doc.yearsOfExperience === 'number' ? `${doc.yearsOfExperience} years` : doc.yearsOfExperience,
                    location: {
                        address: doc.address || (doc.locationInfo?.address) || 'Clinic Address',
                        city: doc.city || (doc.locationInfo?.city) || 'City',
                        state: doc.state || (doc.locationInfo?.state) || 'State',
                        lat: doc.locationInfo?.coordinates?.lat || 0,
                        lng: doc.locationInfo?.coordinates?.lng || 0
                    },
                    availability: doc.availability || 'Available Today',
                    languages: doc.languages || ['English'],
                    firstName: doc.firstName || '',
                    lastName: doc.lastName || '',
                    consultationFee: doc.consultationFee,
                    yearsOfExperience: doc.yearsOfExperience,
                    reviewCount: doc.reviewCount || 0,
                    availabilityType: doc.availabilityType || 'both'
                }));
                setDoctors(transformedDoctors);
                setPagination({
                    current: data.pagination?.current || 1,
                    pages: data.pagination?.pages || 1,
                    total: data.pagination?.total || data.doctors.length
                });
            } else {
                setError('No doctors found');
                setDoctors([]);
            }
        } catch (err) {
            setError('Failed to fetch doctors');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [props.specialization, props.city, props.state, props.hospital, props.gender, props.sortBy, props.limit]);

    useEffect(() => {
        fetchDoctors();
    }, [fetchDoctors]);

    return { doctors, loading, error, pagination, refetch: fetchDoctors };
};
