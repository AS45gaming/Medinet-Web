import React, { useState, useEffect } from 'react';
import { getPatientBookings } from '../../../services/labTestBookingService';
import {
    Calendar,
    Clock,
    TestTube,
    Home,
    Building2,
    CheckCircle,
    XCircle,
    AlertCircle,
    X,
    RefreshCw,
    MapPin,
    DollarSign
} from 'lucide-react';

interface Test {
    name: string;
    category: string;
    price: number;
}

interface Booking {
    _id: string;
    bookingId: string;
    confirmationNumber: string;
    tests: Test[];
    visitType: 'home' | 'facility';
    location?: {
        name: string;
        address: string;
    };
    homeAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
    };
    appointmentDate: string;
    timeSlot: string;
    status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
    paymentStatus: string;
    totalAmount: number;
    createdAt: string;
}

interface LabBookingHistoryProps {
    isOpen: boolean;
    onClose: () => void;
}

const LabBookingHistory: React.FC<LabBookingHistoryProps> = ({ isOpen, onClose }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        if (isOpen) {
            fetchBookings();
            // Auto-refresh every 10 seconds for real-time updates
            const interval = setInterval(fetchBookings, 10000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    const fetchBookings = async () => {
        try {
            const result = await getPatientBookings();
            if (result.success) {
                setBookings(result.data);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'confirmed':
                return <CheckCircle className="h-5 w-5 text-green-500" />;
            case 'pending':
                return <Clock className="h-5 w-5 text-yellow-500" />;
            case 'cancelled':
                return <XCircle className="h-5 w-5 text-red-500" />;
            case 'in-progress':
                return <AlertCircle className="h-5 w-5 text-blue-500" />;
            case 'completed':
                return <CheckCircle className="h-5 w-5 text-purple-500" />;
            default:
                return <Clock className="h-5 w-5 text-gray-500" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-800 border-green-300';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-300';
            case 'in-progress':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'completed':
                return 'bg-purple-100 text-purple-800 border-purple-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const filteredBookings = filter === 'all'
        ? bookings
        : bookings.filter(b => b.status === filter);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-2xl flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                            <TestTube className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Lab Booking History</h2>
                            <p className="text-blue-100 text-sm">Track your lab test bookings in real-time</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:bg-white/20 p-2 rounded-lg transition"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2 flex-wrap">
                            {['all', 'pending', 'confirmed', 'in-progress', 'completed', 'cancelled'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`px-4 py-2 rounded-lg font-medium transition ${filter === status
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={fetchBookings}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                            title="Refresh"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Bookings List */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <RefreshCw className="h-12 w-12 animate-spin text-blue-600 mb-4" />
                            <p className="text-gray-600">Loading your bookings...</p>
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <TestTube className="h-16 w-16 text-gray-400 mb-4" />
                            <p className="text-gray-600 text-lg">No bookings found</p>
                            <p className="text-gray-500 text-sm mt-2">
                                {filter !== 'all' ? `No ${filter} bookings` : 'You haven\'t made any bookings yet'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredBookings.map((booking) => (
                                <div
                                    key={booking._id}
                                    className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all"
                                >
                                    {/* Status Badge & ID */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <span className="font-mono text-sm font-semibold text-blue-600">
                                                {booking.bookingId}
                                            </span>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Confirmation: {booking.confirmationNumber}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(booking.status)}
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium border-2 ${getStatusColor(booking.status)}`}>
                                                {booking.status.toUpperCase()}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Tests */}
                                    <div className="mb-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <TestTube className="h-4 w-4 text-gray-600" />
                                            <span className="font-semibold text-gray-800">Tests:</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {booking.tests.map((test, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm"
                                                >
                                                    {test.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-gray-500" />
                                            <div>
                                                <p className="text-xs text-gray-500">Date</p>
                                                <p className="font-medium text-sm">
                                                    {new Date(booking.appointmentDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-gray-500" />
                                            <div>
                                                <p className="text-xs text-gray-500">Time</p>
                                                <p className="font-medium text-sm">{booking.timeSlot}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {booking.visitType === 'home' ? (
                                                <Home className="h-4 w-4 text-orange-500" />
                                            ) : (
                                                <Building2 className="h-4 w-4 text-blue-500" />
                                            )}
                                            <div>
                                                <p className="text-xs text-gray-500">Visit Type</p>
                                                <p className="font-medium text-sm capitalize">{booking.visitType}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Location */}
                                    {booking.visitType === 'facility' && booking.location && (
                                        <div className="flex items-start gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
                                            <MapPin className="h-4 w-4 text-blue-600 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-medium text-blue-900">{booking.location.name}</p>
                                                <p className="text-xs text-blue-700">{booking.location.address}</p>
                                            </div>
                                        </div>
                                    )}

                                    {booking.visitType === 'home' && booking.homeAddress && (
                                        <div className="flex items-start gap-2 mb-4 p-3 bg-orange-50 rounded-lg">
                                            <Home className="h-4 w-4 text-orange-600 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-medium text-orange-900">Home Collection</p>
                                                <p className="text-xs text-orange-700">
                                                    {booking.homeAddress.street}, {booking.homeAddress.city}, {booking.homeAddress.state} {booking.homeAddress.zipCode}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="h-5 w-5 text-green-600" />
                                            <span className="text-lg font-bold text-green-600">
                                                ₹{booking.totalAmount.toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Booked on {new Date(booking.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <p>Total Bookings: <span className="font-semibold">{filteredBookings.length}</span></p>
                        <p className="text-xs">Auto-refreshing every 10 seconds</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LabBookingHistory;
