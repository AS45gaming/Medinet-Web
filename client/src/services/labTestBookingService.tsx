import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:4000';
const LAB_TEST_BOOKING_URL = `${BASE_URL}/api/lab-test-bookings`;

type BookingFilters = {
    status?: string;
    startDate?: string;
    endDate?: string;
};

// Get auth token from localStorage
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
    };
};

// Create a new lab test booking
export const createLabTestBooking = async (bookingData) => {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('You must be logged in to create a booking. Please log in first.');
        }

        console.log('Making booking request to:', LAB_TEST_BOOKING_URL);
        console.log('With token:', token ? 'Token exists' : 'No token');

        const response = await axios.post(LAB_TEST_BOOKING_URL, bookingData, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error creating booking:', error);
        if (error.response?.status === 401) {
            throw new Error('Your session has expired. Please log in again.');
        }
        throw error.response?.data || error;
    }
};

// Get all bookings for the authenticated patient
export const getPatientBookings = async (filters: BookingFilters = {}) => {
    try {
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);

        const url = params.toString() ? `${LAB_TEST_BOOKING_URL}?${params}` : LAB_TEST_BOOKING_URL;
        const response = await axios.get(url, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error fetching bookings:', error);
        throw error.response?.data || error;
    }
};

// Get upcoming bookings
export const getUpcomingBookings = async () => {
    try {
        const response = await axios.get(`${LAB_TEST_BOOKING_URL}/upcoming`, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error fetching upcoming bookings:', error);
        throw error.response?.data || error;
    }
};

// Get booking statistics
export const getBookingStats = async () => {
    try {
        const response = await axios.get(`${LAB_TEST_BOOKING_URL}/stats`, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error fetching booking stats:', error);
        throw error.response?.data || error;
    }
};

// Get available time slots for a date
export const getAvailableTimeSlots = async (date, locationId = null) => {
    try {
        const params = new URLSearchParams({ date });
        if (locationId) params.append('locationId', locationId);

        const response = await axios.get(
            `${LAB_TEST_BOOKING_URL}/available-slots?${params}`,
            getAuthHeader()
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching available slots:', error);
        throw error.response?.data || error;
    }
};

// Get a specific booking by ID
export const getBookingById = async (id) => {
    try {
        const response = await axios.get(`${LAB_TEST_BOOKING_URL}/${id}`, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error fetching booking:', error);
        throw error.response?.data || error;
    }
};

// Get booking by booking ID (not MongoDB _id)
export const getBookingByBookingId = async (bookingId) => {
    try {
        const response = await axios.get(`${LAB_TEST_BOOKING_URL}/booking/${bookingId}`, getAuthHeader());
        return response.data;
    } catch (error) {
        console.error('Error fetching booking:', error);
        throw error.response?.data || error;
    }
};

// Cancel a booking
export const cancelBooking = async (id, reason) => {
    try {
        const response = await axios.patch(
            `${LAB_TEST_BOOKING_URL}/${id}/cancel`,
            { reason },
            getAuthHeader()
        );
        return response.data;
    } catch (error) {
        console.error('Error cancelling booking:', error);
        throw error.response?.data || error;
    }
};

// Reschedule a booking
export const rescheduleBooking = async (id, appointmentDate, timeSlot) => {
    try {
        const response = await axios.patch(
            `${LAB_TEST_BOOKING_URL}/${id}/reschedule`,
            { appointmentDate, timeSlot },
            getAuthHeader()
        );
        return response.data;
    } catch (error) {
        console.error('Error rescheduling booking:', error);
        throw error.response?.data || error;
    }
};

// Update payment status (admin function)
export const updatePaymentStatus = async (id, paymentStatus, transactionId = null) => {
    try {
        const response = await axios.patch(
            `${LAB_TEST_BOOKING_URL}/${id}/payment-status`,
            { paymentStatus, transactionId },
            getAuthHeader()
        );
        return response.data;
    } catch (error) {
        console.error('Error updating payment status:', error);
        throw error.response?.data || error;
    }
};

export default {
    createLabTestBooking,
    getPatientBookings,
    getUpcomingBookings,
    getBookingStats,
    getAvailableTimeSlots,
    getBookingById,
    getBookingByBookingId,
    cancelBooking,
    rescheduleBooking,
    updatePaymentStatus,
};
