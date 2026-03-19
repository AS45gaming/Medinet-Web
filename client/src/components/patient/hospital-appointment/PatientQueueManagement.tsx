import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';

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

const PatientPanel: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [queueState, setQueueState] = useState<QueueState>({
    patients: [],
    currentToken: 0,
    nextToken: 1,
    isOnBreak: false
  });
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [patientToken, setPatientToken] = useState<number | null>(null);
  const [showTokenInput, setShowTokenInput] = useState(true);
  const [tokenNotFound, setTokenNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch real queue data from API
  const fetchQueueData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get(`http://localhost:3046/api/queue/doctor_001/${today}`);

      if (response.data.success) {
        const apiPatients = response.data.data.map((apt: any) => ({
          id: apt.id,
          name: apt.name,
          token: apt.queueNumber,
          status: (apt.status === 'confirmed' || apt.status === 'booked' || apt.status === 'arrived' || apt.status === 'in-queue') ? 'waiting' :
            (apt.status === 'consulting' || apt.status === 'in-progress') ? 'in-progress' :
              apt.status === 'completed' ? 'completed' : 'waiting',
          appointmentTime: apt.appointmentTime
        }));

        const currentToken = apiPatients.find((p: any) => p.status === 'in-progress')?.token || 0;
        const nextToken = apiPatients.length > 0 ? Math.max(...apiPatients.map((p: any) => p.token)) + 1 : 1;

        setQueueState({
          patients: apiPatients,
          currentToken,
          nextToken,
          isOnBreak: false
        });

        console.log('✅ Real queue data loaded:', apiPatients.length, 'patients');
      }
    } catch (error) {
      console.error('❌ Error fetching queue data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Connect to backend and fetch initial data
  useEffect(() => {
    // Fetch initial data
    fetchQueueData();

    console.log('Connecting to queue server...');
    const newSocket = io('http://localhost:3046', {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000
    });

    newSocket.on('connect', () => {
      console.log('Connected to backend');
      setConnectionStatus('Connected');
      newSocket.emit('patient:join', { doctorId: 'doctor_001' });
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from backend');
      setConnectionStatus('Disconnected');
    });

    newSocket.on('queue:update', (data: QueueState) => {
      console.log('Received queue update:', data);
      setQueueState(data);

      // Check if patient token still exists after refresh
      if (patientToken) {
        const tokenExists = data.patients.some(p => p.token === patientToken);
        if (!tokenExists) {
          setTokenNotFound(true);
        }
      }
    });

    newSocket.on('patient:token-update', (data: { currentToken: number; isOnBreak?: boolean }) => {
      console.log('Token update:', data);
      // Refresh data when token updates
      fetchQueueData();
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

  const handleTokenSubmit = async (token: number) => {
    try {
      // Show loading state
      setLoading(true);
      setTokenNotFound(false);

      // First refresh queue data to get latest from backend
      await fetchQueueData();

      // Wait a bit to ensure state is updated
      await new Promise(resolve => setTimeout(resolve, 100));

      // Check token with updated queue state
      const tokenExists = queueState.patients.some(p => p.token === token);

      if (tokenExists) {
        setPatientToken(token);
        setShowTokenInput(false);
        setTokenNotFound(false);
        console.log(`✅ Token ${token} found and validated in real queue`);

        // Emit to socket to track this patient
        if (socket) {
          socket.emit('patient:token-validated', { token });
        }
      } else {
        setTokenNotFound(true);
        console.log(`❌ Token ${token} not found in real queue`);
        console.log('Available tokens:', queueState.patients.map(p => p.token));
      }
    } catch (error) {
      console.error('❌ Error validating token:', error);
      setTokenNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleNewToken = () => {
    setPatientToken(null);
    setShowTokenInput(true);
    setTokenNotFound(false);
  };

  const waitingPatients = queueState.patients.filter(p => p.status === 'waiting');
  const currentPatient = queueState.patients.find(p => p.status === 'in-progress');
  const completedPatients = queueState.patients.filter(p => p.status === 'completed');

  const getPatientPosition = () => {
    if (!patientToken) return null;
    const patientIndex = waitingPatients.findIndex(p => p.token === patientToken);
    return patientIndex >= 0 ? patientIndex + 1 : null;
  };

  const patientPosition = getPatientPosition();
  const estimatedWaitTime = patientPosition ? patientPosition * 15 : 0;

  const isTokenCompleted = patientToken ?
    completedPatients.some(p => p.token === patientToken) : false;

  const isTokenInProgress = patientToken ?
    queueState.patients.some(p => p.token === patientToken && p.status === 'in-progress') : false;

  if (showTokenInput) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl p-8 max-w-md w-full border border-neutral-200/80 shadow-sm">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-black rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl">Q</span>
            </div>
            <h1 className="text-2xl font-light text-neutral-900 mb-2 tracking-tight">Enter Your Token</h1>
            <p className="text-neutral-600 text-sm">Track your position in the queue</p>
          </div>

          {tokenNotFound && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center">
                  <span className="text-red-600 text-sm">⚠️</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Token Not Found</h3>
                  <p className="text-red-700 text-xs mt-1">
                    Please check your token number or get a new token from reception.
                  </p>
                </div>
              </div>
            </div>
          )}

          <TokenInputForm onSubmit={handleTokenSubmit} />

          {/* Loading indicator */}
          {loading && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-blue-800">Loading Queue Data</h3>
                  <p className="text-blue-700 text-xs mt-1">
                    Fetching real-time queue information...
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${connectionStatus === 'Connected' ? 'bg-emerald-500' : 'bg-red-500'
                  }`}></div>
                <span className="text-neutral-700 text-sm font-medium">{connectionStatus}</span>
              </div>
              <button
                onClick={fetchQueueData}
                disabled={loading}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200/80">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={handleNewToken}
              className="flex items-center space-x-2 text-neutral-600 hover:text-neutral-800 px-4 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-50 transition-colors text-sm"
            >
              <span>←</span>
              <span>New Token</span>
            </button>

            <div className="text-center">
              <h1 className="text-xl font-light text-neutral-900">QueueFlow</h1>
              <p className="text-neutral-500 text-sm">Patient Queue</p>
            </div>

            <div className={`px-4 py-2 rounded-full text-sm font-medium ${connectionStatus === 'Connected'
                ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-700 border border-red-500/20'
              }`}>
              {connectionStatus}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Token Not Found Alert */}
        {tokenNotFound && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 text-sm">⚠️</span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">Token No Longer in Queue</h3>
                <p className="text-red-700 text-xs mt-1">
                  Your token #{patientToken} is no longer in the queue. The queue may have been refreshed.
                </p>
              </div>
              <button
                onClick={handleNewToken}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              >
                New Token
              </button>
            </div>
          </div>
        )}

        {/* Current Token Display */}
        <div className="bg-white rounded-xl p-8 mb-6 text-center border border-neutral-200/80 shadow-sm">
          <h2 className="text-sm font-medium text-neutral-700 uppercase tracking-wide mb-4">Now Serving</h2>
          <div className="text-6xl font-light text-neutral-900 mb-4">
            {queueState.currentToken || '--'}
          </div>
          {queueState.isOnBreak ? (
            <div className="bg-amber-50 text-amber-700 px-4 py-2 rounded-lg inline-block border border-amber-200">
              <span className="text-sm font-medium">Doctor is on break</span>
            </div>
          ) : (
            <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg inline-block border border-emerald-200">
              <span className="text-sm font-medium">Doctor is available</span>
            </div>
          )}
        </div>

        {/* Patient's Token Status */}
        {patientToken && !tokenNotFound && (
          <div className="bg-white rounded-xl p-6 mb-6 border border-neutral-200/80 shadow-sm">
            <h3 className="text-lg font-medium text-neutral-900 mb-6 text-center">Your Token Status</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-2xl font-light text-blue-700">#{patientToken}</div>
                <div className="text-blue-600 text-sm mt-1">Your Token</div>
              </div>

              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <div className="text-2xl font-light text-amber-700">
                  {patientPosition || '--'}
                </div>
                <div className="text-amber-600 text-sm mt-1">Position</div>
              </div>

              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="text-2xl font-light text-purple-700">
                  {patientPosition ? `${estimatedWaitTime}m` : '--'}
                </div>
                <div className="text-purple-600 text-sm mt-1">Est. Wait</div>
              </div>
            </div>

            {/* Status Messages */}
            {isTokenCompleted && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center mb-4">
                <span className="text-green-700 font-medium text-sm">
                  Consultation Completed
                </span>
                <p className="text-green-600 text-xs mt-1">
                  Thank you for your visit
                </p>
              </div>
            )}

            {isTokenInProgress && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center mb-4">
                <span className="text-blue-700 font-bold text-lg animate-pulse uppercase tracking-tight">
                  PLEASE PROCEED TO CONSULTATION ROOM
                </span>
                <p className="text-blue-600 font-medium mt-1 uppercase tracking-wider">
                  It is your turn now
                </p>
              </div>
            )}

            {patientPosition === 1 && !queueState.isOnBreak && !isTokenInProgress && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
                <span className="text-emerald-700 font-medium text-sm">
                  You're next! Please get ready.
                </span>
              </div>
            )}

            {patientPosition === null && !isTokenCompleted && !isTokenInProgress && (
              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 text-center">
                <span className="text-neutral-700 text-sm">
                  Your token is being processed
                </span>
              </div>
            )}
          </div>
        )}

        {/* Queue Information */}
        <div className="bg-white rounded-xl p-6 mb-6 border border-neutral-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-neutral-900">Queue Information</h3>
            <span className="bg-neutral-100 text-neutral-700 px-3 py-1 rounded-full text-sm font-medium">
              {waitingPatients.length} waiting
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200 text-center">
              <div className="text-lg font-light text-neutral-900">{queueState.currentToken || 0}</div>
              <div className="text-neutral-600 text-xs mt-1">Current</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200 text-center">
              <div className="text-lg font-light text-neutral-900">{queueState.nextToken}</div>
              <div className="text-neutral-600 text-xs mt-1">Next</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200 text-center">
              <div className="text-lg font-light text-neutral-900">{waitingPatients.length}</div>
              <div className="text-neutral-600 text-xs mt-1">Waiting</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200 text-center">
              <div className="text-lg font-light text-neutral-900">
                {completedPatients.length}
              </div>
              <div className="text-neutral-600 text-xs mt-1">Completed</div>
            </div>
          </div>

          {/* Waiting Queue */}
          <div>
            <h4 className="text-sm font-medium text-neutral-700 mb-4 uppercase tracking-wide">Waiting Queue</h4>
            {waitingPatients.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <span className="text-neutral-400 text-lg">👥</span>
                </div>
                <p className="text-neutral-500 text-sm">No patients waiting</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {waitingPatients.map((patient, index) => (
                  <div
                    key={patient.id}
                    className={`p-4 border rounded-lg flex justify-between items-center transition-all duration-200 ${patient.token === patientToken
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-neutral-50 border-neutral-200 hover:bg-white'
                      }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${patient.token === patientToken ? 'bg-blue-100' : 'bg-neutral-100'
                        }`}>
                        <span className={`font-medium text-sm ${patient.token === patientToken ? 'text-blue-700' : 'text-neutral-700'
                          }`}>
                          #{patient.token}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-neutral-900 text-sm">{patient.name}</p>
                        <p className="text-neutral-600 text-xs">Position: {index + 1}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Current Consultation */}
        {currentPatient && (
          <div className="bg-white rounded-xl p-6 mb-6 border border-neutral-200/80 shadow-sm">
            <h3 className="text-lg font-medium text-neutral-900 mb-4">Current Consultation</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-700 font-medium text-sm">#{currentPatient.token}</span>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">{currentPatient.name}</p>
                  <p className="text-blue-600 text-sm">In consultation with doctor</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Live Updates */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-sm">🔄</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-blue-800">Live Updates</h4>
                <p className="text-blue-700 text-xs mt-1">
                  This page updates automatically in real-time
                </p>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
                <span className="text-neutral-600 text-sm">💡</span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-neutral-800">Instructions</h4>
                <p className="text-neutral-700 text-xs mt-1">
                  Wait for your token and listen for announcements
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Token Input Form Component
const TokenInputForm: React.FC<{
  onSubmit: (token: number) => void;
}> = ({ onSubmit }) => {
  const [token, setToken] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tokenNum = parseInt(token);
    if (tokenNum > 0) {
      onSubmit(tokenNum);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <input
          type="number"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Enter token number"
          className="w-full px-4 py-3 bg-neutral-50 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-neutral-900 placeholder-neutral-500 text-sm"
          required
          min="1"
        />
      </div>

      <button
        type="submit"
        disabled={!token}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-400 text-white py-3 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed text-sm"
      >
        Track My Token
      </button>
    </form>
  );
};

export default PatientPanel;