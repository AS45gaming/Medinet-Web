import React, { useState, useEffect } from 'react';
import { Pill, Clock, Calendar, CheckCircle, Search, Activity, Droplet, Sun, Moon, Sunrise, Sunset } from 'lucide-react';

interface Medication {
    _id: string;
    patientId: string;
    patientName: string;
    doctorName: string;
    medicineName: string;
    dosage: string;
    frequency: number;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

const PillsManagement = () => {
    const [medications, setMedications] = useState<Medication[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [patientId, setPatientId] = useState('patient123');
    const [tempId, setTempId] = useState('patient123');

    // State to track taken doses: { [medicationId]: number_of_times_taken }
    const [takenDoses, setTakenDoses] = useState<Record<string, number>>({});

    const fetchMedications = async (silent = false) => {
        try {
            if (!silent) setLoading(true);

            console.log('🔍 Fetching medications for patient:', patientId);
            const response = await fetch(`http://localhost:4000/api/pills/${patientId}`);

            console.log('📡 Response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Medications fetched:', data);
                setMedications(data);
            } else {
                console.error('❌ Failed to fetch medications:', response.status);
                setMedications([]);
            }
        } catch (error) {
            console.error('💥 Error fetching medications:', error);
            setMedications([]);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    // Load saved doses from localStorage on mount
    useEffect(() => {
        const today = new Date().toLocaleDateString();
        const savedDate = localStorage.getItem('medinet_last_access_date');
        const savedDoses = localStorage.getItem('medinet_taken_doses');

        if (savedDate !== today) {
            // New day, reset doses
            localStorage.setItem('medinet_last_access_date', today);
            localStorage.setItem('medinet_taken_doses', JSON.stringify({}));
            setTakenDoses({});
        } else if (savedDoses) {
            setTakenDoses(JSON.parse(savedDoses));
        }
    }, []);

    // Fetch when patientId changes
    useEffect(() => {
        fetchMedications();
        const pollInterval = setInterval(() => fetchMedications(true), 10000);
        return () => clearInterval(pollInterval);
    }, [patientId]);

    const handleManualRefresh = async () => {
        setRefreshing(true);
        await fetchMedications();
        setRefreshing(false);
    };

    const handleIdSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (tempId.trim()) setPatientId(tempId.trim());
    };

    const handleMarkAsTaken = (medId: string, frequency: number) => {
        const currentTaken = takenDoses[medId] || 0;

        if (currentTaken < frequency) {
            const newTaken = currentTaken + 1;
            const newDoses = { ...takenDoses, [medId]: newTaken };

            setTakenDoses(newDoses);
            localStorage.setItem('medinet_taken_doses', JSON.stringify(newDoses));
        }
    };

    const getFrequencyConfig = (freq: number) => {
        switch (freq) {
            case 1: return { label: 'Once Daily', icon: Sun, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100' };
            case 2: return { label: 'Twice Daily', icon: Sunrise, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' };
            case 3: return { label: '3x Daily', icon: Sunset, color: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-100' };
            default: return { label: `${freq}x Daily`, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-100' };
        }
    };

    if (loading && !refreshing && medications.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mb-4"></div>
                    <p className="text-gray-500 font-medium animate-pulse">Syncing with Medinet...</p>
                </div>
            </div>
        );
    }

    // Calculate adherence stats
    const totalDosesRequired = medications.reduce((acc, med) => acc + med.frequency, 0);
    const totalDosesTaken = Object.values(takenDoses).reduce((acc, val) => acc + val, 0);
    const adherencePercent = totalDosesRequired > 0 ? Math.round((totalDosesTaken / totalDosesRequired) * 100) : 0;

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Hero Section with Glassmorphism */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm backdrop-blur-md bg-white/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-200">
                                <Pill className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                                    Prescriptions
                                </h1>
                                <p className="text-sm text-gray-500 font-medium">Manage your medication schedule</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <form onSubmit={handleIdSubmit} className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    value={tempId}
                                    onChange={(e) => setTempId(e.target.value)}
                                    placeholder="Patient ID..."
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 sm:text-sm w-48"
                                />
                            </form>

                            <button
                                onClick={handleManualRefresh}
                                disabled={refreshing}
                                className={`p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-all duration-200 ${refreshing ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md active:scale-95'}`}
                                title="Refresh Data"
                            >
                                <Activity className={`h-5 w-5 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
                            </button>
                        </div>
                    </div>

                    {/* Active Patient Indicator */}
                    <div className="mt-4 flex items-center gap-2">
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-medium text-gray-500 bg-gray-100/80 px-2 py-1 rounded-md border border-gray-200">
                            Viewing: <span className="text-gray-900 font-bold">{patientId}</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-lg shadow-blue-200 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mt-2 -mr-2 bg-white/10 w-24 h-24 rounded-full blur-2xl"></div>
                        <p className="text-blue-100 font-medium text-sm">Active Medications</p>
                        <h3 className="text-4xl font-bold mt-1">{medications.length}</h3>
                        <div className="mt-4 flex items-center gap-2 text-xs text-blue-100 bg-white/10 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                            <Activity className="h-3 w-3" />
                            <span>Up to date</span>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative group hover:border-blue-100 transition-colors">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 font-medium text-sm">Doses Taken Today</p>
                                <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalDosesTaken} <span className="text-sm text-gray-400 font-normal">/ {totalDosesRequired}</span></h3>
                                <p className="text-xs text-blue-600 mt-2 font-medium bg-blue-50 w-fit px-2 py-1 rounded-md">Keep it up!</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-blue-50 transition-colors">
                                <Clock className="h-6 w-6 text-gray-400 group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative group hover:border-purple-100 transition-colors">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 font-medium text-sm">Daily Adherence</p>
                                <h3 className="text-2xl font-bold text-gray-900 mt-1">{adherencePercent}%</h3>
                                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3 w-24">
                                    <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${Math.min(adherencePercent, 100)}%` }}></div>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-purple-50 transition-colors">
                                <CheckCircle className="h-6 w-6 text-gray-400 group-hover:text-purple-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Medications List */}
                {medications.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 shadow-sm">
                        <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search className="h-10 w-10 text-gray-300" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Prescriptions Found</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                            We couldn't find any active prescriptions for ID <span className="font-mono text-gray-700 bg-gray-100 px-1 rounded">{patientId}</span>.
                        </p>
                        <p className="text-sm text-gray-400">Try searching for a different Patient ID above.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {medications.map((med, idx) => {
                            const freqConfig = getFrequencyConfig(med.frequency);
                            const FreqIcon = freqConfig.icon;
                            const takenCount = takenDoses[med._id] || 0;
                            const isCompleted = takenCount >= med.frequency;
                            const progressPercent = (takenCount / med.frequency) * 100;

                            return (
                                <div
                                    key={med._id || idx}
                                    className={`group bg-white rounded-2xl border transition-all duration-300 overflow-hidden relative ${isCompleted ? 'border-green-200 shadow-sm' : 'border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100'}`}
                                >
                                    {/* Top decorative gradient line */}
                                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isCompleted ? 'from-green-400 to-green-600' : 'from-blue-500 via-indigo-500 to-purple-500'} opacity-0 group-hover:opacity-100 transition-opacity`}></div>

                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={`p-3 rounded-xl transition-colors ${isCompleted ? 'bg-green-50' : 'bg-blue-50 group-hover:bg-blue-100'}`}>
                                                <Droplet className={`h-6 w-6 ${isCompleted ? 'text-green-600' : 'text-blue-600'}`} />
                                            </div>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${freqConfig.bg} ${freqConfig.color} ${freqConfig.border} flex items-center gap-1`}>
                                                <FreqIcon className="h-3 w-3" />
                                                {freqConfig.label}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                                            {med.medicineName || 'Unknown Medicine'}
                                        </h3>
                                        <p className="text-gray-500 font-medium text-sm mb-4">
                                            {med.dosage || 'Dosage not specified'}
                                        </p>

                                        {/* Daily Progress */}
                                        <div className="mb-6">
                                            <div className="flex justify-between text-xs font-medium mb-2">
                                                <span className={isCompleted ? 'text-green-600' : 'text-gray-500'}>
                                                    {isCompleted ? 'Daily Goal Reached' : 'Daily Progress'}
                                                </span>
                                                <span className="text-gray-900">{takenCount} / {med.frequency} taken</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-blue-500'}`}
                                                    style={{ width: `${progressPercent}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {/* Doctor Section */}
                                            {med.doctorName && (
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group-hover:bg-white group-hover:shadow-inner transition-all">
                                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                                                        Dr
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Prescribed By</p>
                                                        <p className="text-xs font-bold text-gray-700">{med.doctorName}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between group-hover:bg-blue-50/30 transition-colors">
                                        <button
                                            onClick={() => handleMarkAsTaken(med._id, med.frequency)}
                                            disabled={isCompleted}
                                            className={`flex-1 font-semibold py-2 rounded-xl text-sm transition-all active:scale-95 shadow-sm ml-0 flex items-center justify-center gap-2 group/btn ${isCompleted
                                                ? 'bg-green-100 text-green-700 border border-green-200 cursor-default'
                                                : 'bg-white border border-gray-200 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600'
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    Completed
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4 text-gray-400 group-hover/btn:text-white" />
                                                    Mark as Taken ({takenCount + 1}/{med.frequency})
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PillsManagement;
