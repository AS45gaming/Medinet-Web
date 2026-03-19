import React, { useState, useEffect } from 'react';
import { Clock, Users, QrCode, CheckCircle, AlertCircle, RefreshCw, Zap } from 'lucide-react';
import useSocket from '../../hooks/useSocket';

interface QueueStatus {
    queueId: string;
    tokenNumber: number;
    status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'SERVED' | 'CANCELLED';
    position: number;
    timeSlot: string;
    qrCode?: string;
    appointment?: {
        doctor: {
            name: string;
            specialization: string;
        };
        hospital: {
            name: string;
            address: string;
        };
        date: string;
        time: string;
    };
}

interface QueueStatusCardProps {
    appointmentId: string;
    patientId: string;
    hospitalId: string;
    appointmentTime?: string;
}

const QueueStatusCard: React.FC<QueueStatusCardProps> = ({
    appointmentId,
    patientId,
    hospitalId,
    appointmentTime
}) => {
    const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');
    const [showQR, setShowQR] = useState(false);
    const socket = useSocket();

    // Fetch initial queue status
    const fetchQueueStatus = async (queueId: string) => {
        try {
            const response = await fetch(`http://localhost:4000/api/queue/status/${queueId}`);
            const result = await response.json();

            if (result.success) {
                setQueueStatus(result.data);
                setError('');
            } else {
                setError(result.message);
            }
        } catch (err) {
            console.error('Error fetching queue status:', err);
            setError('Failed to fetch queue status');
        } finally {
            setLoading(false);
        }
    };

    // Create queue entry when component mounts
    useEffect(() => {
        const createQueueEntry = async () => {
            try {
                setLoading(true);

                // Check if queue entry already exists for this appointment
                const response = await fetch(`http://localhost:4000/api/queue/create`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        appointmentId,
                        patientId,
                        hospitalId,
                        timeSlot: appointmentTime || '09:00-10:00',
                        date: new Date().toISOString()
                    })
                });

                const result = await response.json();

                if (result.success) {
                    setQueueStatus(result.data);

                    // Join socket room for real-time updates
                    if (socket) {
                        socket.emit('join-patient-room', patientId);
                        socket.emit('join-queue-room', {
                            queueId: result.data.queueId,
                            patientId
                        });
                    }
                } else {
                    // Queue might already exist, try to fetch it
                    setError(result.message);
                }
            } catch (err) {
                console.error('Error creating queue entry:', err);
                setError('Failed to create queue entry');
            } finally {
                setLoading(false);
            }
        };

        createQueueEntry();
    }, [appointmentId, patientId, hospitalId, socket]);

    // Socket.IO event listeners
    useEffect(() => {
        if (!socket || !queueStatus) return;

        // Listen for queue confirmation
        socket.on('QUEUE_CONFIRMED', (data) => {
            console.log('Queue confirmed:', data);
            setQueueStatus(prev => prev ? { ...prev, ...data } : null);
        });

        // Listen for position updates
        socket.on('QUEUE_POSITION_UPDATED', (data) => {
            console.log('Position updated:', data);
            if (data.queueId === queueStatus.queueId) {
                setQueueStatus(prev => prev ? { ...prev, position: data.position } : null);
            }
        });

        // Listen for when patient is served
        socket.on('QUEUE_SERVED', (data) => {
            console.log('Queue served:', data);
            if (data.queueId === queueStatus.queueId) {
                setQueueStatus(prev => prev ? { ...prev, status: 'SERVED' } : null);
            }
        });

        return () => {
            socket.off('QUEUE_CONFIRMED');
            socket.off('QUEUE_POSITION_UPDATED');
            socket.off('QUEUE_SERVED');
        };
    }, [socket, queueStatus]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'CONFIRMED':
                return 'bg-green-100 text-green-800 border-green-300';
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'SERVED':
                return 'bg-purple-100 text-purple-800 border-purple-300';
            case 'CANCELLED':
                return 'bg-red-100 text-red-800 border-red-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Clock className="h-5 w-5" />;
            case 'CONFIRMED':
                return <CheckCircle className="h-5 w-5" />;
            case 'IN_PROGRESS':
                return <Zap className="h-5 w-5" />;
            case 'SERVED':
                return <CheckCircle className="h-5 w-5" />;
            case 'CANCELLED':
                return <AlertCircle className="h-5 w-5" />;
            default:
                return <Clock className="h-5 w-5" />;
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-2xl shadow-lg border p-6">
                <div className="flex items-center justify-center">
                    <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
                    <span className="ml-2 text-gray-600">Loading queue status...</span>
                </div>
            </div>
        );
    }

    if (error && !queueStatus) {
        return (
            <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
                <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                    <span className="text-red-800">{error}</span>
                </div>
            </div>
        );
    }

    if (!queueStatus) return null;

    return (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-xl border-2 border-blue-200 p-6 mb-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-3 rounded-xl shadow-lg">
                        <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Queue Status</h3>
                        <p className="text-sm text-gray-600">Real-time updates</p>
                    </div>
                </div>

                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold border-2 ${getStatusColor(queueStatus.status)}`}>
                    {getStatusIcon(queueStatus.status)}
                    {queueStatus.status}
                </div>
            </div>

            {/* Token Number */}
            <div className="bg-white rounded-xl p-6 mb-4 shadow-md border-2 border-blue-100">
                <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Your Token Number</p>
                    <div className="text-6xl font-bold text-blue-600 mb-2">
                        {queueStatus.tokenNumber}
                    </div>
                    <p className="text-sm text-gray-500">Time Slot: {queueStatus.timeSlot}</p>
                </div>
            </div>

            {/* Position in Queue */}
            {queueStatus.status !== 'SERVED' && (
                <div className="bg-white rounded-xl p-6 mb-4 shadow-md border-2 border-green-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Position in Queue</p>
                            <p className="text-4xl font-bold text-green-600">{queueStatus.position}</p>
                        </div>
                        <div className="bg-green-100 p-4 rounded-full">
                            <Users className="h-8 w-8 text-green-600" />
                        </div>
                    </div>
                    <div className="mt-4 bg-green-50 rounded-lg p-3">
                        <p className="text-sm text-green-800">
                            {queueStatus.position === 1
                                ? "🎉 You're next! Please be ready."
                                : `${queueStatus.position - 1} patient(s) ahead of you`}
                        </p>
                    </div>
                </div>
            )}

            {/* QR Code */}
            {queueStatus.status === 'CONFIRMED' && queueStatus.qrCode && (
                <div className="bg-white rounded-xl p-6 shadow-md border-2 border-purple-100">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <QrCode className="h-5 w-5 text-purple-600" />
                            Your QR Code
                        </h4>
                        <button
                            onClick={() => setShowQR(!showQR)}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            {showQR ? 'Hide' : 'Show'}
                        </button>
                    </div>

                    {showQR && (
                        <div className="text-center">
                            <img
                                src={queueStatus.qrCode}
                                alt="Queue QR Code"
                                className="mx-auto w-64 h-64 border-4 border-purple-200 rounded-xl shadow-lg"
                            />
                            <p className="text-sm text-gray-600 mt-4">
                                Show this QR code at the hospital reception
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Served Status */}
            {queueStatus.status === 'SERVED' && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-300">
                    <div className="text-center">
                        <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                        <h4 className="text-2xl font-bold text-green-900 mb-2">
                            You've Been Checked In!
                        </h4>
                        <p className="text-green-700">
                            Please proceed to the consultation room
                        </p>
                    </div>
                </div>
            )}

            {/* Live Indicator */}
            {queueStatus.status !== 'SERVED' && queueStatus.status !== 'CANCELLED' && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div className="relative">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                    </div>
                    <span>Live updates enabled</span>
                </div>
            )}
        </div>
    );
};

export default QueueStatusCard;