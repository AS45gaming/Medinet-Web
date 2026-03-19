import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import chatRoutes from '../chatRoute.js';
import Conversation from '../Conversation.js';
import DiseaseAlert from '../DiseaseAlert.js';
import AreaAlert from '../AreaAlert.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../../.env');
console.log('🔍 Looking for .env file at:', envPath);
console.log('🔍 File exists:', fs.existsSync(envPath));

dotenv.config({ path: envPath });

mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/medinet')
  .then(() => console.log('📊 Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️  Server will continue but database operations will fail');
  });

const PORT = process.env.CHAT_PORT || 4004;
const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3005",
    methods: ["GET", "POST"],
    credentials: true
  }
});

async function sendCurrentAlerts(socket) {
  try {
    const activeAlerts = await AreaAlert.find({ status: 'active' })
      .sort({ reportCount: -1, lastReported: -1 })
      .limit(20);
    socket.emit('current_area_alerts', activeAlerts);
  } catch (error) {
    console.error('Error sending current alerts:', error);
  }
}

const broadcastAreaAlert = (alert) => {
  io.to('alerts').emit('new_area_alert', alert);
  console.log(`📢 Broadcasted area alert to alerts room: ${alert.area}`);
};

const broadcastAlertResolution = (alertId, alert = null) => {
  io.to('alerts').emit('area_alert_resolved', { alertId, alert });
  console.log(`✅ Broadcasted alert resolution: ${alertId}`);
};

io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);
  socket.on('join_alerts', (data) => {
    console.log('📢 Client joined alerts room:', data.userId || socket.id);
    socket.join('alerts');
    sendCurrentAlerts(socket);
  });
  socket.on('resolve_area_alert', async (alertId) => {
    try {
      const alert = await AreaAlert.findByIdAndUpdate(
        alertId,
        { status: 'resolved', resolvedAt: new Date() },
        { new: true }
      );
      if (alert) {
        io.to('alerts').emit('area_alert_resolved', alert);
        console.log(`✅ Area alert resolved via WebSocket: ${alertId}`);
      }
    } catch (error) {
      console.error('Error resolving area alert via WebSocket:', error);
    }
  });
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

app.set('io', io);
app.set('broadcastAreaAlert', broadcastAreaAlert);

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5172", "http://localhost:3001", "http://localhost:3005"],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// bodyParser should skip multipart/form-data automatically
// But we'll be explicit to avoid any issues
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Log all incoming requests for debugging
app.use((req, res, next) => {
  if (req.path.includes('/vision') || req.path.includes('/chat')) {
    console.log(`📥 ${req.method} ${req.path} - Content-Type: ${req.headers['content-type'] || 'none'}`);
  }
  next();
});

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: 'HealthCare+ Chatbot Server API',
    status: 'running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    port: PORT,
    services: {
      chatbot: 'Active',
      disease_tracking: 'Active',
      real_time_alerts: 'Active',
      websocket: `Active (${io.engine.clientsCount} clients connected)`
    }
  });
});

app.get('/ping', (req, res) => {
  res.status(200).json({ message: 'PONG', timestamp: new Date().toISOString() });
});

app.get('/websocket-health', (req, res) => {
  res.json({
    success: true,
    message: 'WebSocket server is running',
    connected_clients: io.engine.clientsCount,
    clients_in_alerts_room: io.sockets.adapter.rooms.get('alerts')?.size || 0
  });
});

app.get('/api/alerts/stats', async (req, res) => {
  try {
    const totalConversations = await Conversation.countDocuments();
    const activeAlerts = await DiseaseAlert.countDocuments({ status: 'active' });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayConversations = await Conversation.countDocuments({
      timestamp: { $gte: today }
    });
    res.json({
      success: true,
      data: {
        total_conversations: totalConversations,
        active_alerts: activeAlerts,
        today_conversations: todayConversations,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error in /api/alerts/stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
});

app.get('/api/area-alerts/stats', async (req, res) => {
  try {
    const areaAlertService = await import('../services/AreaAlertService.js');
    const stats = await areaAlertService.default.getAreaWiseStats();
    const activeAlerts = await areaAlertService.default.getActiveAreaAlerts();
    res.json({
      success: true,
      data: {
        area_stats: stats,
        active_area_alerts: activeAlerts.length,
        alerts: activeAlerts,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error in /api/area-alerts/stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch area alert statistics'
    });
  }
});

app.get('/api/area-alerts', async (req, res) => {
  try {
    const { status = 'active' } = req.query;
    let alerts;
    if (status === 'all') {
      alerts = await AreaAlert.find().sort({ lastReported: -1 });
    } else {
      alerts = await AreaAlert.find({ status }).sort({ lastReported: -1 });
    }
    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Error in /api/area-alerts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.patch('/api/area-alerts/:id/resolve', async (req, res) => {
  try {
    const alert = await AreaAlert.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );
    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    broadcastAlertResolution(alert._id, alert);
    res.json({
      success: true,
      data: alert,
      message: 'Area alert resolved successfully'
    });
  } catch (error) {
    console.error('Error in /api/area-alerts/:id/resolve:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/area-alerts/test', async (req, res) => {
  try {
    const { area, city, region, symptoms } = req.body;
    if (!area || !city || !region) {
      return res.status(400).json({
        success: false,
        error: 'Area, city, and region are required fields'
      });
    }
    const testAlert = new AreaAlert({
      area, city, region,
      district: 'Test District',
      primarySymptoms: symptoms || ['fever', 'cough', 'headache'],
      possibleDiseases: [{
        disease: 'Influenza',
        confidence: 0.85,
        matchingSymptoms: 3,
        totalSymptoms: 5
      }],
      affectedUsers: ['test-user-' + Date.now()],
      userCount: 1,
      reportCount: 1,
      alertLevel: 'MEDIUM',
      spikeLevel: 'LOW_SPIKE',
      status: 'active'
    });
    const savedAlert = await testAlert.save();
    broadcastAreaAlert(savedAlert);
    res.json({
      success: true,
      data: savedAlert,
      message: 'Test area alert created successfully'
    });
  } catch (error) {
    console.error('Error in /api/area-alerts/test:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/conversations', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const area = req.query.area;
    let query = {};
    if (area) {
      query['location.area'] = area;
    }
    const conversations = await Conversation.find(query)
      .sort({ timestamp: -1 })
      .limit(limit)
      .select('message symptoms location.city location.area timestamp');
    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    console.error('Error in /api/conversations:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/chatbot-status', async (req, res) => {
  try {
    console.log('🤖 Chatbot status check requested');
    const { healthCheck } = await import('../ChatController.js');
    const mockRes = {
      json: (data) => {
        res.json({
          server: 'healthy',
          chatbot_service: data,
          timestamp: new Date().toISOString()
        });
      }
    };
    await healthCheck(req, mockRes);
  } catch (error) {
    console.error('❌ Chatbot status check failed:', error.message);
    res.json({
      server: 'healthy',
      chatbot_service: { status: 'unavailable', error: error.message },
      timestamp: new Date().toISOString()
    });
  }
});

app.use(express.static('public'));

const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Register chat routes BEFORE error handlers
app.use('/api/chat', chatRoutes);

// Debug: Log all registered routes
console.log('📋 Registered routes:');
console.log('  POST /api/chat - Main chat endpoint');
console.log('  POST /api/chat/upload - PDF upload');
console.log('  POST /api/chat/vision - Image vision upload');
console.log('  GET  /api/chat/vision/test - Vision test endpoint');
console.log('  GET  /api/chat/health - Health check');

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

app.use((req, res) => {
  console.log(`❌ 404 - Route not found: ${req.method} ${req.originalUrl}`);
  console.log(`   Path: ${req.path}, URL: ${req.url}`);
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Chatbot Server is running on http://0.0.0.0:${PORT}`);
  console.log(`🤖 Chatbot endpoints available at http://0.0.0.0:${PORT}/api/chat`);
  console.log(`🚨 Disease tracking available at http://0.0.0.0:${PORT}/api/alerts/stats`);
  console.log(`🗺️ Area-wise alerts available at http://0.0.0.0:${PORT}/api/area-alerts/stats`);
  console.log(`🔔 Real-time WebSocket alerts: ENABLED (Socket.IO)`);
  console.log(`👥 WebSocket ready for connections`);
});

export { io, broadcastAreaAlert, broadcastAlertResolution };
export default app;