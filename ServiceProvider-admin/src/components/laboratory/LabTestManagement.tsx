import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../../config/api';
import {
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    User,
    Phone,
    Mail,
    TestTube,
    MapPin,
    Filter,
    Search,
    RefreshCw
} from 'lucide-react';

interface LabTestBooking {
    _id: string;
    bookingId: string;
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    tests: Array<{
        name: string;
        category: string;
        price: number;
    }>;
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
    totalAmount: number;
    createdAt: string;
}

const LabTestManagement: React.FC = () => {
    const [bookings, setBookings] = useState<LabTestBooking[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<LabTestBooking[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedBooking, setSelectedBooking] = useState<LabTestBooking | null>(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    useEffect(() => {
        filterBookings();
    }, [filterStatus, searchTerm, bookings]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/api/lab-test-bookings/admin/all`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
                },
            });
            setBookings(response.data.data || []);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = () => {
        let filtered = bookings;

        if (filterStatus !== 'all') {
            filtered = filtered.filter(b => b.status === filterStatus);
        }

        if (searchTerm) {
            filtered = filtered.filter(b =>
                b.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.patientEmail.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredBookings(filtered);
    };

    const updateBookingStatus = async (bookingId: string, newStatus: 'confirmed' | 'cancelled') => {
        try {
            await axios.patch(
                `${API_URL}/api/lab-test-bookings/admin/${bookingId}/status`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
                    },
                }
            );
            fetchBookings();
            setSelectedBooking(null);
        } catch (error) {
            console.error('Error updating booking:', error);
            alert('Failed to update booking status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800 border-green-300';
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
            case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'completed': return 'bg-purple-100 text-purple-800 border-purple-300';
            default: return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
                                <TestTube className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800">Laboratory Management</h1>
                                <p className="text-gray-600">Manage lab test bookings and appointments</p>
                            </div>
                        </div>
                        <button
                            onClick={fetchBookings}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[300px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by patient name, booking ID, or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Filter className="h-5 w-5 text-gray-600" />
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none bg-white"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Total Bookings', count: bookings.length, color: 'blue', icon: TestTube },
                        { label: 'Pending', count: bookings.filter(b => b.status === 'pending').length, color: 'yellow', icon: Clock },
                        { label: 'Confirmed', count: bookings.filter(b => b.status === 'confirmed').length, color: 'green', icon: CheckCircle },
                        { label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length, color: 'red', icon: XCircle },
                    ].map((stat, index) => (
                        <div key={index} className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm">{stat.label}</p>
                                    <p className="text-3xl font-bold text-gray-800 mt-1">{stat.count}</p>
                                </div>
                                <stat.icon className={`h-12 w-12 text-${stat.color}-500`} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bookings Table */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center">
                            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                            <p className="mt-4 text-gray-600">Loading bookings...</p>
                        </div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="p-8 text-center">
                            <TestTube className="h-16 w-16 mx-auto text-gray-400" />
                            <p className="mt-4 text-gray-600">No bookings found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                    <tr>
                                        <th className="px-6 py-4 text-left">Booking ID</th>
                                        <th className="px-6 py-4 text-left">Patient</th>
                                        <th className="px-6 py-4 text-left">Tests</th>
                                        <th className="px-6 py-4 text-left">Date & Time</th>
                                        <th className="px-6 py-4 text-left">Visit Type</th>
                                        <th className="px-6 py-4 text-left">Status</th>
                                        <th className="px-6 py-4 text-left">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredBookings.map((booking) => (
                                        <tr key={booking._id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4">
                                                <span className="font-mono text-sm font-semibold text-blue-600">{booking.bookingId}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-5 w-5 text-gray-400" />
                                                    <div>
                                                        <p className="font-semibold text-gray-800">{booking.patientName}</p>
                                                        <p className="text-sm text-gray-600">{booking.patientPhone}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    {booking.tests.slice(0, 2).map((test, idx) => (
                                                        <p key={idx} className="text-sm text-gray-700">{test.name}</p>
                                                    ))}
                                                    {booking.tests.length > 2 && (
                                                        <p className="text-sm text-blue-600">+{booking.tests.length - 2} more</p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    <div>
                                                        <p className="text-sm font-medium">{new Date(booking.appointmentDate).toLocaleDateString()}</p>
                                                        <p className="text-sm text-gray-600">{booking.timeSlot}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {booking.visitType === 'home' ? (
                                                        <MapPin className="h-4 w-4 text-orange-500" />
                                                    ) : (
                                                        <MapPin className="h-4 w-4 text-blue-500" />
                                                    )}
                                                    <span className="capitalize">{booking.visitType}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium border-2 ${getStatusColor(booking.status)}`}>
                                                    {booking.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    {booking.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                                                                className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                                                                title="Confirm"
                                                            >
                                                                <CheckCircle className="h-5 w-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => updateBookingStatus(booking._id, 'cancelled')}
                                                                className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                                                                title="Cancel"
                                                            >
                                                                <XCircle className="h-5 w-5" />
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => setSelectedBooking(booking)}
                                                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                                                        title="View Details"
                                                    >
                                                        <User className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Booking Details Modal */}
                {selectedBooking && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                                <h2 className="text-2xl font-bold">Booking Details</h2>
                                <p className="text-blue-100">ID: {selectedBooking.bookingId}</p>
                            </div>
                            <div className="p-6 space-y-6">
                                {/* Patient Info */}
                                <div>
                                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Patient Information
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                        <div>
                                            <p className="text-sm text-gray-600">Name</p>
                                            <p className="font-medium">{selectedBooking.patientName}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Phone</p>
                                            <p className="font-medium">{selectedBooking.patientPhone}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-medium">{selectedBooking.patientEmail}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Tests */}
                                <div>
                                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                        <TestTube className="h-5 w-5" />
                                        Tests
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedBooking.tests.map((test, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                                <div>
                                                    <p className="font-medium">{test.name}</p>
                                                    <p className="text-sm text-gray-600">{test.category}</p>
                                                </div>
                                                <p className="font-semibold text-blue-600">₹{test.price}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Appointment Details */}
                                <div>
                                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                        <Calendar className="h-5 w-5" />
                                        Appointment
                                    </h3>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p><strong>Date:</strong> {new Date(selectedBooking.appointmentDate).toLocaleDateString()}</p>
                                        <p><strong>Time:</strong> {selectedBooking.timeSlot}</p>
                                        <p><strong>Type:</strong> <span className="capitalize">{selectedBooking.visitType}</span></p>
                                        {selectedBooking.location && (
                                            <p><strong>Location:</strong> {selectedBooking.location.name}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <button
                                        onClick={() => setSelectedBooking(null)}
                                        className="px-6 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                    >
                                        Close
                                    </button>
                                    {selectedBooking.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => updateBookingStatus(selectedBooking._id, 'confirmed')}
                                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                                            >
                                                <CheckCircle className="h-5 w-5" />
                                                Confirm Booking
                                            </button>
                                            <button
                                                onClick={() => updateBookingStatus(selectedBooking._id, 'cancelled')}
                                                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                                            >
                                                <XCircle className="h-5 w-5" />
                                                Cancel Booking
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LabTestManagement;
