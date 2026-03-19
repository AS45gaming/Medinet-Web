import './env-init.js';
import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import http from 'http';
import { Server } from 'socket.io';
import axios from 'axios';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import url from 'url';

// Import routes
import patientRoutes from './routes/patientRoutes.js';
import bookdoctorRoutes from './routes/doctorRoutes.js';
import appointmentSyncRoutes from './routes/AppointmentBookingRoutes.js';
import serviceProviderRoutes from './routes/ServiceRoutes.js';
import appointmentRoutes from './Hospital-Appointment/AppointmentRoutes/appointmentRoutes.js';
import doctorRoutes from './Hospital-Appointment/AppointmentRoutes/doctorRoutes.js';
import hospitalRoutes from './Hospital-Appointment/AppointmentRoutes/hospitalRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import searchMonitoringRoutes from './routes/searchMonitoringRoutes.js';
import chatbotRoutes from './chatbot/chatRoute.js';
import areaAlertRoutes from './chatbot/AreaAlert.js';
import bloodbankRoutes from './routes/bloodbankRoutes.js';
import emergencyAlertRoutes from './routes/emergencyAlertRoutes.js';
import pharmacyOrderRoutes from './routes/pharmacyOrderRoutes.js';
import labTestBookingRoutes from './routes/labTestBookingRoutes.js';
import doctorBookingRoutes from './routes/doctorBookingRoutes.js';
import doctorAppointmentHistoryRoutes from './routes/doctorAppointmentHistoryRoutes.js';
import patientHistoryRoutes from './routes/patientHistoryRoutes.js';
import patientBookingRoutes from './routes/patientBookingRoutes.js';
import networkSecurityRoutes from './networksecurity/routes/networkSecurityRoutes.js';
import { portMonitoringService } from './networksecurity/services/portMonitoringService.js';
import DoctorAppointmentSocket from './sockets/doctorAppointmentSocket.js';
import voiceRoutes from './chatbot/voiceRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import AuditService from './services/auditService.js';
import mentalVoiceAgent, { setupVoiceWebSocketProxy } from './chatbot/mental-ai-voice-agent.js';
import doctorPanelRoutes from './chatbot/doctorpanelchatbot/doctorchatserver.js';
import anveAgentRoutes from './routes/anveAgentRoutes.js';

// Load environment variables handled by top-level import

const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'CLIENT_URL',
  'PORT',
  'EMAIL_SERVICE',
  'EMAIL_USER',
  'EMAIL_PASS',
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

// Initialize Express app
const app = express();
const server = http.createServer(app);



const corsOptions = {
  origin: (origin, callback) => callback(null, true),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200,
};

// Apply security middleware
app.use(cors(corsOptions));
app.use(helmet());
app.use(hpp());
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Serve static files
app.use('/uploads', express.static('uploads'));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: 'Too many authentication requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);

// Health check endpoint (Top-level for reliability)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development',
  });
});

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/doctors', bookdoctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/hospitaldoctors', doctorRoutes);
app.use('/api/appointments-sync', appointmentSyncRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/services', serviceProviderRoutes);
app.use('/api/search-monitoring', searchMonitoringRoutes);
app.use('/api/chat', chatbotRoutes);
app.use('/api/area-alerts', areaAlertRoutes);
app.use('/api/blood-bank', bloodbankRoutes);
app.use('/api/emergency-alerts', emergencyAlertRoutes);
app.use('/api/pharmacy', pharmacyOrderRoutes);
app.use('/api/lab-test-bookings', labTestBookingRoutes);
app.use('/api/doctor-bookings', doctorBookingRoutes);
app.use('/api/doctor-appointment-history', doctorAppointmentHistoryRoutes);
app.use('/api/patient-history', patientHistoryRoutes);
app.use('/api/patient-booking', patientBookingRoutes);
app.use('/api/network-security', networkSecurityRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/anve', anveAgentRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/mental-voice', mentalVoiceAgent);
app.use('/api/doctor-panel', doctorPanelRoutes);

// Socket.IO setup
const io = new Server(server, { cors: corsOptions });
global.io = io;
app.set('io', io);

// Initialize Socket.IO handlers
const doctorAppointmentSocket = new DoctorAppointmentSocket(io);

// Area alert broadcast function
app.set('broadcastAreaAlert', (areaAlert) => {
  if (!areaAlert) return;

  console.log(`📡 Broadcasting area alert: ${areaAlert.area} - ${areaAlert.spikeLevel}`);

  const formattedAlert = {
    id: areaAlert._id,
    alertId: areaAlert._id.toString(),
    title: `${areaAlert.possibleDiseases?.[0]?.disease || 'Health'} Alert in ${areaAlert.area}`,
    severity: areaAlert.spikeLevel === 'HIGH_SPIKE' ? 'critical' :
      areaAlert.spikeLevel === 'MEDIUM_SPIKE' ? 'high' :
        areaAlert.spikeLevel === 'LOW_SPIKE' ? 'medium' : 'low',
    time: 'Just now',
    timestamp: Date.now(),
    desc: `Unusual spike in ${areaAlert.primarySymptoms.join(', ')} symptoms detected in ${areaAlert.area}. ${areaAlert.reportCount} reports by ${areaAlert.userCount} unique users in the last 24 hours. Similarity score: ${(areaAlert.similarityScore * 100).toFixed(0)}%.`,
    dismissed: areaAlert.dismissed || false,
    resolved: areaAlert.resolved || false,
    location: areaAlert.area,
    affectedUsers: areaAlert.userCount,
    source: 'Chatbot Monitoring System',
    type: 'health',
    disease: areaAlert.possibleDiseases?.[0]?.disease || 'Unknown',
    riskLevel: areaAlert.alertLevel,
    state: areaAlert.region,
    district: areaAlert.district,
    recommendations: [
      'Monitor the situation closely',
      'Verify through local health authorities',
      'Increase surveillance in affected area',
      'Prepare medical facilities for potential cases',
      'Issue public health advisory if needed'
    ]
  };

  const alertData = { type: 'new_outbreak_alert', alert: formattedAlert };
  io.to('admin-alerts').emit('outbreak-alert', alertData);
  io.emit('outbreak-alert', alertData);
});

// Queue routes
app.use('/api/queue', queueRoutes);

// OpenRouter API endpoint
app.post('/api/openrouter', apiLimiter, async (req, res) => {
  try {
    const { data } = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      req.body,
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    res.json(data);
  } catch (error) {
    console.error('OpenRouter API error:', error.message);
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error || 'Failed to process OpenRouter request';
    res.status(statusCode).json({ error: errorMessage });
  }
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL, {
      retryWrites: true,
      w: 'majority',
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB connected successfully');

    // Initialize audit blockchain system
    try {
      await AuditService.initializeBlockchain();
      console.log('✅ Audit blockchain system initialized');
    } catch (auditError) {
      console.warn('⚠️ Audit blockchain initialization warning:', auditError.message);
    }
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

// MongoDB connection events
mongoose.connection.on('connected', () => console.log('📊 MongoDB connection established'));
mongoose.connection.on('error', (err) => console.error('❌ MongoDB connection error:', err));
mongoose.connection.on('disconnected', () => console.warn('⚠️ MongoDB connection disconnected'));

// Socket.io connection
io.on('connection', (socket) => {
  console.log(`🔌 New socket connection: ${socket.id}`);

  socket.on('join-patient-room', (patientId) => {
    const room = `patient-${patientId}`;
    socket.join(room);
    console.log(`👤 Patient ${patientId} joined room: ${room}`);
  });

  socket.on('join-hospital-room', (hospitalId) => {
    const room = `hospital-${hospitalId}`;
    socket.join(room);
    console.log(`🏥 Hospital ${hospitalId} joined room: ${room}`);
  });

  socket.on('join-queue-room', ({ queueId, patientId }) => {
    const room = `queue-${queueId}`;
    socket.join(room);
    console.log(`📋 Queue room joined: ${room} by patient ${patientId}`);
  });

  socket.on('join-admin-alerts', (adminId) => {
    socket.join('admin-alerts');
    console.log(`👨‍💼 Admin ${adminId} joined alerts room`);
  });

  socket.on('join-blood-requests', (userId) => {
    socket.join('blood-requests');
    console.log(`🩸 User ${userId || socket.id} joined blood requests room`);
  });

  socket.on('request-blood-requests', async () => {
    try {
      const BloodRequest = (await import('./models/bloodbank.js')).default;
      const requests = await BloodRequest.find({
        status: { $in: ['pending', 'matched'] },
        expiresAt: { $gt: new Date() }
      })
        .sort({ urgency: -1, createdAt: -1 })
        .limit(50);

      socket.emit('current-blood-requests', {
        success: true,
        count: requests.length,
        data: requests
      });
      console.log(`📤 Sent ${requests.length} blood requests to ${socket.id}`);
    } catch (error) {
      console.error('Error fetching blood requests:', error);
      socket.emit('blood-requests-error', {
        success: false,
        message: 'Failed to fetch blood requests'
      });
    }
  });

  socket.on('request-alerts', async () => {
    try {
      const OutbreakAlert = (await import('./models/OutbreakAlert.js')).default;
      const alerts = await OutbreakAlert.find({
        status: { $in: ['active', 'investigating'] },
        dismissed: false
      })
        .sort({ severity: -1, lastUpdated: -1 })
        .limit(50);

      socket.emit('current-alerts', alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// Graceful shutdown
const shutdown = async () => {
  console.log('🛑 Shutting down server...');
  try {
    await new Promise((resolve) => io.close(resolve));
    console.log('🔌 Socket.IO server closed');
    await mongoose.connection.close(false);
    console.log('📊 MongoDB connection closed');
    await new Promise((resolve) => server.close(resolve));
    console.log('🚀 Server closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start server
const startServer = async () => {
  await connectDB();
  const PORT = parseInt(process.env.PORT, 10) || 4000;

  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Client URL: ${process.env.CLIENT_URL}`);
    console.log(`🔗 Admin Frontend: http://localhost:5200`);
    console.log(`🔗 Doctor Frontend: http://localhost:5174`);
    process.env.PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5002';
    process.env.CANCER_API_URL = process.env.CANCER_API_URL || 'http://localhost:5003';
    console.log(`🔗 Queue server: http://localhost:3046`);
    console.log(`🔗 Chatbot py server: http://localhost:5001`);

    const dbUrl = new URL(process.env.DATABASE_URL);
    console.log(`🗄️ Database: ${dbUrl.hostname}`);

    // Initialize port monitoring
    portMonitoringService.setSocketIO(io);
    portMonitoringService.startMonitoring(15000);

    // Initialize Mental Health Voice AI WebSocket proxy
    // Frontend connects to ws://localhost:4000/ws/voice → proxied to Python :5001/ws/voice
    const voiceWss = setupVoiceWebSocketProxy();

    // Manual upgrade handler to route /ws/voice separately from socket.io
    server.on('upgrade', (request, socket, head) => {
      const pathname = url.parse(request.url).pathname;

      if (pathname === '/ws/voice') {
        voiceWss.handleUpgrade(request, socket, head, (ws) => {
          voiceWss.emit('connection', ws, request);
        });
      }
      // Socket.io handles /socket.io/ path automatically via its own internal upgrade listener
    });

    console.log('🎤 Mental Health Voice WebSocket server: ws://localhost:' + PORT + '/ws/voice');
  });
};

startServer().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});