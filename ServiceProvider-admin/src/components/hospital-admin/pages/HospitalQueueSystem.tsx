import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

interface Patient {
  id: string;
  name: string;
  token: number;
  status: 'waiting' | 'arrived' | 'in-progress' | 'consulting' | 'completed' | 'no-show';
  appointmentTime: string;
}

interface QueueState {
  patients: Patient[];
  currentToken: number;
  nextToken: number;
  isOnBreak: boolean;
}

const DoctorPanel: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [queueState, setQueueState] = useState<QueueState>({
    patients: [],
    currentToken: 0,
    nextToken: 1,
    isOnBreak: false
  });
  const [newPatientName, setNewPatientName] = useState('');
  const [breakDuration, setBreakDuration] = useState(15);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'arrived' | 'queue' | 'completed'>('arrived');

  // Connect to backend
  useEffect(() => {
    console.log('Connecting to backend...');
    const newSocket = io('http://localhost:3046', {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to backend');
      setConnectionStatus('Connected');
      newSocket.emit('doctor:join', { doctorId: 'doctor_001' }); // Using doctor_001 for demo compatibility
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from backend');
      setConnectionStatus('Disconnected');
    });

    newSocket.on('queue:update', (data: QueueState) => {
      console.log('Received queue update:', data);
      setQueueState(data);
    });

    newSocket.on('error', (error: { message: string }) => {
      console.error('Socket error:', error);
      alert(`Error: ${error.message}`);
    });

    setSocket(newSocket);

    return () => {
      console.log('Cleaning up socket connection');
      newSocket.disconnect();
    };
  }, []);

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPatientName.trim() && socket) {
      console.log('Adding patient:', newPatientName.trim());
      socket.emit('doctor:add-patient', { name: newPatientName.trim() });
      setNewPatientName('');
    }
  };

  const handleCallNext = () => {
    console.log('Calling next patient');
    socket?.emit('doctor:call-next');
  };

  const handleMarkCompleted = (patientId: string) => {
    console.log('Marking patient completed:', patientId);
    socket?.emit('doctor:mark-completed', { patientId });
  };

  const handleMarkNoShow = (patientId: string) => {
    console.log('Marking patient no-show:', patientId);
    socket?.emit('doctor:mark-no-show', { patientId });
  };

  const handleStartBreak = (type: 'break' | 'emergency') => {
    console.log('Starting break:', type, 'duration:', breakDuration);
    socket?.emit('doctor:add-break', { type, duration: breakDuration });
  };

  const handleEndBreak = () => {
    console.log('Ending break');
    socket?.emit('doctor:end-break');
  };

  const handleResetQueue = () => {
    console.log('Resetting queue...');
    socket?.emit('doctor:reset-queue');
    setShowResetConfirm(false);
  };

  const arrivedPatients = queueState.patients.filter(p => p.status === 'arrived');
  const waitingPatients = queueState.patients.filter(p => p.status === 'waiting');
  const inProgressPatients = queueState.patients.filter(p => p.status === 'in-progress' || p.status === 'consulting');
  const completedPatients = queueState.patients.filter(p => p.status === 'completed');

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header - Minimal & Premium */}
      <header className="bg-white border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">Q</span>
              </div>
              <div>
                <h1 className="text-2xl font-light text-neutral-900 tracking-tight">QueueFlow</h1>
                <p className="text-neutral-500 text-sm">Doctor Control Panel</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                connectionStatus === 'Connected' 
                  ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-700 border border-red-500/20'
              }`}>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus === 'Connected' ? 'bg-emerald-500' : 'bg-red-500'
                  }`}></div>
                  <span className="font-medium">{connectionStatus}</span>
                </div>
              </div>
              
              <button
                onClick={() => setShowResetConfirm(true)}
                className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg transition-all duration-200 font-medium text-sm border border-neutral-800 hover:border-neutral-700"
              >
                Reset Queue
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview - Clean Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 text-sm font-medium uppercase tracking-wide">Current Token</p>
                <p className="text-3xl font-light text-neutral-900 mt-2">
                  {queueState.currentToken || '--'}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <span className="text-blue-600 text-xl">🎯</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 text-sm font-medium uppercase tracking-wide">Next Token</p>
                <p className="text-3xl font-light text-neutral-900 mt-2">
                  {queueState.nextToken}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <span className="text-emerald-600 text-xl">⏭️</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 text-sm font-medium uppercase tracking-wide">Waiting</p>
                <p className="text-3xl font-light text-neutral-900 mt-2">
                  {waitingPatients.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                <span className="text-amber-600 text-xl">👥</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-600 text-sm font-medium uppercase tracking-wide">Completed</p>
                <p className="text-3xl font-light text-neutral-900 mt-2">
                  {completedPatients.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                <span className="text-green-600 text-xl">✅</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left Column - Controls */}
          <div className="xl:col-span-1 space-y-6">
            {/* Add Patient Card */}
            <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Add New Patient</h3>
              <form onSubmit={handleAddPatient} className="space-y-4">
                <div>
                  <input
                    type="text"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    placeholder="Enter patient name"
                    className="w-full px-4 py-3 bg-neutral-50 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-neutral-900 placeholder-neutral-500 text-sm"
                    disabled={queueState.isOnBreak}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newPatientName.trim() || queueState.isOnBreak}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-400 text-white py-3 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  Add Patient • Token #{queueState.nextToken}
                </button>
              </form>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white rounded-xl p-6 border border-neutral-200/80 shadow-sm">
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Queue Controls</h3>
              <div className="space-y-3">
                <button
                  onClick={handleCallNext}
                  disabled={queueState.isOnBreak || waitingPatients.length === 0}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-neutral-400 text-white py-3 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  Call Next Patient
                </button>

                {!queueState.isOnBreak ? (
                  <div className="space-y-3">
                    <div className="flex space-x-3">
                      <select
                        value={breakDuration}
                        onChange={(e) => setBreakDuration(Number(e.target.value))}
                        className="flex-1 px-4 py-3 bg-neutral-50 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-neutral-900 text-sm"
                      >
                        <option value={5}>5 min break</option>
                        <option value={15}>15 min break</option>
                        <option value={30}>30 min break</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleStartBreak('break')}
                        className="bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-lg font-medium transition-all duration-200 text-sm"
                      >
                        Start Break
                      </button>
                      <button
                        onClick={() => handleStartBreak('emergency')}
                        className="bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-medium transition-all duration-200 text-sm"
                      >
                        Emergency
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleEndBreak}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-all duration-200 text-sm"
                  >
                    Resume Queue
                  </button>
                )}
              </div>
            </div>

            {/* Status Indicator */}
            {queueState.isOnBreak && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <span className="text-amber-600 text-sm">⏸️</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-amber-800 text-sm">Queue Paused</h4>
                    <p className="text-amber-700 text-xs">Doctor is currently on break</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Queue */}
          <div className="xl:col-span-2">
            <div className="bg-white rounded-xl border border-neutral-200/80 shadow-sm overflow-hidden">
              {/* Tab Navigation */}
              <div className="border-b border-neutral-200/80">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('arrived')}
                    className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === 'arrived'
                        ? 'text-purple-600 border-purple-500'
                        : 'text-neutral-500 hover:text-neutral-700 border-transparent'
                    }`}
                  >
                    Arrived ({arrivedPatients.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('queue')}
                    className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === 'queue'
                        ? 'text-blue-600 border-blue-500'
                        : 'text-neutral-500 hover:text-neutral-700 border-transparent'
                    }`}
                  >
                    Active Queue ({waitingPatients.length + inProgressPatients.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === 'completed'
                        ? 'text-green-600 border-green-500'
                        : 'text-neutral-500 hover:text-neutral-700 border-transparent'
                    }`}
                  >
                    Completed ({completedPatients.length})
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'arrived' ? (
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-neutral-700 mb-4 uppercase tracking-wide">Patients Arrived (Waiting for Scan/Check-in)</h4>
                    {arrivedPatients.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-neutral-500 text-sm">No patients have arrived yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {arrivedPatients.map((patient) => (
                          <div key={patient.id} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                  <span className="text-purple-700 font-semibold text-sm">#{patient.token}</span>
                                </div>
                                <div>
                                  <h5 className="font-medium text-neutral-900">{patient.name}</h5>
                                  <p className="text-purple-600 text-sm">Arrived & Ready</p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleCallNext()}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors"
                              >
                                Start Consultation
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : activeTab === 'queue' ? (
                  <div className="space-y-6">
                    {/* Current Consultation */}
                    {inProgressPatients.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-neutral-700 mb-4 uppercase tracking-wide">Now Consulting</h4>
                        <div className="space-y-3">
                          {inProgressPatients.map((patient) => (
                            <div key={patient.id} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <span className="text-blue-700 font-semibold text-sm">#{patient.token}</span>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-neutral-900">{patient.name}</h5>
                                    <p className="text-blue-600 text-sm">In Consultation</p>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleMarkCompleted(patient.id)}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-sm font-medium transition-colors"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    onClick={() => handleMarkNoShow(patient.id)}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition-colors"
                                  >
                                    No Show
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Waiting Queue */}
                    <div>
                      <h4 className="text-sm font-medium text-neutral-700 mb-4 uppercase tracking-wide">
                        Waiting Queue {waitingPatients.length > 0 && `(${waitingPatients.length})`}
                      </h4>
                      {waitingPatients.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl text-neutral-400">😴</span>
                          </div>
                          <p className="text-neutral-500 text-sm">No patients in waiting queue</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {waitingPatients.map((patient, index) => (
                            <div key={patient.id} className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 hover:bg-white transition-all duration-200">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                                    <span className="text-amber-700 font-semibold text-sm">#{patient.token}</span>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-neutral-900">{patient.name}</h5>
                                    <p className="text-neutral-600 text-sm">Position: {index + 1}</p>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleMarkCompleted(patient.id)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium transition-colors"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    onClick={() => handleMarkNoShow(patient.id)}
                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-medium transition-colors"
                                  >
                                    No Show
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Completed Tab */
                  <div>
                    {completedPatients.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                          <span className="text-2xl text-neutral-400">📝</span>
                        </div>
                        <p className="text-neutral-500 text-sm">No completed consultations today</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {completedPatients.slice(-12).map((patient) => (
                          <div key={patient.id} className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                              <span className="text-green-700 font-semibold text-sm">#{patient.token}</span>
                            </div>
                            <p className="text-neutral-900 text-sm font-medium truncate">{patient.name}</p>
                            <p className="text-green-600 text-xs mt-1">Completed</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-red-600 text-2xl">⚠️</span>
              </div>
              <h3 className="text-lg font-medium text-neutral-900 mb-2">
                Reset Queue?
              </h3>
              <p className="text-neutral-600 text-sm mb-6 leading-relaxed">
                This will clear all patients and reset tokens to zero. This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 px-4 py-3 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetQueue}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-sm"
                >
                  Reset Queue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPanel;