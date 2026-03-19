import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle, XCircle, AlertCircle, Users, RefreshCw } from 'lucide-react';
import useSocket from '../../hooks/useSocket.ts';

interface QueueEntry {
    queueId: string;
    tokenNumber: number;
    status: string;
    patientId: string;
    timeSlot: string;
    appointment?: {
        patient: {
            name: string;
            phone: string;
            age: number;
        };
        doctor: {
            name: string;
            specialization: string;
        };
        time: string;
    };
}

interface QRScannerProps {
    hospitalId: string;
    hospitalName: string;
}

const QRScanner: React.FC<QRScannerProps> = ({ hospitalId, hospitalName }) => {
    const [scanning, setScanning] = useState(false);
    const [scanResult, setScanResult] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [queueList, setQueueList] = useState<QueueEntry[]>([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        confirmed: 0,
        served: 0,
        cancelled: 0
    });
    const socket = useSocket();
    const html5QrCodeRef = useRef<Html5Qrcode | null>(null);

    // Initialize and cleanup QR scanner
    useEffect(() => {
        if (scanning && !html5QrCodeRef.current) {
            html5QrCodeRef.current = new Html5Qrcode("qr-reader");

            html5QrCodeRef.current.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 }
                },
                (decodedText) => {
                    handleScan(decodedText);
                },
                () => {
                    // Ignore scan errors
                }
            ).catch((err) => {
                console.error("Failed to start scanner:", err);
                setError("Failed to start camera");
                setScanning(false);
            });
        }

        return () => {
            if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
                html5QrCodeRef.current.stop().then(() => {
                    html5QrCodeRef.current = null;
                }).catch((err) => {
                    console.error("Failed to stop scanner:", err);
                });
            }
        };
    }, [scanning]);

    // Fetch hospital queue on mount
    useEffect(() => {
        fetchHospitalQueue();

        if (socket) {
            socket.emit('join-hospital-room', hospitalId);
        }
    }, [hospitalId, socket]);

    // Socket.IO event listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('QUEUE_CREATED', () => fetchHospitalQueue());
        socket.on('QUEUE_CONFIRMED', () => fetchHospitalQueue());
        socket.on('QUEUE_SERVED', () => fetchHospitalQueue());

        return () => {
            socket.off('QUEUE_CREATED');
            socket.off('QUEUE_CONFIRMED');
            socket.off('QUEUE_SERVED');
        };
    }, [socket]);

    const fetchHospitalQueue = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const response = await fetch(`http://localhost:4000/api/queue/hospital/${hospitalId}?date=${today}`);
            const result = await response.json();

            if (result.success) {
                setQueueList(result.data);
                setStats(result.stats);
            }
        } catch (err) {
            console.error('Error fetching queue:', err);
        }
    };

    const handleScan = async (qrData: string) => {
        if (loading) return;

        try {
            setLoading(true);
            setError('');

            const response = await fetch('http://localhost:4000/api/queue/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrData, hospitalId })
            });

            const result = await response.json();

            if (result.success) {
                setScanResult({
                    success: true,
                    message: 'Patient checked in successfully!',
                    data: result.data
                });

                setTimeout(() => {
                    fetchHospitalQueue();
                    setScanning(false);
                    setScanResult(null);
                }, 3000);
            } else {
                setError(result.message);
                setTimeout(() => {
                    setError('');
                    setScanning(false);
                }, 3000);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to process QR code');
            setTimeout(() => {
                setError('');
                setScanning(false);
            }, 3000);
        } finally {
            setLoading(false);
        }
    };

    const confirmQueue = async (queueId: string) => {
        try {
            const response = await fetch(`http://localhost:4000/api/queue/confirm/${queueId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const result = await response.json();

            if (result.success) {
                alert('Queue confirmed and QR code generated!');
                fetchHospitalQueue();
            } else {
                alert('Failed to confirm queue: ' + result.message);
            }
        } catch (err) {
            alert('Failed to confirm queue');
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
            CONFIRMED: 'bg-green-100 text-green-800 border-green-300',
            IN_PROGRESS: 'bg-blue-100 text-blue-800 border-blue-300',
            SERVED: 'bg-purple-100 text-purple-800 border-purple-300',
            CANCELLED: 'bg-red-100 text-red-800 border-red-300'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Queue Management</h1>
                <p className="text-gray-600">{hospitalName}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                {[
                    { label: 'Total', value: stats.total, color: 'blue' },
                    { label: 'Pending', value: stats.pending, color: 'yellow' },
                    { label: 'Confirmed', value: stats.confirmed, color: 'green' },
                    { label: 'Served', value: stats.served, color: 'purple' },
                    { label: 'Cancelled', value: stats.cancelled, color: 'red' }
                ].map((stat) => (
                    <div key={stat.label} className={`bg-white rounded-xl p-4 shadow-md border-2 border-${stat.color}-100`}>
                        <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
                        <div className={`text-3xl font-bold text-${stat.color}-600`}>{stat.value}</div>
                    </div>
                ))}
            </div>

            {/* QR Scanner */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Camera className="h-6 w-6 text-blue-600" />
                        QR Code Scanner
                    </h2>
                    <button
                        onClick={() => setScanning(!scanning)}
                        className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${scanning ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                            } text-white`}
                    >
                        {scanning ? 'Stop Scanning' : 'Start Scanning'}
                    </button>
                </div>

                {scanning && (
                    <div className="relative max-w-md mx-auto">
                        <div id="qr-reader" className="rounded-xl overflow-hidden"></div>
                        {loading && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-xl">
                                <RefreshCw className="h-12 w-12 text-white animate-spin" />
                            </div>
                        )}
                    </div>
                )}

                {scanResult && (
                    <div className="mt-4 bg-green-50 border-2 border-green-300 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                            <div>
                                <h3 className="font-bold text-green-900">{scanResult.message}</h3>
                                <p className="text-sm text-green-700">
                                    Token: {scanResult.data?.tokenNumber} | Patient ID: {scanResult.data?.patientId}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mt-4 bg-red-50 border-2 border-red-300 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <XCircle className="h-8 w-8 text-red-600" />
                            <div>
                                <h3 className="font-bold text-red-900">Scan Failed</h3>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Queue List */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Users className="h-6 w-6 text-blue-600" />
                        Today's Queue
                    </h2>
                    <button
                        onClick={fetchHospitalQueue}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-all duration-200"
                    >
                        <RefreshCw className="h-4 w-4 inline mr-2" />
                        Refresh
                    </button>
                </div>

                <div className="space-y-3">
                    {queueList.length === 0 ? (
                        <div className="text-center py-12">
                            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-600">No queue entries for today</p>
                        </div>
                    ) : (
                        queueList.map((queue) => (
                            <div key={queue.queueId} className="border-2 border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-blue-100 rounded-xl p-3">
                                            <div className="text-2xl font-bold text-blue-600">{queue.tokenNumber}</div>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{queue.appointment?.patient?.name || 'Patient'}</h3>
                                            <p className="text-sm text-gray-600">{queue.appointment?.doctor?.name} • {queue.timeSlot}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`px-3 py-1 rounded-lg text-sm font-semibold border-2 ${getStatusColor(queue.status)}`}>
                                            {queue.status}
                                        </div>
                                        {queue.status === 'PENDING' && (
                                            <button
                                                onClick={() => confirmQueue(queue.queueId)}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-all duration-200"
                                            >
                                                Confirm & Generate QR
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default QRScanner;